<?php

namespace App\Models;

use Database\Factories\TeamFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

/**
 * An équipe (#520): something people do in the band besides playing, such as
 * making masks. A member can be in several, and in a register as well.
 *
 * It describes and grants nothing (ADR 0051), like a register: no permission
 * check may read it. Internal only for now; no public page shows one.
 */
class Team extends Model
{
    /** @use HasFactory<TeamFactory> */
    use HasFactory;

    protected $fillable = ['name', 'name_de', 'sort_order'];

    /** @return BelongsToMany<Member, $this> */
    public function members(): BelongsToMany
    {
        return $this->belongsToMany(Member::class, 'member_team');
    }
}
