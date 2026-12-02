<?php

namespace Tests\Feature;

use App\Models\AuditEntry;
use App\Models\Member;
use App\Models\Role;
use App\Models\Section;
use App\Models\Team;
use App\Support\Permission;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * The équipe editor's API (#520): the list of équipes, their order and both
 * names, kept like the registers by whoever holds members.manage.
 */
class TeamEditorTest extends TestCase
{
    use RefreshDatabase;

    private Member $actor;

    protected function setUp(): void
    {
        parent::setUp();

        $this->actor = Member::factory()->administrator()->create();
    }

    private function acting(?Member $as = null): static
    {
        return $this->actingAsMember(($as ?? $this->actor)->fresh());
    }

    /** @return list<string> */
    private function order(): array
    {
        return Team::query()->orderBy('sort_order')->orderBy('id')->pluck('name')->all();
    }

    // ------------------------------------------------------------- reading

    public function test_nothing_is_seeded(): void
    {
        $this->assertSame(0, Team::count());
        $this->acting()->getJson('/api/v1/teams')->assertOk()->assertJsonPath('data', []);
    }

    public function test_the_list_carries_both_names_the_order_and_who_is_in_each(): void
    {
        $masks = Team::factory()->create(['name' => 'Maquillage', 'name_de' => 'Schminke', 'sort_order' => 2]);
        Team::factory()->create(['name' => 'Costumes', 'sort_order' => 1]);
        Member::factory()->count(2)->inTeams($masks)->create();

        $rows = collect($this->acting()->getJson('/api/v1/teams')->assertOk()->json('data'));

        $this->assertSame(['Costumes', 'Maquillage'], $rows->pluck('name')->all());
        $this->assertSame('Schminke', $rows[1]['nameDe']);
        $this->assertNull($rows[0]['nameDe']);
        $this->assertSame(2, $rows[1]['memberCount']);
        $this->assertSame(0, $rows[0]['memberCount']);
    }

    public function test_the_editor_is_closed_without_members_manage(): void
    {
        $outsider = Member::factory()->withRole(Role::factory()->granting(Permission::EventsManage)->create())->create();
        $team = Team::factory()->create();

        $this->acting($outsider)->getJson('/api/v1/teams')->assertStatus(403);
        $this->acting($outsider)->getJson("/api/v1/teams/{$team->id}")->assertStatus(403);
        $this->acting($outsider)->postJson('/api/v1/teams', ['name' => 'Costumes'])->assertStatus(403);
        $this->acting($outsider)->putJson('/api/v1/teams/order', ['teamIds' => [$team->id]])->assertStatus(403);
        $this->acting($outsider)->withHeaders($this->ifMatch('team', $team))
            ->patchJson("/api/v1/teams/{$team->id}", ['name' => 'X'])->assertStatus(403);
        $this->acting($outsider)->withHeaders($this->ifMatch('team', $team))
            ->deleteJson("/api/v1/teams/{$team->id}")->assertStatus(403);

        $this->assertModelExists($team);
    }

    // ------------------------------------------------------------ creating

    public function test_a_new_team_goes_last(): void
    {
        Team::factory()->create(['name' => 'Costumes', 'sort_order' => 5]);

        $this->acting()->postJson('/api/v1/teams', ['name' => '  Maquillage ', 'nameDe' => ' '])
            ->assertStatus(201)
            ->assertJsonPath('name', 'Maquillage')
            ->assertJsonPath('nameDe', null)
            ->assertJsonPath('sortOrder', 6)
            ->assertJsonPath('memberCount', 0);

        $this->assertSame(['Costumes', 'Maquillage'], $this->order());
        $this->assertSame(1, AuditEntry::query()->where('action', 'team.created')->count());
    }

    public function test_two_teams_cannot_share_a_french_name_whatever_the_case(): void
    {
        Team::factory()->create(['name' => 'Maquillage']);

        $this->acting()->postJson('/api/v1/teams', ['name' => 'maquillage'])
            ->assertStatus(400)
            ->assertJsonPath('errors.0.field', 'name')
            ->assertJsonPath('errors.0.reason', 'already_taken');
    }

    public function test_a_name_is_required(): void
    {
        $this->acting()->postJson('/api/v1/teams', ['name' => ' ', 'nameDe' => 'Schminke'])
            ->assertStatus(400)
            ->assertJsonPath('errors.0.field', 'name')
            ->assertJsonPath('errors.0.reason', 'required');
    }

    // ------------------------------------------------------------ renaming

    public function test_a_rename_replaces_both_names(): void
    {
        $team = Team::factory()->create(['name' => 'Maquillage']);

        $this->acting()->withHeaders($this->ifMatch('team', $team))
            ->patchJson("/api/v1/teams/{$team->id}", ['name' => 'Maquillage et masques', 'nameDe' => 'Masken'])
            ->assertOk()
            ->assertJsonPath('name', 'Maquillage et masques')
            ->assertJsonPath('nameDe', 'Masken')
            ->assertHeader('ETag');

        $this->assertSame(1, AuditEntry::query()->where('action', 'team.renamed')->count());
    }

    public function test_a_rename_may_keep_its_own_name(): void
    {
        $team = Team::factory()->create(['name' => 'Maquillage']);

        $this->acting()->withHeaders($this->ifMatch('team', $team))
            ->patchJson("/api/v1/teams/{$team->id}", ['name' => 'Maquillage', 'nameDe' => 'Schminke'])
            ->assertOk();
    }

    public function test_a_rename_needs_the_tag_and_is_refused_on_a_stale_one(): void
    {
        $team = Team::factory()->create();
        $stale = $this->ifMatch('team', $team);
        $team->update(['name_de' => 'Schminke']);

        $this->acting()->patchJson("/api/v1/teams/{$team->id}", ['name' => 'X'])->assertStatus(428);
        $this->acting()->withHeaders($stale)
            ->patchJson("/api/v1/teams/{$team->id}", ['name' => 'X'])
            ->assertStatus(412);
    }

    public function test_somebody_joining_the_team_does_not_stale_a_rename(): void
    {
        // The count is out of the tag: a roster edit elsewhere must not
        // refuse a rename that has nothing to do with it.
        $team = Team::factory()->create();
        $tag = $this->ifMatch('team', $team);
        Member::factory()->inTeams($team)->create();

        $this->acting()->withHeaders($tag)
            ->patchJson("/api/v1/teams/{$team->id}", ['name' => 'Costumes'])
            ->assertOk();
    }

    // ----------------------------------------------------------- reordering

    public function test_the_whole_order_is_replaced(): void
    {
        $ids = Team::factory()->count(3)->create()->pluck('id')->reverse()->values()->all();

        $this->acting()->putJson('/api/v1/teams/order', ['teamIds' => $ids])
            ->assertOk()
            ->assertJsonPath('data.0.id', $ids[0]);

        $this->assertSame($ids, Team::query()->orderBy('sort_order')->pluck('id')->all());
        $this->assertSame(1, AuditEntry::query()->where('action', 'team.reordered')->count());
    }

    public function test_an_order_that_does_not_name_every_team_once_is_refused(): void
    {
        $ids = Team::factory()->count(3)->create()->pluck('id')->all();
        $before = $this->order();

        foreach ([array_slice($ids, 1), [...$ids, $ids[0]], [...$ids, 999999]] as $body) {
            $this->acting()->putJson('/api/v1/teams/order', ['teamIds' => $body])
                ->assertStatus(409)
                ->assertJsonPath('code', 'teams_changed');
        }

        $this->assertSame($before, $this->order());
    }

    // ------------------------------------------------------------- deleting

    public function test_deleting_a_team_takes_it_off_its_members_and_nothing_else(): void
    {
        $masks = Team::factory()->create(['name' => 'Maquillage']);
        $costumes = Team::factory()->create(['name' => 'Costumes']);
        $cloches = Section::query()->where('name', 'Cloches')->sole();
        $maker = Member::factory()->inSection($cloches)->committee()->inTeams($masks, $costumes)->create();
        $roles = $maker->roles()->pluck('roles.id')->sort()->values()->all();

        $this->acting()->withHeaders($this->ifMatch('team', $masks))
            ->deleteJson("/api/v1/teams/{$masks->id}")
            ->assertOk()
            ->assertJsonPath('ok', true);

        $this->assertModelMissing($masks);
        $maker = $maker->fresh();
        $this->assertNotNull($maker);
        $this->assertSame([$costumes->id], $maker->teams()->pluck('teams.id')->all());
        $this->assertSame($cloches->id, $maker->section_id);
        $this->assertSame($roles, $maker->roles()->pluck('roles.id')->sort()->values()->all());
        $this->assertModelExists($costumes);
        $this->assertSame(1, AuditEntry::query()->where('action', 'team.deleted')->count());
    }

    public function test_a_delete_needs_the_tag(): void
    {
        $team = Team::factory()->create();

        $this->acting()->deleteJson("/api/v1/teams/{$team->id}")->assertStatus(428);
        $this->assertModelExists($team);
    }

    public function test_deleting_a_member_leaves_their_teams(): void
    {
        $team = Team::factory()->create();
        $member = Member::factory()->inTeams($team)->create();

        $this->acting()->withHeaders($this->ifMatch('member', $member))
            ->deleteJson("/api/v1/members/{$member->id}")
            ->assertOk();

        $this->assertModelExists($team);
        $this->assertSame(0, $team->members()->count());
    }
}
