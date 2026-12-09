<?php

namespace Tests\Feature;

use App\Models\Member;
use App\Support\Permission;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

/**
 * 2026_09_04_000001 sets the old site's tables aside and 2026_12_03_000001
 * imports them (ADR 0050).
 *
 * No test database has the old tables, so each test builds them in the shape
 * QA's export has, with invented rows. DDL commits on MariaDB, which ends
 * RefreshDatabase's transaction, so tearDown removes by hand what a test
 * wrote: the old tables and every member, event and answer. The migrated
 * schema has none of those of its own.
 */
class LegacyImportTest extends TestCase
{
    use RefreshDatabase;

    private const SET_ASIDE = '2026_09_04_000001_set_aside_the_old_sites_data';

    private const IMPORT = '2026_12_03_000001_import_the_old_sites_data';

    protected function tearDown(): void
    {
        foreach (['legacy_responses', 'legacy_events', 'legacy_users', 'legacy_instruments', 'responses', 'users', 'instruments'] as $table) {
            Schema::dropIfExists($table);
        }
        DB::table('attendance')->delete();
        DB::table('events')->delete();
        DB::table('member_team')->delete();
        DB::table('teams')->delete();
        DB::table('member_roles')->delete();
        DB::table('members')->delete();

        parent::tearDown();
    }

    public function test_the_old_tables_are_set_aside_and_the_new_events_left_alone(): void
    {
        $this->createOldTables(prefix: '', withEvents: false);
        $this->assertTrue(Schema::hasTable('users'), 'the old tables were not set up');

        $this->migration(self::SET_ASIDE)->up();
        $this->migration(self::SET_ASIDE)->up();

        $this->assertTrue(Schema::hasTable('legacy_users'));
        $this->assertTrue(Schema::hasTable('legacy_instruments'));
        $this->assertTrue(Schema::hasTable('legacy_responses'));
        $this->assertFalse(Schema::hasTable('users'));
        $this->assertSame(4, DB::table('legacy_users')->count());
        // The rebuild's own events table has no start_time, so it stays.
        $this->assertFalse(Schema::hasTable('legacy_events'));
        $this->assertTrue(Schema::hasColumn('events', 'starts_at'));
    }

    public function test_every_old_user_becomes_a_member_in_their_register(): void
    {
        $this->createOldTables();

        $this->migration(self::IMPORT)->up();

        $this->assertSame([
            'annae' => ['Anna', 'E', 'Trompettes'],
            'dorad' => ['Dora', 'D', null],
            'jeanluc' => ['Jean', 'Luc', 'Batteurs'],
            'marak' => ['Mara', 'K', null],
        ], DB::table('members')
            ->leftJoin('sections', 'sections.id', '=', 'members.section_id')
            ->orderBy('username')
            ->get(['username', 'first_name', 'last_name', 'sections.name'])
            ->mapWithKeys(fn (object $m): array => [$m->username => [$m->first_name, $m->last_name, $m->name]])
            ->all());

        $this->assertSame(['annae', 'dorad', 'jeanluc', 'marak'], $this->holders('member'));
        // The old committee ("Comite") reads guest lists and the inbox here too.
        $this->assertSame(['dorad'], $this->holders('committee'));
        $this->assertSame([], $this->holders('direction'), 'an old moderator must not become an administrator');

        // Everyone may answer (ADR 0051).
        foreach (Member::all() as $member) {
            $this->assertTrue($member->hasPermission(Permission::AttendanceRespond), "{$member->username} cannot answer");
        }

        $anna = Member::query()->where('username', 'annae')->sole();
        $this->assertTrue($anna->must_change_password);
        $this->assertFalse($anna->public_visible);
    }

    public function test_the_old_make_up_team_goes_into_an_equipe(): void
    {
        DB::table('teams')->insert(['name' => 'maquillage', 'sort_order' => 3]);
        $this->createOldTables();

        $this->migration(self::IMPORT)->up();

        // The équipe already there is reused: the name is unique without case.
        $this->assertSame(['maquillage'], DB::table('teams')->pluck('name')->all());
        $this->assertSame(['marak'], DB::table('member_team')
            ->join('members', 'members.id', '=', 'member_team.member_id')
            ->orderBy('members.username')
            ->pluck('members.username')
            ->all());
    }

    public function test_an_equipe_missing_on_the_server_is_created_after_the_others(): void
    {
        DB::table('teams')->insert(['name' => 'Masques', 'sort_order' => 4]);
        $this->createOldTables();

        $this->migration(self::IMPORT)->up();

        $this->assertSame(
            ['Masques' => 4, 'Maquillage' => 5],
            DB::table('teams')->orderBy('sort_order')->pluck('sort_order', 'name')->map(fn ($v): int => (int) $v)->all(),
        );
    }

    public function test_only_somebody_with_no_register_who_never_answered_is_switched_off(): void
    {
        $this->createOldTables();

        $this->migration(self::IMPORT)->up();

        // Dora has no register but answered on the old site; Mara has neither.
        $this->assertSame(
            ['annae' => 1, 'dorad' => 1, 'jeanluc' => 1, 'marak' => 0],
            DB::table('members')->orderBy('username')->pluck('takes_part', 'username')->map(fn ($v): int => (int) $v)->all(),
        );
    }

    public function test_no_password_opens_an_imported_account(): void
    {
        $this->createOldTables();

        $this->migration(self::IMPORT)->up();

        $hash = Member::query()->where('username', 'annae')->sole()->password;
        $this->assertFalse(Hash::check('secret', $hash));
        $this->assertFalse(Hash::check('', $hash));
        // The old site's hash is not carried over, in any form.
        $this->assertNotSame('$2y$10$oldsitehash', $hash);
    }

    public function test_every_old_event_comes_over_published_with_its_times_in_utc(): void
    {
        $this->createOldTables();

        $this->migration(self::IMPORT)->up();

        $events = DB::table('events')->orderBy('starts_at')->get();

        $this->assertSame([
            // Winter: Fribourg is UTC+1.
            ['Répétition', '2026-01-15 19:00:00', '2026-01-15 21:00:00'],
            // 18:30 to 00:30 ends after midnight, still 4 July in UTC.
            ["Concert d'été", '2026-07-04 16:30:00', '2026-07-04 22:30:00'],
            // Flagged weekend: it ends on the Sunday.
            ['Weekend musical', '2026-10-03 07:00:00', '2026-10-04 14:00:00'],
        ], $events->map(fn (object $e): array => [$e->title, $e->starts_at, $e->ends_at])->all());

        foreach ($events as $event) {
            $this->assertNotNull($event->published_at, "{$event->title} came over as a draft");
            $this->assertSame(0, (int) $event->is_public);
        }
        $this->assertNull($events->firstWhere('title', 'Répétition')->attire);
        $this->assertSame('Costume', $events->firstWhere('title', 'Weekend musical')->attire);
    }

    public function test_every_old_answer_comes_over(): void
    {
        $this->createOldTables();

        $this->migration(self::IMPORT)->up();

        $this->assertSame([
            ['annae', "Concert d'été", 'yes', '2026-06-01 10:00:00'],
            ['annae', 'Répétition', 'yes', '2026-01-01 10:00:00'],
            ['dorad', 'Weekend musical', 'no', '2026-09-01 10:00:00'],
            ['jeanluc', 'Répétition', 'no', '2026-01-02 10:00:00'],
        ], DB::table('attendance')
            ->join('members', 'members.id', '=', 'attendance.member_id')
            ->join('events', 'events.id', '=', 'attendance.event_id')
            ->orderBy('members.username')->orderBy('events.title')
            ->get(['members.username', 'events.title', 'attendance.status', 'attendance.created_at'])
            ->map(fn (object $a): array => [$a->username, $a->title, $a->status, $a->created_at])
            ->all());
    }

    public function test_the_old_tables_are_gone_afterwards(): void
    {
        $this->createOldTables();

        $this->migration(self::IMPORT)->up();

        foreach (['legacy_users', 'legacy_instruments', 'legacy_events', 'legacy_responses'] as $table) {
            $this->assertFalse(Schema::hasTable($table), "{$table} is still there");
        }
    }

    public function test_a_run_cut_off_before_the_drop_changes_nothing_when_it_runs_again(): void
    {
        $this->createOldTables();
        $this->migration(self::IMPORT)->up();
        $before = $this->snapshot();
        $this->assertCount(4, $before['members'], 'the first run imported nothing');

        // What a retry meets when the first run committed but died before dropping.
        $this->createOldTables();
        $this->migration(self::IMPORT)->up();

        $this->assertEquals($before, $this->snapshot());
    }

    public function test_an_account_already_on_the_server_is_kept_and_gets_its_answers(): void
    {
        $existing = Member::factory()->named('Anna', 'Exemple', 'annae')->inSection('Cloches')->create();
        $this->createOldTables();

        $this->migration(self::IMPORT)->up();

        $anna = Member::query()->where('username', 'annae')->sole();
        $this->assertSame($existing->id, $anna->id);
        $this->assertSame('Exemple', $anna->last_name);
        $this->assertSame($existing->password, $anna->password);
        $this->assertSame(2, DB::table('attendance')->where('member_id', $anna->id)->count());
    }

    public function test_what_does_not_come_over_as_it_was_is_logged(): void
    {
        $log = Log::spy();
        $this->createOldTables();

        $this->migration(self::IMPORT)->up();

        $log->shouldHaveReceived('warning', ['Importing the old site: legacy user 2: instrument "Comite" is no register, imported without one']);
        $log->shouldHaveReceived('warning', ['Importing the old site: legacy user 4: instrument "Maquillage" is no register, imported into the équipe Maquillage']);
        $log->shouldHaveReceived('warning', ['Importing the old site: legacy user 2: was moderator on the old site; grant further roles on /members']);
        $log->shouldHaveReceived('warning', ['Importing the old site: legacy user 4 (marak): no register and never answered on the old site, imported with Participe aux événements off; switch it on on /members if they take part']);
    }

    public function test_without_the_old_tables_it_does_nothing(): void
    {
        $this->migration(self::IMPORT)->up();

        $this->assertSame(0, DB::table('members')->count());
        $this->assertSame(0, DB::table('events')->count());
    }

    private function migration(string $name): object
    {
        return require database_path("migrations/{$name}.php");
    }

    /**
     * The old site's four tables as QA's export has them, with invented rows,
     * under `legacy_` (as the import finds them) or under their old names.
     */
    private function createOldTables(string $prefix = 'legacy_', bool $withEvents = true): void
    {
        Schema::create("{$prefix}instruments", function (Blueprint $table) {
            $table->increments('id');
            $table->string('name');
        });
        Schema::create("{$prefix}users", function (Blueprint $table) {
            $table->increments('id');
            $table->string('username');
            $table->string('password');
            $table->enum('role', ['user', 'moderator', 'admin'])->default('user');
            $table->unsignedInteger('instrument_id')->nullable();
            $table->timestamp('created_at')->useCurrent();
        });
        if ($withEvents) {
            Schema::create("{$prefix}events", function (Blueprint $table) {
                $table->increments('id');
                $table->date('date');
                $table->string('title');
                $table->time('start_time');
                $table->time('end_time');
                $table->string('location');
                $table->string('attire')->nullable();
                $table->boolean('weekend')->default(false);
                $table->timestamp('created_at')->useCurrent();
            });
        }
        Schema::create("{$prefix}responses", function (Blueprint $table) {
            $table->increments('id');
            $table->unsignedInteger('user_id');
            $table->unsignedInteger('event_id');
            $table->enum('answer', ['participate', 'notparticipate']);
            $table->timestamp('created_at')->useCurrent();
        });

        DB::table("{$prefix}instruments")->insert([
            ['id' => 1, 'name' => 'Trompette'],
            ['id' => 2, 'name' => 'Comite'],
            ['id' => 3, 'name' => 'Batterie'],
            ['id' => 4, 'name' => 'Maquillage'],
        ]);
        DB::table("{$prefix}users")->insert([
            ['id' => 1, 'username' => 'AnnaE', 'password' => '$2y$10$oldsitehash', 'role' => 'user', 'instrument_id' => 1],
            ['id' => 2, 'username' => 'DoraD', 'password' => '$2y$10$oldsitehash', 'role' => 'moderator', 'instrument_id' => 2],
            ['id' => 3, 'username' => 'JeanLuc', 'password' => '$2y$10$oldsitehash', 'role' => 'user', 'instrument_id' => 3],
            ['id' => 4, 'username' => 'MaraK', 'password' => '$2y$10$oldsitehash', 'role' => 'user', 'instrument_id' => 4],
        ]);
        if ($withEvents) {
            DB::table("{$prefix}events")->insert([
                ['id' => 1, 'date' => '2026-01-15', 'title' => 'Répétition', 'start_time' => '20:00:00', 'end_time' => '22:00:00', 'location' => 'Local', 'attire' => '', 'weekend' => 0, 'created_at' => '2025-12-20 10:00:00'],
                ['id' => 2, 'date' => '2026-07-04', 'title' => "Concert d'été", 'start_time' => '18:30:00', 'end_time' => '00:30:00', 'location' => 'Fribourg', 'attire' => null, 'weekend' => 0, 'created_at' => '2025-12-20 10:00:00'],
                ['id' => 3, 'date' => '2026-10-03', 'title' => 'Weekend musical', 'start_time' => '09:00:00', 'end_time' => '16:00:00', 'location' => 'Fribourg', 'attire' => 'Costume', 'weekend' => 1, 'created_at' => '2025-12-20 10:00:00'],
            ]);
        }
        DB::table("{$prefix}responses")->insert([
            ['id' => 1, 'user_id' => 1, 'event_id' => 1, 'answer' => 'participate', 'created_at' => '2026-01-01 10:00:00'],
            ['id' => 2, 'user_id' => 3, 'event_id' => 1, 'answer' => 'notparticipate', 'created_at' => '2026-01-02 10:00:00'],
            ['id' => 3, 'user_id' => 1, 'event_id' => 2, 'answer' => 'participate', 'created_at' => '2026-06-01 10:00:00'],
            ['id' => 4, 'user_id' => 2, 'event_id' => 3, 'answer' => 'notparticipate', 'created_at' => '2026-09-01 10:00:00'],
        ]);
    }

    /** @return list<string> */
    private function holders(string $role): array
    {
        return DB::table('member_roles')
            ->join('members', 'members.id', '=', 'member_roles.member_id')
            ->join('roles', 'roles.id', '=', 'member_roles.role_id')
            ->where('roles.key', $role)
            ->orderBy('members.username')
            ->pluck('members.username')
            ->all();
    }

    /** @return array<string, list<array<string, mixed>>> */
    private function snapshot(): array
    {
        $rows = fn (string $table, string ...$order): array => DB::table($table)
            ->orderBy($order[0])->orderBy($order[1] ?? $order[0])->get()
            ->map(fn (object $row): array => (array) $row)->all();

        return [
            'members' => $rows('members', 'id'),
            'member_roles' => $rows('member_roles', 'member_id', 'role_id'),
            'teams' => $rows('teams', 'id'),
            'member_team' => $rows('member_team', 'member_id', 'team_id'),
            'events' => $rows('events', 'id'),
            'attendance' => $rows('attendance', 'id'),
        ];
    }
}
