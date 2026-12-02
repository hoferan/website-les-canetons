<?php

namespace Tests\Feature;

use App\Models\Member;
use App\Models\Section;
use App\Models\Team;
use App\Support\Permission;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * A member's équipes (#520), set from the roster form beside the register.
 * A member can be in several and in a register at once, and none of it
 * grants anything (ADR 0051).
 */
class MemberTeamsTest extends TestCase
{
    use RefreshDatabase;

    private Member $actor;

    private Team $masks;

    private Team $costumes;

    protected function setUp(): void
    {
        parent::setUp();

        $this->actor = Member::factory()->administrator()->create();
        $this->masks = Team::factory()->create(['name' => 'Maquillage', 'sort_order' => 2]);
        $this->costumes = Team::factory()->create(['name' => 'Costumes', 'sort_order' => 1]);
    }

    private function acting(): static
    {
        return $this->actingAsMember($this->actor->fresh());
    }

    private function cloches(): Section
    {
        return Section::query()->where('name', 'Cloches')->sole();
    }

    /** @return list<int> */
    private function teamsOf(Member $member): array
    {
        return $member->teams()->orderBy('teams.id')->pluck('teams.id')->map(fn ($id): int => (int) $id)->all();
    }

    public function test_a_new_member_can_start_in_a_register_and_several_teams(): void
    {
        $created = $this->acting()->postJson('/api/v1/members', [
            'firstName' => 'Mia',
            'lastName' => 'Masque',
            'username' => 'mia.masque',
            'publicVisible' => false,
            'sectionId' => $this->cloches()->id,
            'teamIds' => [$this->masks->id, $this->costumes->id, $this->masks->id],
        ])->assertCreated();

        $ids = [$this->masks->id, $this->costumes->id];
        sort($ids);
        $created->assertJsonPath('member.teamIds', $ids)
            ->assertJsonPath('member.sectionId', $this->cloches()->id);

        $this->assertSame($ids, $this->teamsOf(Member::query()->where('username', 'mia.masque')->sole()));
    }

    public function test_a_new_member_needs_no_team(): void
    {
        $this->acting()->postJson('/api/v1/members', [
            'firstName' => 'Paul',
            'lastName' => 'Player',
            'username' => 'paul.player',
            'publicVisible' => false,
        ])->assertCreated()->assertJsonPath('member.teamIds', []);
    }

    public function test_an_edit_replaces_the_whole_set_and_an_omitted_one_keeps_it(): void
    {
        $member = Member::factory()->inSection($this->cloches())->inTeams($this->masks)->create();

        $this->acting()->withHeaders($this->ifMatch('member', $member))
            ->patchJson("/api/v1/members/{$member->id}", ['teamIds' => [$this->costumes->id]])
            ->assertOk()
            ->assertJsonPath('teamIds', [$this->costumes->id]);
        $this->assertSame([$this->costumes->id], $this->teamsOf($member));

        $this->acting()->withHeaders($this->ifMatch('member', $member))
            ->patchJson("/api/v1/members/{$member->id}", ['lastName' => 'Autre'])
            ->assertOk()
            ->assertJsonPath('teamIds', [$this->costumes->id]);

        $this->acting()->withHeaders($this->ifMatch('member', $member))
            ->patchJson("/api/v1/members/{$member->id}", ['teamIds' => []])
            ->assertOk()
            ->assertJsonPath('teamIds', []);
        $this->assertSame([], $this->teamsOf($member));
        $this->assertSame($this->cloches()->id, $member->fresh()?->section_id);
    }

    public function test_a_team_that_does_not_exist_is_refused_and_nothing_changes(): void
    {
        $member = Member::factory()->inTeams($this->masks)->create();

        $this->acting()->withHeaders($this->ifMatch('member', $member))
            ->patchJson("/api/v1/members/{$member->id}", ['lastName' => 'Autre', 'teamIds' => [999999]])
            ->assertStatus(400)
            ->assertJsonPath('code', 'validation_failed');

        $this->assertSame([$this->masks->id], $this->teamsOf($member));
        $this->assertNotSame('Autre', $member->fresh()?->last_name);
    }

    public function test_the_roster_and_a_single_read_carry_the_teams(): void
    {
        $member = Member::factory()->inTeams($this->masks, $this->costumes)->create();
        $ids = [$this->masks->id, $this->costumes->id];
        sort($ids);

        $row = collect($this->acting()->getJson('/api/v1/members')->assertOk()->json('data'))
            ->firstWhere('id', $member->id);
        $this->assertSame($ids, $row['teamIds']);

        $this->acting()->getJson("/api/v1/members/{$member->id}")->assertOk()->assertJsonPath('teamIds', $ids);
    }

    public function test_a_change_of_teams_stales_an_open_edit(): void
    {
        // The équipes live in a pivot, so members.updated_at does not move
        // when they change; the tag must, or a form opened before would put
        // the old set back.
        $member = Member::factory()->create();
        $stale = $this->ifMatch('member', $member);
        $member->teams()->attach($this->masks->id);

        $this->acting()->withHeaders($stale)
            ->patchJson("/api/v1/members/{$member->id}", ['teamIds' => []])
            ->assertStatus(412);
        $this->assertSame([$this->masks->id], $this->teamsOf($member));
    }

    public function test_reordering_or_renaming_a_team_does_not_stale_an_open_edit(): void
    {
        // teamIds carries ids in id order, not names in the équipes' order,
        // so the committee keeping /teams does not refuse roster edits.
        $member = Member::factory()->inTeams($this->masks, $this->costumes)->create();
        $tag = $this->ifMatch('member', $member);

        $this->masks->update(['name' => 'Masques', 'sort_order' => 0]);

        $this->acting()->withHeaders($tag)
            ->patchJson("/api/v1/members/{$member->id}", ['lastName' => 'Autre'])
            ->assertOk();
    }

    public function test_being_in_a_team_grants_nothing(): void
    {
        $plain = Member::factory()->create();
        $maker = Member::factory()->inTeams($this->masks, $this->costumes)->create();

        $granted = fn (Member $member): array => $member->permissions()
            ->map(fn (Permission $permission): string => $permission->value)->sort()->values()->all();

        $this->assertSame($granted($plain), $granted($maker));
        $this->assertFalse($maker->hasPermission(Permission::MembersManage));
        $this->actingAsMember($maker)->getJson('/api/v1/teams')->assertStatus(403);
    }
}
