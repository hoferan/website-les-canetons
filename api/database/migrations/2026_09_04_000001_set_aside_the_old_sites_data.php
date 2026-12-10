<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\Schema;

/**
 * Renames the old site's users, instruments, events and answers to `legacy_*`,
 * so 2026_09_05_000001 does not drop them and 2026_12_03_000001 can import them
 * (ADR 0050).
 *
 * It sorts before the drop on purpose. On QA and PROD every migration is
 * pending at the cutover, so this one runs first; on TEST, CI and a fresh
 * database the old tables were never there, and it does nothing.
 *
 * Each table is renamed only while it still has the old site's shape: the
 * rebuild's own `events` is called `events` too, and a second run must leave
 * it alone (#422). RENAME TABLE keeps the foreign keys between the old tables.
 */
return new class extends Migration
{
    /** Each old table, and a column only its old shape has. */
    private const OLD_TABLES = [
        'instruments' => 'name',
        'users' => 'instrument_id',
        'events' => 'start_time',
        'responses' => 'answer',
    ];

    public function up(): void
    {
        foreach (self::OLD_TABLES as $table => $oldColumn) {
            $legacy = "legacy_{$table}";

            if (Schema::hasTable($table) && Schema::hasColumn($table, $oldColumn) && ! Schema::hasTable($legacy)) {
                Schema::rename($table, $legacy);
            }
        }
    }

    /**
     * Nothing to undo: 2026_12_03_000001 drops the `legacy_*` tables once it
     * has read them.
     */
    public function down(): void {}
};
