<?php

namespace App\Http\Controllers\Api;

use App\Exceptions\ApiError;
use App\Http\Controllers\Controller;
use App\Http\Requests\ReorderTeamsRequest;
use App\Http\Requests\StoreTeamRequest;
use App\Http\Resources\TeamResource;
use App\Models\Team;
use App\Support\Audit;
use App\Support\Emits;
use Dedoc\Scramble\Attributes\Endpoint;
use Dedoc\Scramble\Attributes\Group;
use Dedoc\Scramble\Attributes\Response;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\DB;

/**
 * The équipes (#520), kept like the registers by whoever assigns members to
 * them. An équipe grants nothing (ADR 0051), so no write here can lock
 * anybody out.
 */
#[Group('Members', weight: 50)]
class TeamController extends Controller
{
    /**
     * List the équipes.
     *
     * Requires `members.manage`. The roster form reads it to offer the
     * équipes, and the équipe editor to list them.
     *
     * Returns every équipe with its names, in the order the committee has
     * set, and how many members are in each. An équipe describes what people
     * do, such as making masks; it grants nothing.
     */
    public function index(): AnonymousResourceCollection
    {
        // Assigned first so Scramble does not publish this comment as the 200
        // description. `index()` gives `useTeamIndex`; see SectionController.
        $teams = Team::withCount('members')->orderBy('sort_order')->orderBy('id')->get();

        return TeamResource::collection($teams);
    }

    /**
     * Read one équipe.
     *
     * Requires `members.manage`. Quote the `ETag` it returns in the
     * `If-Match` header of a rename or a delete.
     */
    #[Endpoint(operationId: 'team.show')]
    public function show(Team $team): TeamResource
    {
        return new TeamResource($team->loadCount('members'));
    }

    /**
     * Create an équipe.
     *
     * Requires `members.manage`. The new équipe goes last on the roster form.
     * Answers `201` with it.
     */
    #[Endpoint(operationId: 'team.store')]
    #[Response(201, 'The new équipe.')]
    public function store(StoreTeamRequest $request): JsonResponse
    {
        $team = Team::create([
            'name' => $request->validated('name'),
            'name_de' => $request->validated('nameDe'),
            'sort_order' => (int) Team::query()->max('sort_order') + 1,
        ]);
        Audit::record($request->user(), 'team.created', 'team', $team->id, $team->name);

        return response()->json(new TeamResource($team->loadCount('members')), 201);
    }

    /**
     * Rename an équipe.
     *
     * Requires `members.manage` and the `If-Match` from its read. Replaces
     * both names; a blank German name is stored as null.
     */
    #[Endpoint(operationId: 'team.update')]
    #[Response(200, 'The équipe as it now stands.')]
    public function update(StoreTeamRequest $request, Team $team): JsonResponse
    {
        $team->fill([
            'name' => $request->validated('name'),
            'name_de' => $request->validated('nameDe'),
        ])->save();
        Audit::record($request->user(), 'team.renamed', 'team', $team->id, $team->name);

        return response()->json(new TeamResource($team->loadCount('members')));
    }

    /**
     * Put the équipes in a new order.
     *
     * Requires `members.manage`. Takes every équipe's id, first to last; the
     * roster form follows it. Refuses with `409 teams_changed` when the list
     * does not name every équipe exactly once, which means somebody added or
     * deleted one meanwhile: read the list again.
     *
     * No `If-Match`, for the reason the register order has none: the body is
     * the whole order.
     */
    #[Endpoint(operationId: 'team.reorder')]
    #[Response(200, 'Every équipe, in the new order.')]
    #[Emits('teams_changed')]
    public function reorder(ReorderTeamsRequest $request): JsonResponse
    {
        $ids = $request->teamIds();
        $existing = Team::query()->pluck('id')->all();

        if (count($ids) !== count(array_unique($ids)) || array_diff($existing, $ids) !== [] || array_diff($ids, $existing) !== []) {
            return ApiError::json(409, 'teams_changed', 'The list does not name every équipe exactly once. Read it again.');
        }

        DB::transaction(function () use ($ids): void {
            foreach ($ids as $position => $id) {
                Team::query()->whereKey($id)->update(['sort_order' => $position + 1]);
            }
        });
        Audit::record($request->user(), 'team.reordered', 'team', null, implode(',', $ids));

        return response()->json(TeamResource::collection(
            Team::withCount('members')->orderBy('sort_order')->orderBy('id')->get(),
        ));
    }

    /**
     * Delete an équipe.
     *
     * Requires `members.manage` and the `If-Match` from its read. Takes the
     * équipe off every member in it and changes nothing else about them:
     * `memberCount` on the read says how many.
     */
    #[Endpoint(operationId: 'team.destroy')]
    #[Response(200, 'Deleted.')]
    public function destroy(Request $request, Team $team): JsonResponse
    {
        // The pivot's foreign key cascades, so its rows go with the équipe.
        $id = $team->id;
        $name = $team->name;
        $team->delete();
        Audit::record($request->user(), 'team.deleted', 'team', $id, $name);

        return response()->json(['ok' => true]);
    }
}
