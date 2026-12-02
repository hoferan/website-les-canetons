<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

/**
 * The équipes in their new order, every one of them, first to last.
 *
 * Only the shape is checked here. A list that does not name exactly the
 * équipes that exist answers `409 teams_changed` instead, because it means
 * somebody added or deleted one while this one was being moved.
 */
class ReorderTeamsRequest extends FormRequest
{
    /** @return array<string, array<int, string>> */
    public function rules(): array
    {
        return [
            'teamIds' => ['required', 'array'],
            'teamIds.*' => ['integer'],
        ];
    }

    /** @return list<int> */
    public function teamIds(): array
    {
        return array_values(array_map('intval', (array) $this->validated('teamIds')));
    }
}
