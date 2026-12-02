import { useQueryClient } from "@tanstack/react-query";
import { ArrowDown, ArrowUp } from "lucide-react";
import { useState } from "react";

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  Button,
  FormActions,
  IconButton,
  StateMessage,
  Surface,
} from "@ds";

import { rowsOf } from "../api/collection";
import {
  getMemberIndexQueryKey,
  getTeamIndexQueryKey,
  teamDestroy,
  teamReorder,
  teamShow,
  teamStore,
  teamUpdate,
  useTeamIndex,
} from "../api/generated/endpoints";
import type { TeamResource } from "../api/generated/model";
import { entityTagOf, ifMatch } from "../api/ifMatch";
import { useApiFormError } from "../api/useApiFormError";
import { FormError, FormField, formIsValid } from "../components/FormField";
import { PageSection } from "../components/PageSection";
import { listState } from "../components/listState";
import { t, teamName } from "../i18n";

import { usePageTitle } from "../components/pageTitle";

type TeamDraft = { name: string; nameDe: string };

const EMPTY: TeamDraft = { name: "", nameDe: "" };

function bodyOf(draft: TeamDraft) {
  return { name: draft.name, nameDe: draft.nameDe.trim() === "" ? null : draft.nameDe };
}

/**
 * The équipe list (#520): add, rename, reorder, delete, like the register
 * list. Who is in an équipe is chosen on the member form; this page only
 * keeps the list.
 *
 * Rename and delete each start with a read of the one équipe, whose `ETag`
 * the write quotes back. Unlike a register, an équipe in use can be deleted:
 * it only comes off its members, so the dialog says how many and lets it go.
 */
export function Teams() {
  usePageTitle(t("teams.heading"));
  const queryClient = useQueryClient();
  const list = useTeamIndex();
  const teams = rowsOf<TeamResource>(list.data);
  const [moving, setMoving] = useState(false);
  const reordering = useApiFormError(t("teams.moveFailed"));
  const state = listState(list, {
    loadFailed: t("teams.loadFailed"),
    rowHeight: 8.75,
    empty: teams.length > 0 ? null : { title: t("teams.empty") },
  });

  const refresh = async () => {
    // The roster too: a delete takes the équipe off its members' cards.
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: getTeamIndexQueryKey() }),
      queryClient.invalidateQueries({ queryKey: getMemberIndexQueryKey() }),
    ]);
  };

  const move = async (index: number, by: -1 | 1) => {
    const target = index + by;
    if (moving || target < 0 || target >= teams.length) {
      return;
    }
    const ids = teams.map((team) => team.id);
    ids.splice(target, 0, ...ids.splice(index, 1));
    setMoving(true);
    reordering.clear();
    try {
      await teamReorder({ teamIds: ids });
    } catch (thrown) {
      reordering.setFromThrown(thrown);
    } finally {
      // Refetched on a refusal too: teams_changed means the list on screen
      // is not the one stored.
      await refresh();
      setMoving(false);
    }
  };

  return (
    <PageSection width="form">
      <h1 className="font-display text-3xl">{t("teams.heading")}</h1>
      <p className="mt-tight text-ink-muted">{t("teams.intro")}</p>

      {/* No action in the empty state: the form to add one is right below. */}
      {state ? <StateMessage {...state} className="mt-block" /> : null}

      <div role="alert">
        {reordering.error !== null ? (
          <p className="mt-block text-danger">{reordering.error.message}</p>
        ) : null}
      </div>

      <ol className="mt-block grid gap-related empty:hidden">
        {teams.map((team, index) => (
          <TeamRow
            key={team.id}
            team={team}
            first={index === 0}
            last={index === teams.length - 1}
            moving={moving}
            onMove={(by) => void move(index, by)}
            onChanged={refresh}
          />
        ))}
      </ol>

      <NewTeam onCreated={refresh} />
    </PageSection>
  );
}

function TeamRow({
  team,
  first,
  last,
  moving,
  onMove,
  onChanged,
}: {
  team: TeamResource;
  first: boolean;
  last: boolean;
  moving: boolean;
  onMove: (by: -1 | 1) => void;
  onChanged: () => Promise<void>;
}) {
  const [editing, setEditing] = useState<{ draft: TeamDraft; etag: string } | null>(null);
  const [deleting, setDeleting] = useState<{ read: TeamResource; etag: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const saving = useApiFormError(t("teams.saveFailed"));
  const removing = useApiFormError(t("teams.deleteFailed"));
  const label = teamName(team.name, team.nameDe);

  // The read is where "while this form was open" starts, so it happens when
  // the row opens, not when it saves. The delete dialog takes its count from
  // it too, rather than from a list that may be minutes old.
  const open = async (then: "edit" | "delete") => {
    setBusy(true);
    try {
      const read = await teamShow(team.id);
      const etag = read.status === 200 ? entityTagOf(read) : null;
      if (read.status !== 200 || etag === null) {
        return;
      }
      if (then === "edit") {
        saving.clear();
        setEditing({ draft: { name: read.data.name, nameDe: read.data.nameDe ?? "" }, etag });
      } else {
        removing.clear();
        setDeleting({ read: read.data, etag });
      }
    } catch (thrown) {
      (then === "edit" ? saving : removing).setFromThrown(thrown);
    } finally {
      setBusy(false);
    }
  };

  const save = async () => {
    if (editing === null) {
      return;
    }
    setBusy(true);
    try {
      await teamUpdate(team.id, bodyOf(editing.draft), ifMatch(editing.etag));
      await onChanged();
      setEditing(null);
    } catch (thrown) {
      saving.setFromThrown(thrown);
    } finally {
      setBusy(false);
    }
  };

  const destroy = async () => {
    if (deleting === null) {
      return;
    }
    setBusy(true);
    try {
      await teamDestroy(team.id, ifMatch(deleting.etag));
      setDeleting(null);
      await onChanged();
    } catch (thrown) {
      removing.setFromThrown(thrown);
    } finally {
      setBusy(false);
    }
  };

  const members = deleting?.read.memberCount ?? 0;

  return (
    <Surface as="li" data-testid="team-row">
      {editing === null ? (
        <div className="flex flex-wrap items-center justify-between gap-related">
          <div className="min-w-0">
            {/* Both names when there are two, as on /registers. */}
            <p className="font-semibold">
              {team.name}
              {team.nameDe === null ? "" : ` · ${team.nameDe}`}
            </p>
            <p className="text-sm text-ink-muted">
              {t("teams.members", { count: team.memberCount ?? 0 })}
            </p>
          </div>
          {/* The same controls as a register's row, for the same reasons:
              arrows apart, Supprimer last, aria-disabled and never
              `disabled` while a write runs. */}
          <div className="flex flex-wrap items-center gap-tight">
            <IconButton
              type="button"
              variant="secondary"
              icon={ArrowUp}
              label={t("teams.moveUpAria", { label })}
              word={t("common.moveUp")}
              aria-disabled={first || moving}
              onClick={() => {
                if (first || moving) return;
                onMove(-1);
              }}
            />
            <IconButton
              type="button"
              variant="secondary"
              icon={ArrowDown}
              label={t("teams.moveDownAria", { label })}
              word={t("common.moveDown")}
              aria-disabled={last || moving}
              onClick={() => {
                if (last || moving) return;
                onMove(1);
              }}
            />
            <Button
              type="button"
              variant="secondary"
              aria-label={t("teams.editAria", { label })}
              aria-disabled={busy}
              onClick={() => {
                if (busy) return;
                void open("edit");
              }}
            >
              {t("common.edit")}
            </Button>
            <Button
              type="button"
              variant="secondary"
              aria-label={t("teams.deleteAria", { label })}
              aria-disabled={busy}
              onClick={() => {
                if (busy) return;
                void open("delete");
              }}
            >
              {t("common.delete")}
            </Button>
          </div>
          {removing.error !== null && deleting === null ? (
            <p role="alert" className="w-full text-sm text-danger">
              {removing.error.message}
            </p>
          ) : null}
        </div>
      ) : (
        <form
          noValidate
          className="grid gap-related"
          onSubmit={(submitted) => {
            submitted.preventDefault();
            if (busy || !formIsValid(submitted.currentTarget)) {
              return;
            }
            void save();
          }}
        >
          <TeamFields
            idPrefix={`team-${team.id}`}
            draft={editing.draft}
            onChange={(draft) => setEditing({ ...editing, draft })}
            problemFor={saving.messageFor}
          />
          <FormError error={saving.error} />
          <FormActions>
            <Button size="lg" type="submit" loading={busy}>
              {t("common.save")}
            </Button>
            <Button size="lg" type="button" variant="secondary" onClick={() => setEditing(null)}>
              {t("common.cancel")}
            </Button>
          </FormActions>
        </form>
      )}

      <AlertDialog
        open={deleting !== null}
        // Cancel and Escape both land here; this keeps the dialog open while
        // the delete runs.
        onOpenChange={(next) => {
          if (!next && !busy) setDeleting(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("teams.deleteTitle", { label })}</AlertDialogTitle>
            <AlertDialogDescription>
              {members > 0
                ? t("teams.deleteInUse", { members: t("teams.members", { count: members }) })
                : t("teams.deleteUnused")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div role="alert">
            {removing.error !== null ? (
              <p className="text-danger">{removing.error.message}</p>
            ) : null}
          </div>
          <AlertDialogFooter>
            <Button
              size="lg"
              type="button"
              variant="danger"
              aria-disabled={busy}
              onClick={() => {
                if (busy) return;
                void destroy();
              }}
            >
              {t("common.delete")}
            </Button>
            <AlertDialogCancel aria-disabled={busy}>{t("common.cancel")}</AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Surface>
  );
}

function NewTeam({ onCreated }: { onCreated: () => Promise<void> }) {
  const [draft, setDraft] = useState<TeamDraft>(EMPTY);
  const [busy, setBusy] = useState(false);
  const creating = useApiFormError(t("teams.saveFailed"));

  return (
    <Surface
      as="form"
      variant="placeholder"
      noValidate
      aria-labelledby="new-team-heading"
      className="mt-block grid gap-related"
      onSubmit={(submitted) => {
        submitted.preventDefault();
        if (busy || !formIsValid(submitted.currentTarget)) {
          return;
        }
        setBusy(true);
        void teamStore(bodyOf(draft))
          .then(async () => {
            creating.clear();
            setDraft(EMPTY);
            await onCreated();
          })
          .catch(creating.setFromThrown)
          .finally(() => setBusy(false));
      }}
    >
      <h2 id="new-team-heading" className="font-display text-xl">
        {t("teams.newHeading")}
      </h2>
      <TeamFields
        idPrefix="new-team"
        draft={draft}
        onChange={setDraft}
        problemFor={creating.messageFor}
      />
      <FormError error={creating.error} />
      <FormActions>
        <Button size="lg" type="submit" loading={busy}>
          {t("teams.add")}
        </Button>
      </FormActions>
    </Surface>
  );
}

/** The two names, shared by the new-équipe form and a row being edited. */
function TeamFields({
  idPrefix,
  draft,
  onChange,
  problemFor,
}: {
  idPrefix: string;
  draft: TeamDraft;
  onChange: (draft: TeamDraft) => void;
  problemFor: (field: string) => string | undefined;
}) {
  return (
    <>
      <FormField
        id={`${idPrefix}-fr`}
        label={t("fields.labelFr")}
        value={draft.name}
        onChange={(name) => onChange({ ...draft, name })}
        problem={problemFor("name")}
        required
        maxLength={60}
      />
      <FormField
        id={`${idPrefix}-de`}
        label={t("fields.labelDe")}
        value={draft.nameDe}
        onChange={(nameDe) => onChange({ ...draft, nameDe })}
        problem={problemFor("nameDe")}
        maxLength={60}
      />
    </>
  );
}
