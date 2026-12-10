<?php

use App\Support\BandTime;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

/**
 * Imports the old site's members, events and answers from the `legacy_*`
 * tables 2026_09_04_000001 set aside, then drops those tables (ADR 0050).
 *
 * Without `legacy_users`, which is everywhere but QA and PROD at their
 * cutover, it does nothing.
 *
 * SAFE TO RUN AGAIN. A worker killed half way through retries on the next
 * request, so every row is matched before it is written: members by username,
 * events by title and start, answers by event and member. The writes share
 * one transaction, and the tables are dropped only after it commits.
 *
 * WHAT DOES NOT COME OVER AS IT WAS is logged as a warning, one line per old
 * row, in _api/storage/logs: a member whose instrument is no register, a
 * member imported with `takes_part` off, an old moderator or admin. Password
 * hashes and the old roles do not come over; only the old committee gets a
 * role, `committee`, and only the make-up team an équipe.
 */
return new class extends Migration
{
    /**
     * Old instrument names that do not match a register by spelling alone:
     * the old site named the instrument, the new one the people who play it.
     */
    private const INSTRUMENT_ALIASES = ['batterie' => 'batteur'];

    public function up(): void
    {
        if (! Schema::hasTable('legacy_users')) {
            return;
        }

        DB::transaction(function (): void {
            $members = $this->importMembers();
            $events = $this->importEvents();
            $this->importAnswers($members, $events);
        });

        // Children first: legacy_responses points at users and events, and
        // legacy_users at instruments.
        foreach (['legacy_responses', 'legacy_events', 'legacy_users', 'legacy_instruments'] as $table) {
            Schema::dropIfExists($table);
        }
    }

    /**
     * Every old user, as a member (ADR 0051). Each holds the baseline role,
     * which lets them answer; the old committee ("Comite") also gets the
     * `committee` role, and the make-up team ("Maquillage") goes into an équipe
     * of that name. `takes_part` is off only for somebody with no register
     * who never answered on the old site, as André decided on 2026-12-02: the
     * committee switches them back on at the cutover if they take part.
     *
     * @return array<int, int> member id by old user id
     */
    private function importMembers(): array
    {
        $sections = DB::table('sections')->get(['id', 'name'])
            ->mapWithKeys(fn (object $s): array => [$this->registerKey($s->name) => $s->id]);
        $instruments = Schema::hasTable('legacy_instruments')
            ? DB::table('legacy_instruments')->pluck('name', 'id')
            : collect();
        $roles = DB::table('roles')->whereIn('key', ['member', 'committee'])->pluck('id', 'key');
        $answered = Schema::hasTable('legacy_responses')
            ? DB::table('legacy_responses')->distinct()->pluck('user_id')->map(fn ($id): int => (int) $id)->flip()
            : collect();

        // One hash for every imported account, of a secret nobody keeps: the
        // committee issues each password (ADR 0016). Made with the server's
        // own hasher, so the login answers "wrong password" rather than throw.
        $password = Hash::make(Str::random(64));
        $now = Carbon::now('UTC')->format('Y-m-d H:i:s');
        $byOldId = [];

        foreach (DB::table('legacy_users')->orderBy('id')->get() as $user) {
            $username = $this->username((string) $user->username);

            if ($username === '') {
                $this->warn("legacy user {$user->id}: no usable username, not imported");

                continue;
            }

            $instrument = $instruments->get($user->instrument_id);
            $key = $instrument === null ? null : $this->registerKey($instrument);
            $sectionId = $key === null ? null : $sections->get($key);
            $committee = $key === 'comite';
            $teamId = $key === 'maquillage' ? $this->team($instrument) : null;

            if ($teamId !== null) {
                $this->warn("legacy user {$user->id}: instrument \"{$instrument}\" is no register, imported into the équipe {$instrument}");
            } elseif ($sectionId === null) {
                $this->warn("legacy user {$user->id}: instrument \"{$instrument}\" is no register, imported without one");
            }
            if (($user->role ?? 'user') !== 'user') {
                $this->warn("legacy user {$user->id}: was {$user->role} on the old site; grant further roles on /members");
            }

            $takesPart = $sectionId !== null || $answered->has((int) $user->id);
            $memberId = DB::table('members')->where('username', $username)->value('id');

            if ($memberId === null) {
                [$first, $last] = $this->names((string) $user->username);
                $memberId = DB::table('members')->insertGetId([
                    'first_name' => $first,
                    'last_name' => $last,
                    'section_id' => $sectionId,
                    'username' => $username,
                    'password' => $password,
                    'must_change_password' => true,
                    'public_visible' => false,
                    'takes_part' => $takesPart,
                    'created_at' => $now,
                    'updated_at' => $now,
                ]);

                if (! $takesPart) {
                    $this->warn("legacy user {$user->id} ({$username}): no register and never answered on the old site, imported with Participe aux événements off; switch it on on /members if they take part");
                }
            }

            foreach ([$roles->get('member'), $committee ? $roles->get('committee') : null] as $roleId) {
                if ($roleId === null) {
                    continue;
                }
                $held = DB::table('member_roles')->where('member_id', $memberId)->where('role_id', $roleId)->exists();

                if (! $held) {
                    DB::table('member_roles')->insert(['member_id' => $memberId, 'role_id' => $roleId]);
                }
            }

            if ($teamId !== null) {
                $in = DB::table('member_team')->where('member_id', $memberId)->where('team_id', $teamId)->exists();

                if (! $in) {
                    DB::table('member_team')->insert(['member_id' => $memberId, 'team_id' => $teamId]);
                }
            }

            $byOldId[(int) $user->id] = (int) $memberId;
        }

        return $byOldId;
    }

    /**
     * The équipe of that name (#520), created after the others when the
     * committee has not made it yet. The name is unique without case, so the
     * lookup is too.
     */
    private function team(string $name): int
    {
        $id = DB::table('teams')->where('name', $name)->value('id');

        if ($id !== null) {
            return (int) $id;
        }
        $now = Carbon::now('UTC')->format('Y-m-d H:i:s');

        return (int) DB::table('teams')->insertGetId([
            'name' => $name,
            'sort_order' => (int) DB::table('teams')->max('sort_order') + 1,
            'created_at' => $now,
            'updated_at' => $now,
        ]);
    }

    /**
     * Every old event, published. Its times are Europe/Zurich wall-clock
     * time; an event flagged `weekend` ends the day after its date, and one
     * that ends before it starts ends after midnight.
     *
     * @return array<int, int> event id by old event id
     */
    private function importEvents(): array
    {
        $byOldId = [];

        foreach (DB::table('legacy_events')->orderBy('id')->get() as $event) {
            $date = (string) $event->date;
            $start = BandTime::compose($date, substr((string) $event->start_time, 0, 5));
            $end = BandTime::compose($date, substr((string) $event->end_time, 0, 5));

            if ((int) ($event->weekend ?? 0) === 1 || $end->lessThan($start)) {
                $end = BandTime::compose(
                    Carbon::parse($date)->addDay()->format('Y-m-d'),
                    substr((string) $event->end_time, 0, 5),
                );
            }

            $startsAt = $start->utc()->format('Y-m-d H:i:s');
            $eventId = DB::table('events')
                ->where('title', $event->title)
                ->where('starts_at', $startsAt)
                ->value('id');

            if ($eventId === null) {
                $created = $this->utc($event->created_at);
                $eventId = DB::table('events')->insertGetId([
                    'title' => $event->title,
                    'starts_at' => $startsAt,
                    'ends_at' => $end->utc()->format('Y-m-d H:i:s'),
                    'location' => $event->location,
                    'attire' => $event->attire === '' ? null : $event->attire,
                    'is_public' => false,
                    'published_at' => $created,
                    'created_at' => $created,
                    'updated_at' => $created,
                ]);
            }

            $byOldId[(int) $event->id] = (int) $eventId;
        }

        return $byOldId;
    }

    /**
     * @param  array<int, int>  $members
     * @param  array<int, int>  $events
     */
    private function importAnswers(array $members, array $events): void
    {
        if (! Schema::hasTable('legacy_responses')) {
            return;
        }

        $statuses = ['participate' => 'yes', 'notparticipate' => 'no'];

        foreach (DB::table('legacy_responses')->orderBy('id')->get() as $answer) {
            $memberId = $members[(int) $answer->user_id] ?? null;
            $eventId = $events[(int) $answer->event_id] ?? null;
            $status = $statuses[$answer->answer] ?? null;

            if ($memberId === null || $eventId === null || $status === null) {
                $this->warn("legacy response {$answer->id}: no member, event or known answer, not imported");

                continue;
            }

            $exists = DB::table('attendance')->where('event_id', $eventId)->where('member_id', $memberId)->exists();

            if (! $exists) {
                $at = $this->utc($answer->created_at);
                DB::table('attendance')->insert([
                    'event_id' => $eventId,
                    'member_id' => $memberId,
                    'status' => $status,
                    'created_at' => $at,
                    'updated_at' => $at,
                ]);
            }
        }
    }

    /**
     * The username the roster form accepts (StoreMemberRequest): lower case,
     * no accents, and a dot for anything else. Logins compare usernames
     * without case, so "AnnaE" still logs in.
     */
    private function username(string $old): string
    {
        $ascii = Str::lower(Str::ascii(trim($old)));

        return trim((string) preg_replace('/[^a-z0-9._-]+/', '.', $ascii), '.');
    }

    /**
     * The old site stored no names, so they come from the username: "AnnaE"
     * is Anna E, "JeanLuc" is Jean Luc. The committee corrects them.
     *
     * @return array{string, string}
     */
    private function names(string $username): array
    {
        $words = preg_split('/(?=\p{Lu})|[^\p{L}\p{N}]+/u', trim($username), -1, PREG_SPLIT_NO_EMPTY) ?: [$username];
        $first = array_shift($words);
        $initials = array_filter($words, fn (string $w): bool => mb_strlen($w) === 1) === $words;

        return [$first, implode($initials ? '' : ' ', $words)];
    }

    /** A register name without case, accents, separators or plural s: "Grosses-caisses" is "grossecaisse". */
    private function registerKey(string $name): string
    {
        $words = preg_split('/[^a-z0-9]+/', Str::lower(Str::ascii($name)), -1, PREG_SPLIT_NO_EMPTY) ?: [];
        $key = implode('', array_map(fn (string $w): string => (string) preg_replace('/s$/', '', $w), $words));

        return self::INSTRUMENT_ALIASES[$key] ?? $key;
    }

    /**
     * An old TIMESTAMP as the UTC string Laravel writes. The connection reads
     * it in the server's own time zone, so it goes through the instant.
     */
    private function utc(mixed $timestamp): string
    {
        if ($timestamp === null) {
            return Carbon::now('UTC')->format('Y-m-d H:i:s');
        }
        $epoch = DB::selectOne('SELECT UNIX_TIMESTAMP(?) AS t', [$timestamp])->t;

        return Carbon::createFromTimestampUTC((int) $epoch)->format('Y-m-d H:i:s');
    }

    private function warn(string $line): void
    {
        Log::warning("Importing the old site: {$line}");
    }

    /** Nothing to undo: the old tables are gone, and the export from the cutover is the way back. */
    public function down(): void {}
};
