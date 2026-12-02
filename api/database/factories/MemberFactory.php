<?php

namespace Database\Factories;

use App\Models\Member;
use App\Models\Role;
use App\Models\Section;
use App\Models\Team;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * A person on the roster.
 *
 * Every member has an account (ADR 0015), so the defaults include
 * credentials. A test that wants a member without them is testing that the
 * schema refuses it, and builds the row by hand (see
 * MemberModelTest::test_a_member_cannot_exist_without_an_account).
 *
 * Usernames are unique by construction, so tests cannot collide on a
 * hard-coded one.
 *
 * @extends Factory<Member>
 */
class MemberFactory extends Factory
{
    protected $model = Member::class;

    /**
     * The password every factory-built member has, unless overridden.
     *
     * A constant rather than a literal repeated across the suite, so a test
     * that logs in cannot fail over a renamed password.
     */
    public const PASSWORD = 'secret123';

    /** @return array<string, mixed> */
    public function definition(): array
    {
        $first = fake()->firstName();
        $last = fake()->lastName();

        return [
            'first_name' => $first,
            'last_name' => $last,
            // Lower case, dots, no accents: what StoreMemberRequest's regex
            // allows, so the API would accept a factory member.
            'username' => Str::slug(Str::ascii("{$first}.{$last}"), '.').'.'.fake()->unique()->numberBetween(1, 99999),
            'password' => self::PASSWORD,
            'must_change_password' => false,
            // Publishing a minor's name is opt-in; matches the column default.
            'public_visible' => false,
            // Expected at events, as the column defaults to.
            'takes_part' => true,
            'section_id' => null,
            'committee_function_id' => null,
            'instructor_of_section_id' => null,
        ];
    }

    /**
     * Every factory member holds the baseline role, as every real account
     * does. A member without it cannot read the planning or change their own
     * password, a state the API never produces, so a test asks for it by name
     * with withoutBaseline().
     *
     * Skipped when no baseline role exists, which only happens in a test that
     * rolls the database back to before the migration that creates it.
     */
    public function configure(): static
    {
        return $this->afterCreating(function (Member $member): void {
            $baseline = Role::where('is_baseline', true)->value('id');

            if ($baseline !== null) {
                $member->roles()->syncWithoutDetaching([$baseline]);
            }
        });
    }

    /** A readable identity, for tests that assert on names or usernames. */
    public function named(string $first, string $last, ?string $username = null): static
    {
        return $this->state(fn (): array => [
            'first_name' => $first,
            'last_name' => $last,
            'username' => $username ?? Str::slug(Str::ascii("{$first}.{$last}"), '.'),
        ]);
    }

    /**
     * Holds the seeded `direction` role, and therefore members.manage.
     *
     * Reads the role rather than creating one: `direction` is reference data
     * from migration 2026_09_07_000001, which RefreshDatabase runs, so a
     * second row with the same key is a duplicate-key error.
     */
    public function administrator(): static
    {
        return $this->withRole('direction');
    }

    /** Holds the seeded `committee` role. */
    public function committee(): static
    {
        return $this->withRole('committee');
    }

    /**
     * Without the baseline role, and so without events.view and
     * account.manage: for tests proving those routes check a permission, not
     * just a session. Runs after configure()'s callback and removes what it
     * attached.
     */
    public function withoutBaseline(): static
    {
        return $this->afterCreating(function (Member $member): void {
            $member->roles()->detach(Role::baseline()->id);
        });
    }

    /**
     * Not expected at events: a member on a break, or an account that only
     * administers the site. They may still answer, through the baseline role,
     * but no chase list names them until they do (ADR 0051).
     */
    public function notTakingPart(): static
    {
        return $this->state(fn (): array => ['takes_part' => false]);
    }

    public function withRole(Role|string $role): static
    {
        return $this->afterCreating(function (Member $member) use ($role): void {
            $member->roles()->syncWithoutDetaching([
                ($role instanceof Role ? $role : Role::where('key', $role)->sole())->id,
            ]);
        });
    }

    /**
     * Sets the register only: it groups and displays, and grants nothing.
     * Whether the member is asked about events is notTakingPart()'s business.
     */
    public function inSection(Section|string $section): static
    {
        return $this->state(fn (): array => [
            'section_id' => ($section instanceof Section ? $section : Section::where('name', $section)->sole())->id,
        ]);
    }

    /** In these équipes, besides whatever register the member plays in. */
    public function inTeams(Team ...$teams): static
    {
        return $this->afterCreating(function (Member $member) use ($teams): void {
            $member->teams()->attach(array_map(fn (Team $team): int => $team->id, $teams));
        });
    }

    /** The state every committee-issued password leaves behind. */
    public function mustChangePassword(): static
    {
        return $this->state(fn (): array => ['must_change_password' => true]);
    }

    public function publiclyVisible(): static
    {
        return $this->state(fn (): array => ['public_visible' => true]);
    }

    public function withPassword(string $password): static
    {
        return $this->state(fn (): array => ['password' => $password]);
    }
}
