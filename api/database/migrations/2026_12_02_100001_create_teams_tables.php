<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Équipes (#520): what somebody does in the band besides playing, such as
 * making masks, and the pivot that puts members in them.
 *
 * Shaped like `sections` because the committee keeps both lists the same
 * way: a French name, an optional German one (ADR 0026), and an order. A
 * member holds at most one register but any number of équipes, hence the
 * pivot. An équipe grants nothing (ADR 0051).
 *
 * Both foreign keys cascade. Deleting an équipe takes it off its members and
 * leaves them alone; deleting a member takes them out of their équipes and
 * leaves the équipes alone.
 *
 * Nothing is seeded: the committee creates the équipes it needs.
 *
 * Two CREATE TABLEs, each guarded, so a run killed between them finishes on
 * the next request.
 */
return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('teams')) {
            Schema::create('teams', function (Blueprint $table) {
                $table->id();
                // Unique under MariaDB's case-insensitive collation, so
                // "maquillage" collides with "Maquillage" here as it does in
                // the request's validation.
                $table->string('name', 60)->unique();
                $table->string('name_de', 60)->nullable();
                $table->unsignedSmallInteger('sort_order')->default(0);
                $table->timestamps();
            });
        }

        if (! Schema::hasTable('member_team')) {
            Schema::create('member_team', function (Blueprint $table) {
                $table->foreignId('member_id')->constrained('members')->cascadeOnDelete();
                $table->foreignId('team_id')->constrained('teams')->cascadeOnDelete();
                $table->primary(['member_id', 'team_id']);
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('member_team');
        Schema::dropIfExists('teams');
    }
};
