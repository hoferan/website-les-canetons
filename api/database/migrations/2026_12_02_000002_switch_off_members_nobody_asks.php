<?php

use App\Support\Permission;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/**
 * Switches `takes_part` off for every member who cannot answer events today,
 * so that no chase list changes when the next migration lets everybody
 * answer (ADR 0051).
 *
 * Until now only a holder of attendance.respond was asked. Those people keep
 * the column's default, on. Everybody else, such as an organiser who holds
 * `direction` and no `musician`, is switched off, which keeps them off the
 * chase list once the baseline role grants attendance.respond to all.
 *
 * WHY THE GUARD. This reads who holds the permission, and that question
 * stops meaning anything once 2026_12_02_000003 grants it to the baseline
 * role: everybody holds it then. So it runs only while the baseline does not
 * grant it yet. On a re-run before that it switches off the same members
 * again; after it, it does nothing, and never undoes a switch the committee
 * has turned on since.
 *
 * Plain UPDATE, no ALTER, because this runs on the first request after an
 * upload.
 */
return new class extends Migration
{
    public function up(): void
    {
        $baseline = DB::table('roles')->where('is_baseline', true)->value('id');

        // No baseline role means 2026_09_29_000002 has not run, so there is
        // nobody to compare with.
        if ($baseline === null) {
            return;
        }

        $alreadyGranted = DB::table('role_permissions')
            ->where('role_id', $baseline)
            ->where('permission', Permission::AttendanceRespond->value)
            ->exists();

        if ($alreadyGranted) {
            return;
        }

        $answering = DB::table('member_roles')
            ->join('role_permissions', 'role_permissions.role_id', '=', 'member_roles.role_id')
            ->where('role_permissions.permission', Permission::AttendanceRespond->value)
            ->select('member_roles.member_id');

        DB::table('members')
            ->whereNotIn('id', $answering)
            ->update(['takes_part' => false]);
    }

    /**
     * Nothing to undo. Which switches this turned off cannot be told apart
     * from the ones the committee has turned off since.
     */
    public function down(): void {}
};
