<?php

use App\Support\Permission;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/**
 * Grants attendance.respond to the baseline role, which every account holds,
 * so every member may answer events (ADR 0051).
 *
 * Who is asked to answer is `members.takes_part` from here on, and
 * 2026_12_02_000002 has already set it so that nobody new is asked. The
 * baseline's grants are fixed in the API (AccessIntegrity), so only a
 * migration can change them.
 *
 * insertOrIgnore against the (role_id, permission) primary key: safe to re-run.
 */
return new class extends Migration
{
    public function up(): void
    {
        $baseline = DB::table('roles')->where('is_baseline', true)->value('id');

        if ($baseline === null) {
            return;
        }

        DB::table('role_permissions')->insertOrIgnore([
            'role_id' => $baseline,
            'permission' => Permission::AttendanceRespond->value,
        ]);
    }

    /**
     * Takes the grant back from the baseline. Members who answered before
     * held it through `musician`, which 2026_12_02_000004's own down() does
     * not bring back, so roll back both or neither.
     */
    public function down(): void
    {
        $baseline = DB::table('roles')->where('is_baseline', true)->value('id');

        if ($baseline === null) {
            return;
        }

        DB::table('role_permissions')
            ->where('role_id', $baseline)
            ->where('permission', Permission::AttendanceRespond->value)
            ->delete();
    }
};
