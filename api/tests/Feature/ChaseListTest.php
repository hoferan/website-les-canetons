<?php

namespace Tests\Feature;

use App\Models\Attendance;
use App\Models\Event;
use App\Models\Member;
use App\Models\Role;
use App\Support\Permission;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * GET /api/v1/events/{event}/attendance: a chase list, not a report.
 */
class ChaseListTest extends TestCase
{
    use RefreshDatabase;

    private Member $organiser;

    private Event $event;

    protected function setUp(): void
    {
        parent::setUp();
        // An account that only administers, so switched off, like
        // demo.direction: the lists below are the players'.
        $this->organiser = Member::factory()->administrator()->notTakingPart()->create();
        $this->event = Event::factory()->create();
    }

    private function url(): string
    {
        return "/api/v1/events/{$this->event->id}/attendance";
    }

    public function test_an_anonymous_caller_gets_401_not_403(): void
    {
        $this->getJson($this->url())->assertStatus(401);
    }

    public function test_a_player_cannot_see_who_has_not_replied(): void
    {
        // Answering is everybody's; reading who has not answered is the
        // committee's.
        $this->actingAsMember(Member::factory()->inSection('Cloches')->create())
            ->getJson($this->url())
            ->assertStatus(403)
            ->assertJson(['code' => 'access_denied']);
    }

    public function test_attendance_view_all_alone_is_enough(): void
    {
        // Pins the permission string. The organiser holds `direction`, which
        // the seed grants every permission, so any string in that middleware
        // separates them from a player with none.
        $viewer = Member::factory()
            ->withRole(Role::factory()->granting(Permission::AttendanceViewAll)->create())
            ->create();

        $this->actingAsMember($viewer)->getJson($this->url())->assertOk();
    }

    public function test_it_lists_every_expected_member_including_the_silent_ones(): void
    {
        // Returning only the answers would push "who has not replied?" into a
        // client-side diff against a separately fetched roster, two requests
        // that can disagree.
        $answered = Member::factory()->named('Perrine', 'Player')->inSection('Cloches')->create();
        $silent = Member::factory()->named('Nadia', 'Sansconnexion')->inSection('Batteurs')->create();

        Attendance::factory()->create([
            'event_id' => $this->event->id,
            'member_id' => $answered->id,
        ]);

        $response = $this->actingAsMember($this->organiser)->getJson($this->url())->assertOk();

        $byId = collect($response->json('data'))->keyBy('memberId');

        $this->assertSame('yes', $byId[$answered->id]['attendance']['status']);
        $this->assertNull($byId[$silent->id]['attendance']);
    }

    public function test_a_member_switched_off_is_not_chased(): void
    {
        // The organiser takes no part, so listing her would put a permanent
        // "sans réponse" on a screen meant to be emptied. A register does not
        // put anybody on it either: it only labels a row.
        $onBreak = Member::factory()->inSection('Cloches')->notTakingPart()->create();

        $response = $this->actingAsMember($this->organiser)->getJson($this->url())->assertOk();
        $listed = array_column($response->json('data'), 'memberId');

        $this->assertNotContains($this->organiser->id, $listed);
        $this->assertNotContains($onBreak->id, $listed);
    }

    public function test_a_member_switched_off_who_answered_is_listed_with_the_answer(): void
    {
        // Their answer counts: somebody on a break who comes anyway is one
        // more yes. Only this event's answer puts them on this event's list.
        $onBreak = Member::factory()->inSection('Cloches')->notTakingPart()->create();
        Attendance::factory()->create(['event_id' => $this->event->id, 'member_id' => $onBreak->id]);
        $elsewhere = Member::factory()->notTakingPart()->create();
        Attendance::factory()->create(['member_id' => $elsewhere->id]);

        $rows = collect($this->actingAsMember($this->organiser)->getJson($this->url())->assertOk()->json('data'))
            ->keyBy('memberId');

        $this->assertSame('yes', $rows[$onBreak->id]['attendance']['status']);
        $this->assertArrayNotHasKey($elsewhere->id, $rows->all());
    }

    public function test_a_switched_off_member_can_answer_for_themselves(): void
    {
        $onBreak = Member::factory()->inSection('Cloches')->notTakingPart()->create();

        $this->actingAsMember($onBreak)
            ->putJson("/api/v1/events/{$this->event->id}/attendance", ['status' => 'yes'])
            ->assertOk();

        $listed = array_column($this->actingAsMember($this->organiser)->getJson($this->url())->json('data'), 'memberId');
        $this->assertContains($onBreak->id, $listed);
    }

    public function test_a_member_without_a_register_is_chased_all_the_same(): void
    {
        // The switch puts somebody on the list, not the register, so a
        // member with no register is still chased.
        $unplaced = Member::factory()->create();

        $entry = collect(
            $this->actingAsMember($this->organiser)->getJson($this->url())->json('data')
        )->firstWhere('memberId', $unplaced->id);

        $this->assertNotNull($entry, 'a member who takes part must be on the chase list');
        $this->assertNull($entry['sectionName']);
        $this->assertNull($entry['attendance']);
    }

    public function test_each_entry_carries_what_the_chase_list_renders(): void
    {
        // assertSame on values, not assertJsonStructure: key presence alone
        // stays green through a field swap.
        $player = Member::factory()->named('Perrine', 'Player')->inSection('Cloches')->create();
        Attendance::factory()->no()->recordedBy($this->organiser)->create([
            'event_id' => $this->event->id,
            'member_id' => $player->id,
            'note' => 'Elle a téléphoné.',
        ]);

        $entry = collect(
            $this->actingAsMember($this->organiser)->getJson($this->url())->json('data')
        )->firstWhere('memberId', $player->id);

        $this->assertSame('Perrine', $entry['firstName']);
        $this->assertSame('Player', $entry['lastName']);
        $this->assertSame('Cloches', $entry['sectionName']);
        $this->assertSame('no', $entry['attendance']['status']);
        $this->assertSame('Elle a téléphoné.', $entry['attendance']['note']);
        $this->assertTrue($entry['attendance']['recordedByDirection']);
    }

    public function test_it_shows_only_this_events_answers(): void
    {
        // An answer to another event must not appear against this one.
        $player = Member::factory()->inSection('Cloches')->create();
        Attendance::factory()->create(['member_id' => $player->id]);

        $entry = collect(
            $this->actingAsMember($this->organiser)->getJson($this->url())->json('data')
        )->firstWhere('memberId', $player->id);

        $this->assertNull($entry['attendance']);
    }

    public function test_it_is_ordered_by_name(): void
    {
        Member::factory()->named('Zoé', 'Zwahlen')->inSection('Cloches')->create();
        Member::factory()->named('Alain', 'Aebischer')->inSection('Cloches')->create();

        $names = array_column(
            $this->actingAsMember($this->organiser)->getJson($this->url())->json(),
            'lastName'
        );

        $sorted = $names;
        sort($sorted);
        $this->assertSame($sorted, $names);
    }

    public function test_the_chase_list_costs_a_fixed_number_of_queries(): void
    {
        // Two data queries whatever the roster size: the players with their
        // register, and this event's answers. The screen is read on a phone
        // at a rehearsal, and a hasMany per row would be an N+1.
        Member::factory()->count(15)->inSection('Cloches')->create()
            ->each(fn (Member $m) => Attendance::factory()->create([
                'event_id' => $this->event->id,
                'member_id' => $m->id,
            ]));

        $queries = 0;
        \DB::listen(function () use (&$queries) {
            $queries++;
        });

        $this->actingAsMember($this->organiser)->getJson($this->url())->assertOk();

        // The two data queries plus the permission lookup and session work.
        $this->assertLessThanOrEqual(6, $queries, 'the chase list should not query per member');
    }
}
