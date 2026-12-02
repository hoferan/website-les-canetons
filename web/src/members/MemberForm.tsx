import { useState } from "react";

import { Button, Checkbox, FormActions, Select, Switch } from "@ds";

import type {
  CommitteeFunctionResource,
  MemberResource,
  RoleResource,
  SectionResource,
  TeamResource,
} from "../api/generated/model";
import { FormError, FormField, RequiredLegend, formIsValid } from "../components/FormField";
import type { TranslatedError } from "../i18n";
import { registerName, roleDescription, roleName, t, teamName } from "../i18n";
import { OUTLINED_CARD } from "../carnival/raised";

export type MemberDraft = {
  firstName: string;
  lastName: string;
  username: string;
  sectionId: number | null;
  committeeFunctionId: number | null;
  instructorOfSectionId: number | null;
  teamIds: number[];
  publicVisible: boolean;
  takesPart: boolean;
  roleIds: number[];
};

/** An existing person as an editable draft, or an empty one for a new person. */
export function draftFrom(member: MemberResource | null): MemberDraft {
  return {
    firstName: member?.firstName ?? "",
    lastName: member?.lastName ?? "",
    username: member?.username ?? "",
    sectionId: member?.sectionId ?? null,
    committeeFunctionId: member?.committeeFunctionId ?? null,
    instructorOfSectionId: member?.instructorOfSectionId ?? null,
    teamIds: member?.teamIds ?? [],
    publicVisible: member?.publicVisible ?? false,
    // On for a new person: almost everybody added to the roster plays,
    // makes masks or teaches, and is asked about every event.
    takesPart: member?.takesPart ?? true,
    roleIds: member?.roleIds ?? [],
  };
}

/**
 * Create or edit one person.
 *
 * There is no password field: issuing a credential is its own action, the
 * same as resetting one (ADR 0016). The form says so instead of showing an
 * empty password box that would imply otherwise.
 *
 * The username is required because every member has an account: the roster
 * is the people the band tracks for events. People the band merely displays
 * are content, not members.
 *
 * Roles are inert while creating, because that is the API's shape: POST
 * /members grants only the baseline role and ignores any roleIds. Granting
 * anything else is one operation (PUT /members/{id}/roles) with its own
 * lockout invariants and audit entry, and accepting roles at creation would
 * make the unguarded path easier than the guarded one.
 *
 * The `disabled` attribute on those checkboxes is the one legitimate use in
 * this app. The rule against it exists because disabling a focused submit
 * button throws focus to <body> mid-request; a checkbox inert for the whole
 * life of the form is different, and `aria-disabled` on an input does not
 * stop it being toggled. The copy beneath explains why it is inert.
 *
 * `publicVisible` is a hand-written checkbox rather than a FormField, for the
 * reason FormField's comment gives: the value is a boolean and the label
 * follows the control. It carries min-h-touch itself, being neither a Button
 * nor an Input.
 *
 * `takesPart` is a switch, the control this app uses for a setting that is on
 * or off. It alone decides who is asked about events; the register and the
 * roles play no part in that (ADR 0051).
 */
export function MemberForm({
  member,
  sections,
  committeeFunctions,
  teams,
  roles,
  busy,
  error,
  problemFor,
  onSubmit,
  onCancel,
}: {
  member: MemberResource | null;
  sections: SectionResource[];
  committeeFunctions: CommitteeFunctionResource[];
  teams: TeamResource[];
  roles: RoleResource[];
  busy: boolean;
  error: TranslatedError | null;
  problemFor: (field: string) => string | undefined;
  onSubmit: (draft: MemberDraft) => void;
  onCancel: () => void;
}) {
  const [draft, setDraft] = useState<MemberDraft>(() => draftFrom(member));
  const creating = member === null;

  function set<K extends keyof MemberDraft>(key: K, value: MemberDraft[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  return (
    <form
      noValidate
      className={`${OUTLINED_CARD} mt-block flex flex-col gap-related p-4`}
      onSubmit={(event) => {
        event.preventDefault();
        // The button is aria-disabled, not disabled, so this early return is
        // what prevents a double submit.
        if (busy || !formIsValid(event.currentTarget)) {
          return;
        }
        onSubmit(draft);
      }}
    >
      <h2 className="font-display text-2xl">
        {creating
          ? t("members.add")
          : t("members.editPerson", { name: `${member.firstName} ${member.lastName}` })}
      </h2>

      <RequiredLegend />

      <FormField
        id="firstName"
        label={t("memberForm.firstName")}
        value={draft.firstName}
        onChange={(value) => set("firstName", value)}
        problem={problemFor("firstName")}
        required
      />

      <FormField
        id="lastName"
        label={t("memberForm.lastName")}
        value={draft.lastName}
        onChange={(value) => set("lastName", value)}
        problem={problemFor("lastName")}
        required
      />

      <FormField
        id="username"
        label={t("memberForm.username")}
        value={draft.username}
        onChange={(value) => set("username", value)}
        problem={problemFor("username")}
        required
        autoComplete="off"
      />
      <p className="text-sm text-ink-muted">
        {creating ? t("memberForm.passwordHintNew") : t("memberForm.passwordHintEdit")}
      </p>

      <div className="flex flex-col gap-1">
        <label htmlFor="sectionId">{t("memberForm.section")}</label>
        <Select
          id="sectionId"
          value={draft.sectionId ?? ""}
          onChange={(event) =>
            set("sectionId", event.target.value === "" ? null : Number(event.target.value))
          }
        >
          {/* Empty is a real answer: somebody who organises or makes masks
              and does not play belongs to no register. Whether they are asked
              about events is the switch below, not this field. */}
          <option value="">{t("members.noSection")}</option>
          {sections.map((section) => (
            <option key={section.id} value={section.id}>
              {registerName(section.name, section.nameDe)}
            </option>
          ))}
        </Select>
      </div>

      {/* A select over reference data, like the registers: the seats are
          ranked for /committee, and a typo cannot reach a public page. */}
      <div className="flex flex-col gap-1">
        <label htmlFor="committeeFunctionId">{t("memberForm.committeeFunction")}</label>
        <Select
          id="committeeFunctionId"
          value={draft.committeeFunctionId ?? ""}
          onChange={(event) =>
            set(
              "committeeFunctionId",
              event.target.value === "" ? null : Number(event.target.value),
            )
          }
        >
          {/* Empty is the ordinary answer: most of the band sit on no
              committee, and holding no seat is what keeps them off the public
              committee page. */}
          <option value="">{t("memberForm.noFunction")}</option>
          {committeeFunctions.map((seat) => (
            <option key={seat.id} value={seat.id}>
              {seat.name}
            </option>
          ))}
        </Select>
      </div>

      {/* A second register field, not a duplicate: `sectionId` is where
          somebody plays, and this is the register they teach. An instructor
          often teaches one and plays in another, and the public band page
          lists them under both. */}
      <div className="flex flex-col gap-1">
        <label htmlFor="instructorOfSectionId">{t("memberForm.instructorOf")}</label>
        <Select
          id="instructorOfSectionId"
          value={draft.instructorOfSectionId ?? ""}
          onChange={(event) =>
            set(
              "instructorOfSectionId",
              event.target.value === "" ? null : Number(event.target.value),
            )
          }
        >
          {/* Empty is the ordinary answer: most of the band teach nothing. */}
          <option value="">{t("memberForm.notInstructor")}</option>
          {sections.map((section) => (
            <option key={section.id} value={section.id}>
              {registerName(section.name, section.nameDe)}
            </option>
          ))}
        </Select>
      </div>

      {/* Checkboxes, since somebody can make masks and sew costumes, and do
          either beside a register. They work on the create form too, unlike
          the roles below: an équipe grants nothing. */}
      <fieldset className="flex flex-col gap-1">
        <legend>{t("memberForm.teamsLegend")}</legend>
        <p className="text-sm text-ink-muted">
          {teams.length > 0 ? t("memberForm.teamsHint") : t("memberForm.noTeams")}
        </p>
        {teams.map((team) => (
          <label key={team.id} className="flex min-h-touch items-center gap-2">
            <Checkbox
              checked={draft.teamIds.includes(team.id)}
              onChange={(event) =>
                set(
                  "teamIds",
                  event.target.checked
                    ? [...draft.teamIds, team.id]
                    : draft.teamIds.filter((id) => id !== team.id),
                )
              }
            />
            {teamName(team.name, team.nameDe)}
          </label>
        ))}
      </fieldset>

      <label className="flex min-h-touch items-center gap-2">
        <Checkbox
          checked={draft.publicVisible}
          onChange={(event) => set("publicVisible", event.target.checked)}
        />
        {t("memberForm.publicVisible")}
      </label>

      {/* Laid out like a role below: the hint sits under the label, describes
          the switch and is not part of its name. */}
      <div className="flex min-h-touch items-start gap-2 py-1">
        <Switch
          id="takesPart"
          aria-describedby="takesPart-hint"
          checked={draft.takesPart}
          onCheckedChange={(checked) => set("takesPart", checked)}
        />
        <div>
          <label htmlFor="takesPart">{t("memberForm.takesPart")}</label>
          <span id="takesPart-hint" className="block text-sm text-ink-muted">
            {t("memberForm.takesPartHint")}
          </span>
        </div>
      </div>

      <fieldset className="flex flex-col gap-1">
        <legend>{t("memberForm.rolesLegend")}</legend>
        {roles.map((role) => (
          /*
            The hint describes the checkbox and is not part of its label.
            Wrapped in one <label>, the whole paragraph would be read out as
            the name on every focus, and nothing could query by it.
          */
          <div key={role.id} className="flex min-h-touch items-start gap-2 py-1">
            <Checkbox
              id={`role-${role.id}`}
              // The baseline is fixed: the API refuses any role list without
              // it, so the box stays ticked rather than offering a save that
              // can only fail.
              disabled={creating || role.isBaseline}
              aria-describedby={`role-${role.id}-hint`}
              checked={draft.roleIds.includes(role.id)}
              onChange={(event) =>
                set(
                  "roleIds",
                  event.target.checked
                    ? [...draft.roleIds, role.id]
                    : draft.roleIds.filter((id) => id !== role.id),
                )
              }
            />
            <div>
              <label htmlFor={`role-${role.id}`}>{roleName(role)}</label>
              <span id={`role-${role.id}-hint`} className="block text-sm text-ink-muted">
                {roleDescription(role)}
              </span>
            </div>
          </div>
        ))}
        {creating ? (
          <p className="text-sm text-ink-muted">{t("memberForm.rolesAfterSave")}</p>
        ) : null}
      </fieldset>

      <FormError error={error} />

      <FormActions>
        <Button size="lg" type="submit" loading={busy}>
          {busy ? t("memberForm.saving") : t("common.save")}
        </Button>
        <Button size="lg" type="button" variant="secondary" onClick={onCancel}>
          {t("common.cancel")}
        </Button>
      </FormActions>
    </form>
  );
}
