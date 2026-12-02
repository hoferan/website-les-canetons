<?php

use App\Support\Permission;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

/**
 * Deletes the `musician` role and everybody's assignment to it (ADR 0051).
 *
 * It granted attendance.respond and nothing else, and the baseline role
 * grants that to every account since 2026_12_02_000003, so holding it changes
 * nothing. Left in place it would keep saying that answering depends on
 * playing, which is no longer true.
 *
 * Only when it still grants exactly attendance.respond. A role's grants are
 * the committee's once seeded (ADR 0014), so a `musician` that grants
 * something else now means something the committee chose, and deleting it
 * would take those rights from its holders. It is then left alone, with a
 * warning in the Laravel log for whoever runs the upgrade.
 *
 * SAFE TO RE-RUN. Once the role is gone there is nothing to find. The three
 * deletes run in one transaction, so a killed request leaves the role whole.
 */
return new class extends Migration
{
    public function up(): void
    {
        $musician = DB::table('roles')->where('key', 'musician')->value('id');

        if ($musician === null) {
            return;
        }

        $grants = DB::table('role_permissions')
            ->where('role_id', $musician)
            ->pluck('permission')
            ->all();

        if ($grants !== [Permission::AttendanceRespond->value]) {
            Log::warning('The musician role was kept: it no longer grants exactly attendance.respond, so the committee has changed it.', [
                'role_id' => (int) $musician,
                'permissions' => $grants,
            ]);

            return;
        }

        DB::transaction(function () use ($musician): void {
            DB::table('member_roles')->where('role_id', $musician)->delete();
            DB::table('role_permissions')->where('role_id', $musician)->delete();
            DB::table('roles')->where('id', $musician)->delete();
        });
    }

    /**
     * Nothing to undo. Who held the role cannot be recovered, and since
     * everybody answers through the baseline, nobody needs it back.
     */
    public function down(): void {}
};
