<?php

namespace Tests\Feature;

use App\Models\Member;
use App\Models\Role;
use App\Models\Section;
use App\Support\EffectivePermissions;
use App\Support\Permission;
use Database\Seeders\DevSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class DevSeederTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DevSeeder::class);
    }

    public function test_it_creates_the_five_demo_logins(): void
    {
        foreach (['demo.direction', 'demo.player', 'demo.both', 'demo.committee', 'demo.young'] as $username) {
            $member = Member::where('username', $username)->first();

            $this->assertNotNull($member, "missing seeded member {$username}");
            $this->assertTrue(Hash::check('demo', $member->password));
        }
    }

    public function test_the_direction_member_can_manage_but_takes_no_part(): void
    {
        $member = Member::where('username', 'demo.direction')->sole();

        $this->assertTrue($member->hasPermission(Permission::MembersManage));
        $this->assertTrue($member->hasPermission(Permission::EventsManage));
        $this->assertFalse($member->takes_part);
    }

    public function test_the_player_holds_the_baseline_permissions_and_nothing_organising(): void
    {
        $member = Member::where('username', 'demo.player')->sole();

        $this->assertEqualsCanonicalizing(
            [Permission::EventsView, Permission::AccountManage, Permission::AttendanceRespond],
            $member->permissions()->all(),
        );
    }

    public function test_one_member_both_organises_and_plays(): void
    {
        // The case an either/or role model cannot express.
        $member = Member::where('username', 'demo.both')->sole();

        $this->assertTrue($member->hasPermission(Permission::EventsManage));
        $this->assertTrue($member->hasPermission(Permission::AttendanceRespond));
    }

    public function test_every_persona_keeps_exactly_the_abilities_it_had(): void
    {
        $this->seed(DevSeeder::class);

        $has = fn (string $username, Permission $p): bool => EffectivePermissions::memberIdsWith($p)
            ->contains(Member::where('username', $username)->value('id'));

        foreach (['demo.direction', 'demo.player', 'demo.both', 'demo.committee', 'demo.young'] as $u) {
            $this->assertTrue($has($u, Permission::EventsView), "$u sees the planning");
            $this->assertTrue($has($u, Permission::AccountManage), "$u manages their own account");
        }

        // Everybody may answer; everybody but Dominique is expected to. No
        // role decides that, so no musician role is left to hold.
        foreach (['demo.direction', 'demo.player', 'demo.both', 'demo.committee', 'demo.young'] as $u) {
            $this->assertTrue($has($u, Permission::AttendanceRespond), "$u may answer");
            $this->assertSame($u !== 'demo.direction', Member::where('username', $u)->sole()->takes_part, "$u expected");
        }
        $this->assertNull(Role::where('key', 'musician')->first());
    }

    public function test_the_young_member_has_logged_in_because_a_parent_uses_the_account(): void
    {
        // Null here makes the roster pill the card "Jamais utilisé", which
        // says the opposite of who this persona is (#148).
        $this->assertNotNull(Member::where('username', 'demo.young')->value('last_login_at'));
        $this->assertNull(Member::where('username', 'demo.player')->value('last_login_at'));
    }

    public function test_seeding_twice_does_not_duplicate_anyone(): void
    {
        $this->seed(DevSeeder::class);

        $this->assertSame(1, Member::where('username', 'demo.player')->count());
    }

    public function test_the_seeder_uses_the_real_registers_rather_than_inventing_any(): void
    {
        // The register list belongs to the 2026_09_07_000001 migration; this
        // pins that the seeder adds none. A synthetic register would make a
        // local screenshot show a list no server has.
        $names = Section::orderBy('sort_order')->pluck('name')->all();

        $this->assertSame([
            'Batteurs',
            'Grosses-caisses',
            'Lyre',
            'Cloches',
            'Trompettes',
            'Trombones',
        ], $names);
        $this->assertTrue(
            Section::where('sort_order', '!=', 0)->exists(),
            'expected at least one section with a non-zero sort_order',
        );
    }

    public function test_a_hand_edited_roles_permissions_survive_a_reseed(): void
    {
        $direction = Role::where('key', 'direction')->sole();

        // Simulate a developer experimenting with a role's permissions...
        $direction->syncPermissions([Permission::RegistrationsView]);

        // ...and re-running the seeder, as `npm run dev` does on every start.
        $this->seed(DevSeeder::class);

        $this->assertSame(
            [Permission::RegistrationsView],
            $direction->permissions()->all(),
            'a hand-edited role\'s permissions must survive a re-seed',
        );
    }
}
