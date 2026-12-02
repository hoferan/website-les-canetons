import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { HttpResponse, http } from "msw";
import { expect, test } from "vitest";

import { setMockUser } from "../mocks/handlers";
import { server } from "../mocks/node";
import { renderWithSession } from "../test/renderWithSession";
import { Teams } from "./Teams";

/**
 * The équipe editor (#520). The mocked backend starts with one équipe,
 * Maquillage, which Perrine (Cloches) is in.
 */
async function renderEditor() {
  setMockUser("demo.direction");
  await renderWithSession(<Teams />, { route: "/teams" });
  await screen.findAllByTestId("team-row");
}

function names(): string[] {
  return screen
    .queryAllByTestId("team-row")
    .map((row) => row.querySelector("p.font-semibold")?.textContent ?? "");
}

function rowFor(name: string): HTMLElement {
  const row = screen
    .getAllByTestId("team-row")
    .find((candidate) => candidate.querySelector("p.font-semibold")?.textContent?.startsWith(name));
  if (!row) {
    throw new Error(`no row for "${name}"`);
  }
  return row;
}

/** A row's button by its exact accessible name; the guillemets carry no-break spaces. */
function button(action: string, name: string): HTMLElement {
  return screen.getByRole("button", { name: `${action} «\u00a0${name}\u00a0»` });
}

async function add(name: string) {
  const user = userEvent.setup();
  const form = screen.getByRole("form", { name: "Nouvelle équipe" });
  await user.type(within(form).getByLabelText(/Nom en français/), name);
  await user.click(within(form).getByRole("button", { name: "Ajouter" }));
  return form;
}

test("lists the équipes with how many members each has", async () => {
  await renderEditor();

  expect(names()).toEqual(["Maquillage"]);
  expect(rowFor("Maquillage")).toHaveTextContent("1 membre");
});

test("adds an équipe at the end, then moves it up", async () => {
  const user = userEvent.setup();
  await renderEditor();

  await add("Costumes");
  await waitFor(() => expect(names()).toEqual(["Maquillage", "Costumes"]));
  expect(rowFor("Costumes")).toHaveTextContent("0 membre");

  expect(button("Monter", "Maquillage")).toHaveAttribute("aria-disabled", "true");
  await user.click(button("Monter", "Costumes"));

  await waitFor(() => expect(names()).toEqual(["Costumes", "Maquillage"]));
});

test("gives an équipe a German name, shown beside the French one", async () => {
  const user = userEvent.setup();
  await renderEditor();

  await user.click(button("Modifier", "Maquillage"));
  const [field] = await screen.findAllByLabelText("Nom en allemand");
  await user.type(field!, "Schminke");
  await user.click(screen.getByRole("button", { name: "Enregistrer" }));

  await waitFor(() => expect(names()).toEqual(["Maquillage · Schminke"]));
});

test("refuses a French name another équipe has, whatever the case", async () => {
  await renderEditor();

  const form = await add("maquillage");

  expect(await within(form).findByText(/déjà/)).toBeInTheDocument();
});

test("deletes an équipe somebody is in, after saying it comes off them", async () => {
  const user = userEvent.setup();
  await renderEditor();

  await user.click(button("Supprimer", "Maquillage"));
  const dialog = await screen.findByRole("alertdialog");
  expect(dialog).toHaveTextContent("Cette équipe compte 1 membre");
  await user.click(within(dialog).getByRole("button", { name: "Supprimer" }));

  await waitFor(() => expect(names()).toEqual([]));
  expect(screen.getByText("Aucune équipe pour l'instant.")).toBeInTheDocument();
});

test("says so when somebody added or deleted an équipe while this one moved", async () => {
  const user = userEvent.setup();
  server.use(
    http.put("/api/v1/teams/order", () =>
      HttpResponse.json(
        {
          title: "Conflict",
          status: 409,
          code: "teams_changed",
          instance: "/api/v1/teams/order",
          errors: [],
          requestId: "test",
          detail: "",
        },
        { status: 409 },
      ),
    ),
  );
  await renderEditor();
  await add("Costumes");
  await waitFor(() => expect(names()).toEqual(["Maquillage", "Costumes"]));

  await user.click(button("Descendre", "Maquillage"));

  expect(
    await screen.findByText(/a ajouté ou supprimé une équipe entre-temps/),
  ).toBeInTheDocument();
});
