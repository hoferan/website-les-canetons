<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Whether events expect an answer from a member (ADR 0051).
 *
 * Off for a member on a break or for an account that only administers the
 * site: they stay on the roster, keep every right their roles give, and may
 * still answer, but nobody chases them.
 *
 * Defaults to on, so the code before this deploy keeps working against the
 * new column. 2026_12_02_000002 then switches it off for everybody who is not
 * asked today.
 *
 * SAFE TO RE-RUN. The column is added only when missing.
 */
return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasColumn('members', 'takes_part')) {
            Schema::table('members', function (Blueprint $table) {
                $table->boolean('takes_part')->default(true)->after('public_visible');
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasColumn('members', 'takes_part')) {
            Schema::table('members', function (Blueprint $table) {
                $table->dropColumn('takes_part');
            });
        }
    }
};
