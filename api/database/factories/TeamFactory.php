<?php

namespace Database\Factories;

use App\Models\Team;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * An équipe. None exists until the committee creates one, so a test makes
 * the ones it needs.
 *
 * @extends Factory<Team>
 */
class TeamFactory extends Factory
{
    protected $model = Team::class;

    /** @return array<string, mixed> */
    public function definition(): array
    {
        return [
            'name' => 'Équipe '.fake()->unique()->numberBetween(1, 99999),
            'sort_order' => fake()->numberBetween(1, 99),
        ];
    }
}
