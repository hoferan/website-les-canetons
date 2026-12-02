<?php

namespace Tests\Feature;

use App\Models\Attendance;
use App\Models\Event;
use App\Models\Member;
use App\Models\Role;
use App\Support\Permission;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Mockery;
use Tests\Support\BeforeEveryMemberAnswers;
use Tests\TestCase;

/**
 * The three migrations that move answering from `musician` to the baseline
 * role, with `takes_part` deciding who is expected (ADR 0051):
 * 2026_12_02_000002 to 2026_12_02_000004.
 *
 * Each test first puts the database back the way `main` left it: `musician`
 * grants attendance.respond, the baseline does not, and the switch is on for
 * everybody, which is what 2026_12_02_000001's default leaves behind.
 */
class EveryMemberAnswersMigrationTest extends TestCase
{
    use RefreshDatabase;

    private const MIGRATIONS = [
        '2026_12_02_000002_switch_off_members_nobody_asks',
        '2026_12_02_000003_let_every_member_answer',
        '2026_12_02_000004_retire_the_musician_role',
    ];

    public function test_on_a_database_migrated_from_main_every_chase_list_and_count_is_unchanged(): void
    {
        $musician = $this->restoreMain();

        $organiser = Member::factory()->named('Dominique', 'Direction')->administrator()->create();
        $player = Member::factory()->named('Perrine', 'Player')->inSection('Cloches')->withRole($musician)->create();
        $both = Member::factory()->named('Bastien', 'Both')->inSection('Trompettes')->administrator()->withRole($musician)->create();
        $silent = Member::factory()->named('Nadia', 'Sansconnexion')->inSection('Batteurs')->withRole($musician)->create();
        $unplaced = Member::factory()->named('Ulysse', 'Unplaced')->withRole($musician)->create();
        // In a register without `musician`: the committee's choice on `main`,
        // so not asked there and not asked after.
        $registerOnly = Member::factory()->named('Rita', 'Registeronly')->inSection('Cloches')->create();

        $rehearsal = Event::factory()->create();
        $gig = Event::factory()->create();
        Attendance::factory()->create(['event_id' => $rehearsal->id, 'member_id' => $player->id]);
        Attendance::factory()->no()->create(['event_id' => $rehearsal->id, 'member_id' => $both->id]);
        Attendance::factory()->no()->create(['event_id' => $gig->id, 'member_id' => $unplaced->id]);

        $before = $this->snapshot($organiser, [$rehearsal, $gig]);

        $this->migrate();

        $this->assertSame($before, $this->snapshot($organiser, [$rehearsal, $gig]));

        // What the snapshot holds, so an empty one cannot pass.
        $this->assertSame(
            [$both->id, $player->id, $silent->id, $unplaced->id],
            array_column($before['chase'][$rehearsal->id], 'memberId'),
        );
        $this->assertSame(['answered' => 2, 'answerable' => 4], $before['counts'][$rehearsal->id]);

        foreach ([$organiser, $registerOnly] as $notAsked) {
            $this->assertFalse($notAsked->fresh()->takes_part);
            $this->assertTrue($notAsked->fresh()->hasPermission(Permission::AttendanceRespond));
        }
        foreach ([$player, $both, $silent, $unplaced] as $asked) {
            $this->assertTrue($asked->fresh()->takes_part);
        }
        $this->assertNull(Role::where('key', 'musician')->first());
    }

    public function test_the_baseline_grants_answering_and_musician_is_gone(): void
    {
        $this->restoreMain();

        $this->migrate();

        $this->assertContains(Permission::AttendanceRespond, Role::baseline()->permissions()->all());
        $this->assertNull(Role::where('key', 'musician')->first());
    }

    public function test_a_musician_role_the_committee_changed_is_kept_with_a_warning(): void
    {
        $musician = $this->restoreMain();
        $musician->syncPermissions([Permission::AttendanceRespond, Permission::RegistrationsView]);
        $holder = Member::factory()->inSection('Cloches')->withRole($musician)->create();
        $log = Log::spy();

        $this->migrate();

        $this->assertNotNull(Role::find($musician->id));
        $this->assertTrue($holder->fresh()->hasPermission(Permission::RegistrationsView));
        $log->shouldHaveReceived('warning', [
            Mockery::on(fn (string $message): bool => str_contains($message, 'musician')),
            Mockery::any(),
        ]);
    }

    public function test_a_musician_role_granting_nothing_is_kept_too(): void
    {
        // Emptied by the committee, so it no longer says what it said when
        // seeded either.
        $musician = $this->restoreMain();
        $musician->syncPermissions([]);

        $this->migrate();

        $this->assertNotNull(Role::find($musician->id));
    }

    public function test_every_migration_runs_twice(): void
    {
        $musician = $this->restoreMain();
        $organiser = Member::factory()->administrator()->create();
        $player = Member::factory()->inSection('Cloches')->withRole($musician)->create();

        $this->migrate();
        $this->migrate();

        $this->assertFalse($organiser->fresh()->takes_part);
        $this->assertTrue($player->fresh()->takes_part);
        $this->assertSame(1, DB::table('role_permissions')
            ->where('role_id', Role::baseline()->id)
            ->where('permission', Permission::AttendanceRespond->value)
            ->count());
    }

    public function test_once_everybody_answers_the_switch_is_never_turned_off_again(): void
    {
        // The guard in 2026_12_02_000002. A switch the committee turned on
        // since must stay on when the file runs again, for the organiser and
        // for the one account that still holds no attendance.respond after
        // the grant: one whose baseline role was taken away by hand.
        $this->restoreMain();
        $organiser = Member::factory()->administrator()->create();
        $this->migrate();
        $this->assertFalse($organiser->fresh()->takes_part);
        $organiser->fresh()->forceFill(['takes_part' => true])->save();
        $stripped = Member::factory()->withoutBaseline()->create();

        $this->migrate();

        $this->assertTrue($organiser->fresh()->takes_part);
        $this->assertTrue($stripped->fresh()->takes_part);
    }

    public function test_switching_off_waits_for_the_baseline_role(): void
    {
        // A database where 2026_09_29_000002 never ran has nothing to read
        // who answers from.
        $this->restoreMain();
        $member = Member::factory()->create();
        DB::table('roles')->update(['is_baseline' => false]);

        $this->migration(self::MIGRATIONS[0])->up();

        $this->assertTrue($member->fresh()->takes_part);
    }

    /**
     * Puts back what `main` had: `musician` granting attendance.respond, the
     * baseline without it, and every switch on.
     */
    private function restoreMain(): Role
    {
        return BeforeEveryMemberAnswers::restore();
    }

    private function migrate(): void
    {
        foreach (self::MIGRATIONS as $name) {
            $this->migration($name)->up();
        }
    }

    private function migration(string $name): object
    {
        return require database_path("migrations/{$name}.php");
    }

    /**
     * Each event's chase list and the planning's two numbers, as the
     * committee reads them.
     *
     * @param  list<Event>  $events
     * @return array{chase: array<int, list<array{memberId: int, status: string|null}>>, counts: array<int, array{answered: int, answerable: int}>}
     */
    private function snapshot(Member $reader, array $events): array
    {
        $chase = [];
        foreach ($events as $event) {
            $rows = $this->actingAsMember($reader)
                ->getJson("/api/v1/events/{$event->id}/attendance")
                ->assertOk()
                ->json('data');
            $chase[$event->id] = array_map(fn (array $row): array => [
                'memberId' => $row['memberId'],
                'status' => $row['attendance']['status'] ?? null,
            ], $rows);
        }

        $planning = collect($this->actingAsMember($reader)->getJson('/api/v1/events')->assertOk()->json('data'))
            ->keyBy('id');
        $counts = [];
        foreach ($events as $event) {
            $counts[$event->id] = [
                'answered' => $planning[$event->id]['answeredCount'],
                'answerable' => $planning[$event->id]['answerableCount'],
            ];
        }

        return ['chase' => $chase, 'counts' => $counts];
    }
}
