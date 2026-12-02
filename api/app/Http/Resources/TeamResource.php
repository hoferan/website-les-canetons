<?php

namespace App\Http\Resources;

use App\Models\Team;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * An équipe, in both languages it may be named in.
 *
 * The count is there only where the query counted it: the list and the
 * single read the editor starts from. A delete takes the équipe off that many
 * members, so the editor says how many before it asks.
 *
 * @mixin Team
 */
class TeamResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            /** The équipe's French name, as the committee typed it. */
            'name' => $this->name,
            /** Its German name, or null when nobody has typed one: show `name` then (ADR 0026). */
            'nameDe' => $this->name_de,
            /** Ascending display order. */
            'sortOrder' => $this->sort_order,
            /** How many members are in it. */
            'memberCount' => $this->whenCounted('members'),
        ];
    }
}
