<?php

namespace Tests\Support;

use App\Models\Role;
use App\Support\Permission;
use Illuminate\Support\Facades\DB;

/**
 * Puts a migrated test database back to how it stood before ADR 0051: the
 * baseline role without attendance.respond, and `musician` granting it.
 *
 * For the tests of the migrations that ran before 2026_12_02_000003 and
 * 2026_12_02_000004, and of those two themselves: RefreshDatabase hands every
 * test the schema after all of them, where the baseline lets everybody answer
 * and `musician` is gone.
 */
final class BeforeEveryMemberAnswers
{
    /**
     * `musician` comes back from the migration that seeded it, so its grants
     * are the ones every server got. That migration also gives it to every
     * member with a register who exists at the time.
     */
    public static function restore(): Role
    {
        DB::table('role_permissions')
            ->where('role_id', Role::baseline()->id)
            ->where('permission', Permission::AttendanceRespond->value)
            ->delete();
        DB::table('members')->update(['takes_part' => true]);

        (require database_path('migrations/2026_09_29_000002_seed_member_and_musician_roles.php'))->up();

        return Role::where('key', 'musician')->sole();
    }
}
