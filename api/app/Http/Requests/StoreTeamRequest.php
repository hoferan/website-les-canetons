<?php

namespace App\Http\Requests;

use App\Models\Team;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * An équipe's names, typed by the committee (ADR 0026), for a new équipe and
 * for a rename.
 *
 * Like a register's: the French name is required and unique, so two équipes
 * never read the same on the member form, and a blank German name is stored
 * as null, which the SPA shows as the French one.
 */
class StoreTeamRequest extends FormRequest
{
    protected function prepareForValidation(): void
    {
        $this->merge([
            'name' => $this->trimmed('name'),
            'nameDe' => $this->trimmed('nameDe'),
        ]);
    }

    /** @return array<string, array<int, mixed>> */
    public function rules(): array
    {
        $team = $this->route('team');

        return [
            'name' => ['required', 'string', 'max:60', Rule::unique('teams', 'name')
                ->ignore($team instanceof Team ? $team->id : null)],
            'nameDe' => ['nullable', 'string', 'max:60'],
        ];
    }

    private function trimmed(string $field): ?string
    {
        $value = $this->input($field);

        return is_string($value) && trim($value) !== '' ? trim($value) : null;
    }
}
