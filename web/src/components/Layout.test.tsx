import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { HttpResponse, http } from "msw";
import { MemoryRouter } from "react-router-dom";
import { expect, test } from "vitest";

import { t } from "../i18n";
import { currentMockUser, setMockUser } from "../mocks/handlers";
import { server } from "../mocks/node";
import { AppRoutes } from "../routes";
import { renderWithSession } from "../test/renderWithSession";
import { EnvRibbon } from "./EnvRibbon";
import { Layout } from "./Layout";

test.each([
  ["dev", true],
  ["test", true],
  ["qa", true],
  ["prod", false],
  // An env nobody configured gets no ribbon, or the live site would show one.
  // Asserted on textContent because querying for "" matches every node.
  ["", false],
  ["something-else", false],
])("env %s shows a ribbon: %s", (env, shown) => {
  const { container } = render(
    <MemoryRouter>
      <EnvRibbon env={env} />
    </MemoryRouter>,
  );

  expect(container.textContent).toBe(shown ? env.toUpperCase() : "");
});

// Only a PR preview's mocked backend answers "preview" (#353). English in
// both locales: only developers and reviewers see it.
// The colour is what tells a tester where they are before they read
// anything, so no two envs may share one.
test("every env's ribbon has a colour of its own", () => {
  const colours = ["dev", "test", "qa", "preview"].map((env) => {
    const { container, unmount } = render(<EnvRibbon env={env} />);
    const found = [...container.querySelectorAll("div")]
      .flatMap((el) => [...el.classList])
      .filter((c) => c.startsWith("bg-"));
    unmount();
    return [...new Set(found)].join(" ");
  });

  expect(colours.every((c) => /^bg-\w+$/.test(c))).toBe(true);
  expect(new Set(colours).size).toBe(4);
});

test("a preview says which PR it is", () => {
  const { container } = render(
    <MemoryRouter>
      <EnvRibbon env="preview" />
    </MemoryRouter>,
  );

  expect(container.textContent).toMatch(/^PR-\S+$/);
});

/**
 * The band's accounts elsewhere (#224): the gallery and the two networks in
 * the nav, and all three again in the footer. Each opens a new tab. The nav's
 * gallery entry keeps its own name; the others are named after the network.
 */
test.each([
  ["Galerie sur Flickr (nouvel onglet)", "flickr.com/photos/201962767@N02"],
  ["Instagram (nouvel onglet)", "instagram.com/guggen_lescanetons"],
  ["Facebook (nouvel onglet)", "facebook.com/p/Guggenmusik-Les-Canetons"],
  ["Flickr (nouvel onglet)", "flickr.com/photos/201962767@N02"],
])("%s is external and opens in a new tab", async (name, url) => {
  await renderWithSession(<AppRoutes />, { route: "/login" });

  // getAll: the networks are in the nav AND the footer, under one name.
  const links = screen.getAllByRole("link", { name });
  for (const link of links) {
    expect(link).toHaveAttribute("href", expect.stringContaining(url));
    expect(link).toHaveAttribute("target", "_blank");
    // Without rel=noreferrer a target=_blank link hands the opened page a
    // window.opener reference back into this one.
    expect(link).toHaveAttribute("rel", "noreferrer");
  }
});

test("the networks are in both the nav and the footer", async () => {
  await renderWithSession(<AppRoutes />, { route: "/login" });

  const nav = screen.getByRole("navigation", { name: "Navigation principale" });
  const footer = screen.getByRole("contentinfo");
  for (const name of ["Instagram (nouvel onglet)", "Facebook (nouvel onglet)"]) {
    expect(within(nav).getByRole("link", { name })).toBeInTheDocument();
    expect(within(footer).getByRole("link", { name })).toBeInTheDocument();
  }
  expect(footer).toHaveTextContent("Suivez-nous");
});

test("the desktop bar labels Galerie beside its mark, and shows the networks as marks alone", async () => {
  await renderWithSession(<AppRoutes />, { route: "/login" });

  const bar = within(
    screen.getByRole("navigation", { name: "Navigation principale" }),
  ).getAllByRole("list")[0]!;
  const text = (name: string) => within(bar).getByRole("link", { name }).textContent;
  expect(text("Galerie sur Flickr (nouvel onglet)")).toBe("Galerie");
  expect(text("Instagram (nouvel onglet)")).toBe("");
  expect(text("Facebook (nouvel onglet)")).toBe("");
  // Every external entry carries its brand mark, so none gets the arrow.
  expect(bar.querySelector(".lucide-external-link")).toBeNull();
});

test("the footer offers joining and writing in, and names each network on screen", async () => {
  await renderWithSession(<AppRoutes />, { route: "/login" });

  const footer = screen.getByRole("contentinfo");
  expect(within(footer).getByRole("link", { name: "Nous rejoindre" })).toHaveAttribute(
    "href",
    "/join",
  );
  expect(within(footer).getByRole("link", { name: "Contact" })).toHaveAttribute("href", "/contact");
  // Visible names, not icons alone: the Flickr mark is two dots.
  for (const name of ["Instagram", "Facebook", "Flickr"]) {
    expect(within(footer).getByRole("link", { name: new RegExp(`^${name}`) })).toHaveTextContent(
      name,
    );
  }
});

test("the phone menu names the networks beside their marks", async () => {
  const user = userEvent.setup();
  await renderWithSession(<AppRoutes />, { route: "/login" });
  await openPhoneMenu(user);

  const layer = await screen.findByRole("dialog", { name: "Menu" });
  expect(within(layer).getByRole("link", { name: /^Instagram/ })).toHaveTextContent("Instagram");
  expect(within(layer).getByRole("link", { name: /^Facebook/ })).toHaveTextContent("Facebook");
});

// A raised button takes its pink shadow and white ring from the surface it
// sits in, so a black region that does not say it is the stage leaves ink
// shadows and violet rings on black.
test("every black region declares itself the stage", async () => {
  const user = userEvent.setup();
  const { container } = await renderWithSession(<AppRoutes />, { route: "/join" });
  await openPhoneMenu(user);
  await screen.findByRole("dialog", { name: "Menu" });

  const black = [...document.querySelectorAll(".bg-stage")];
  // The header, the nav bar, the phone layer and the footer. A member's phone
  // layer adds a sticky foot, inside the layer.
  expect(black.length).toBeGreaterThanOrEqual(4);
  for (const region of black) {
    expect(region.closest("[data-surface='stage']")).not.toBeNull();
  }
  expect(container.querySelector("footer")).toHaveAttribute("data-surface", "stage");
});

test("the auth link says Connexion when nobody is logged in", async () => {
  await renderWithSession(<AppRoutes />, { route: "/login" });
  const link = screen.getByRole("link", { name: "Connexion" });
  expect(link).toBeInTheDocument();
  expect(link).toHaveAttribute("href", "/login");
});

/**
 * The nav has two shapes (#99): a desktop bar with the account under an avatar,
 * and a phone list that exists only while the Menu is open. jsdom applies no
 * CSS, so the desktop bar is always in the tree here; a phone test opens the
 * Menu first, and names the phone account row by the username it shows.
 */
const openPhoneMenu = (user: ReturnType<typeof userEvent.setup>) =>
  user.click(screen.getByRole("button", { name: "Menu de navigation" }));

test("the desktop avatar opens the account menu once logged in", async () => {
  setMockUser("demo.direction");
  await renderWithSession(<AppRoutes />, { route: "/login" });
  // A chunk of its own, which a visitor never downloads (#476).
  const trigger = await screen.findByRole("button", { name: /^Compte de demo\.direction/ });
  expect(trigger).toHaveAttribute("aria-haspopup", "menu");
  expect(screen.queryByRole("link", { name: "Connexion" })).toBeNull();
});

test("the desktop menu names who is logged in, then the account, the committee's screens and the way out", async () => {
  const user = userEvent.setup();
  setMockUser("demo.direction");
  await renderWithSession(<AppRoutes />, { route: "/login" });

  await user.click(screen.getByRole("button", { name: /^Compte de demo\.direction/ }));

  const menu = await screen.findByRole("menu");
  expect(menu).toHaveTextContent("Dominique Direction");
  const items = screen.getAllByRole("menuitem");
  expect(items.map((item) => item.textContent)).toEqual([
    "Mon compte",
    "Catégories",
    "Membres",
    "Boîte de réception2",
    "Médias",
    "Pupitres",
    "Équipes",
    "Rôles",
    "Site web",
    "Déconnexion",
  ]);
  // Not back at the login form: the member's own account.
  expect(items[0]).toHaveAttribute("href", "/account");
  expect(items[1]).toHaveAttribute("href", "/event-tags");
  expect(items[2]).toHaveAttribute("href", "/members");
});

/**
 * The committee's screens live under the avatar (#99), so the bar keeps to
 * pages and fits on one line. Their count shows on the avatar.
 */
test("the committee's screens are under the avatar, not in the desktop bar", async () => {
  setMockUser("demo.direction");
  await renderWithSession(<AppRoutes />, { route: "/login" });

  expect(screen.queryByRole("link", { name: "Membres" })).toBeNull();
  expect(screen.queryByRole("link", { name: /Boîte de réception/ })).toBeNull();
  expect(
    await screen.findByRole("button", { name: "Compte de demo.direction, 2 en attente" }),
  ).toBeInTheDocument();
});

test("a member with no committee screen gets only the account and the way out", async () => {
  const user = userEvent.setup();
  setMockUser("demo.player");
  await renderWithSession(<AppRoutes />, { route: "/login" });

  await user.click(screen.getByRole("button", { name: "Compte de demo.player" }));

  // Absent, not refused: a link that leads to "Accès refusé" teaches people
  // that parts of the site are broken for them.
  const items = await screen.findAllByRole("menuitem");
  expect(items.map((item) => item.textContent)).toEqual(["Mon compte", "Déconnexion"]);
});

/**
 * The phone menu is a full-screen layer (#99): the member's own
 * screens first, then the public pages, and the account in a footer, last.
 */
test("the phone layer puts the member's screens first and the account last", async () => {
  const user = userEvent.setup();
  setMockUser("demo.direction");
  await renderWithSession(<AppRoutes />, { route: "/login" });
  await openPhoneMenu(user);

  const layer = await screen.findByRole("dialog", { name: "Menu" });
  const mine = within(layer).getByRole("list", { name: "Mon espace" });
  expect(
    within(mine)
      .getAllByRole("link")
      .map((link) => link.getAttribute("href")),
  ).toEqual([
    "/events",
    "/event-tags",
    "/members",
    "/inbox",
    "/media",
    "/registers",
    "/teams",
    "/roles",
    "/website",
  ]);
  const band = within(layer).getByRole("list", { name: "Le groupe" });
  expect(within(band).getByRole("link", { name: "Nous rejoindre" })).toBeInTheDocument();

  // The account comes after both lists.
  const account = within(layer).getByRole("link", { name: "Mon compte" });
  expect(band.compareDocumentPosition(account) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  expect(within(layer).getByRole("button", { name: "Déconnexion" })).toBeInTheDocument();
});

/**
 * Both website routes need content.manage, images.manage and history.manage
 * together, so a role holding only some of them gets neither the entry nor the
 * page, whose every action would answer 403.
 */
test("Site web needs all three website permissions, in the menu and on the route", async () => {
  const user = userEvent.setup();
  setMockUser("demo.direction");
  const direction = currentMockUser();
  if (!direction) throw new Error("demo.direction is missing from the mock");
  server.use(
    http.get("/api/v1/me", () =>
      HttpResponse.json({
        ...direction,
        permissions: direction.permissions.filter((one) => one !== "history.manage"),
      }),
    ),
  );
  await renderWithSession(<AppRoutes />, { route: "/website" });

  expect(await screen.findByRole("heading", { name: t("guards.deniedHeading") })).toBeVisible();
  await openPhoneMenu(user);
  const mine = await screen.findByRole("list", { name: "Mon espace" });
  expect(
    within(mine)
      .getAllByRole("link")
      .map((link) => link.getAttribute("href")),
  ).not.toContain("/website");
  expect(within(mine).getByRole("link", { name: "Médias" })).toBeInTheDocument();
});

test("a player's card holds only Planning", async () => {
  const user = userEvent.setup();
  setMockUser("demo.player");
  await renderWithSession(<AppRoutes />, { route: "/login" });
  await openPhoneMenu(user);

  const mine = await screen.findByRole("list", { name: "Mon espace" });
  expect(
    within(mine)
      .getAllByRole("link")
      .map((link) => link.textContent),
  ).toEqual(["Planning"]);
});

test("logged out, the phone list has no headings and ends with Connexion", async () => {
  const user = userEvent.setup();
  await renderWithSession(<AppRoutes />, { route: "/" });
  await openPhoneMenu(user);

  expect(screen.queryByText("Mon espace")).toBeNull();
  expect(screen.queryByText("Le groupe")).toBeNull();
  const links = within(document.getElementById("nav-menu")!).getAllByRole("link");
  expect(links.at(-1)).toHaveAccessibleName("Connexion");
});

/**
 * #99: the logout sits behind a menu, never one stray click from the name.
 * Until a menu is opened there is no logout anywhere in the tree.
 */
test("keeps the logout out of reach until a menu is opened", async () => {
  setMockUser("demo.player");
  await renderWithSession(<AppRoutes />, { route: "/events" });

  await screen.findByRole("button", { name: "Compte de demo.player" });
  expect(screen.queryByText("Déconnexion")).toBeNull();
});

test("marks the account as the current page on /account", async () => {
  const user = userEvent.setup();
  setMockUser("demo.player");
  await renderWithSession(<AppRoutes />, { route: "/account" });
  await screen.findByRole("heading", { name: "Mon compte" });

  await openPhoneMenu(user);
  const layer = await screen.findByRole("dialog", { name: "Menu" });
  expect(within(layer).getByRole("link", { name: "Mon compte" })).toHaveAttribute(
    "aria-current",
    "page",
  );
  await user.click(within(layer).getByRole("button", { name: "Fermer le menu" }));

  await user.click(screen.getByRole("button", { name: "Compte de demo.player" }));
  expect(await screen.findByRole("menuitem", { name: "Mon compte" })).toHaveAttribute(
    "aria-current",
    "page",
  );
});

test("hides the committee's screens from an anonymous visitor", async () => {
  const user = userEvent.setup();
  await renderWithSession(<AppRoutes />, { route: "/login" });
  await openPhoneMenu(user);
  expect(screen.queryByRole("link", { name: "Membres" })).toBeNull();
});

test("the Menu button opens the layer, and the ✕ and Escape close it", async () => {
  const user = userEvent.setup();
  await renderWithSession(<AppRoutes />, { route: "/login" });

  const toggle = screen.getByRole("button", { name: "Menu de navigation" });
  expect(toggle).toHaveAttribute("aria-expanded", "false");

  await user.click(toggle);
  expect(toggle).toHaveAttribute("aria-expanded", "true");
  await user.click(screen.getByRole("button", { name: "Fermer le menu" }));
  expect(toggle).toHaveAttribute("aria-expanded", "false");
  expect(screen.queryByRole("dialog")).toBeNull();

  await user.click(toggle);
  await user.keyboard("{Escape}");
  expect(screen.queryByRole("dialog")).toBeNull();
});

test("choosing a page in the layer closes it", async () => {
  const user = userEvent.setup();
  await renderWithSession(<AppRoutes />, { route: "/login" });
  await openPhoneMenu(user);

  const layer = await screen.findByRole("dialog", { name: "Menu" });
  await user.click(within(layer).getByRole("link", { name: "Contact" }));

  expect(screen.queryByRole("dialog")).toBeNull();
});

test("shows Planning to any logged-in member, first in the bar", async () => {
  setMockUser("demo.player");
  await renderWithSession(<AppRoutes />, { route: "/login" });
  const bar = screen.getByRole("navigation", { name: "Navigation principale" });
  const first = within(within(bar).getAllByRole("list")[0]!).getAllByRole("link")[0];
  expect(first).toHaveAccessibleName("Planning");
  expect(first).toHaveAttribute("href", "/events");
});

test("an account holding nothing is offered neither Planning nor Mon compte", async () => {
  // Both entries answer to a permission, like every other screen in the nav,
  // so a session alone does not show them. Only a hand edit in the database
  // leaves an account without the baseline role, and that account must not
  // be offered two links that lead to "Accès refusé".
  const user = userEvent.setup();
  setMockUser("demo.nobaseline");
  await renderWithSession(<AppRoutes />, { route: "/login" });

  await user.click(await screen.findByRole("button", { name: "Compte de demo.nobaseline" }));
  const items = await screen.findAllByRole("menuitem");
  expect(items.map((item) => item.textContent)).toEqual(["Déconnexion"]);
  await user.keyboard("{Escape}");

  expect(screen.queryByRole("link", { name: "Planning" })).toBeNull();
  await openPhoneMenu(user);
  const layer = await screen.findByRole("dialog", { name: "Menu" });
  expect(within(layer).queryByRole("link", { name: "Planning" })).toBeNull();
  expect(within(layer).queryByRole("link", { name: "Mon compte" })).toBeNull();
  expect(within(layer).getByRole("button", { name: "Déconnexion" })).toBeInTheDocument();
});

test("shows the inbox to a member who may only read guest lists", async () => {
  // The bookings source answers to registrations.view (#123), so a role that
  // reads guest lists but not the public's messages still has an inbox.
  const user = userEvent.setup();
  setMockUser("demo.guestlists");
  await renderWithSession(<AppRoutes />, { route: "/login" });

  await user.click(await screen.findByRole("button", { name: "Compte de demo.guestlists" }));
  const items = await screen.findAllByRole("menuitem");
  expect(items.map((item) => item.textContent)).toContain("Boîte de réception");
});

test("hides Planning from an anonymous visitor", async () => {
  // The planning is the members' tool. The public agenda is a separate page.
  await renderWithSession(<AppRoutes />, { route: "/login" });
  expect(screen.queryByRole("link", { name: "Planning" })).toBeNull();
});

/**
 * The way out. MustChangePassword relies on the logout being in the chrome,
 * so its gate traps nobody; these tests hold that.
 */
test("offers no way out to somebody who is not logged in", async () => {
  await renderWithSession(<AppRoutes />, { route: "/" });
  expect(screen.queryByRole("button", { name: "Déconnexion" })).not.toBeInTheDocument();
  expect(screen.queryByRole("button", { name: /demo\./ })).not.toBeInTheDocument();
});

test("offers a logout to every logged-in member, whatever they can do", async () => {
  const user = userEvent.setup();
  setMockUser("demo.player");
  await renderWithSession(<AppRoutes />, { route: "/events" });

  await user.click(await screen.findByRole("button", { name: "Compte de demo.player" }));

  expect(await screen.findByRole("menuitem", { name: "Déconnexion" })).toBeInTheDocument();
});

/**
 * The server half only. Landing on `/` is a full page load, which jsdom
 * cannot perform or spy on (`window.location` is non-configurable), so
 * web/e2e/members.spec.ts proves it in a real browser.
 */
test("ends the session on the server", async () => {
  const user = userEvent.setup();
  setMockUser("demo.direction");
  // From /members, the page that breaks an in-app logout (see
  // session/logout.ts).
  await renderWithSession(<AppRoutes />, { route: "/members" });

  await user.click(await screen.findByRole("button", { name: /^Compte de demo\.direction/ }));
  await user.click(await screen.findByRole("menuitem", { name: "Déconnexion" }));

  await waitFor(() => expect(currentMockUser()).toBeNull());
});

test("ends the session from the phone layer too", async () => {
  const user = userEvent.setup();
  setMockUser("demo.direction");
  await renderWithSession(<AppRoutes />, { route: "/members" });

  await screen.findByRole("heading", { name: "Membres" });
  await openPhoneMenu(user);
  await user.click(screen.getByRole("button", { name: "Déconnexion" }));

  await waitFor(() => expect(currentMockUser()).toBeNull());
});

/**
 * The logout is reachable from inside the forced-password gate. That member
 * can reach /account/password and nothing else, which is why the logout is
 * in the chrome and not on a page. This is the only test that fails if the
 * button moves onto a page.
 */
test("stays reachable for a member held on /account/password by the password gate", async () => {
  const user = userEvent.setup();
  setMockUser("demo.mustchange");
  await renderWithSession(<AppRoutes />, { route: "/members" });

  await screen.findByRole("heading", { level: 1, name: "Mot de passe" });
  await user.click(screen.getByRole("button", { name: "Compte de demo.mustchange" }));
  expect(await screen.findByRole("menuitem", { name: "Déconnexion" })).toBeInTheDocument();
});

test("the account menu reads German under the German locale", async () => {
  const user = userEvent.setup();
  setMockUser("demo.player");
  await renderWithSession(<Layout />, { locale: "de-CH" });

  await user.click(await screen.findByRole("button", { name: "Konto von demo.player" }));

  expect(await screen.findByRole("menuitem", { name: "Mein Konto" })).toBeInTheDocument();
  expect(screen.getByRole("menuitem", { name: "Abmelden" })).toBeInTheDocument();
});

test("the nav renders in German under the German locale", async () => {
  await renderWithSession(<Layout />, { locale: "de-CH" });

  const nav = screen.getByRole("navigation", { name: "Hauptnavigation" });
  expect(within(nav).getByRole("link", { name: "Mitmachen" })).toBeInTheDocument();
  expect(within(nav).getByRole("link", { name: "Wo Sie uns sehen" })).toBeInTheDocument();
  expect(within(nav).getByRole("link", { name: "Anmelden" })).toBeInTheDocument();
  const footer = screen.getByRole("contentinfo");
  expect(within(footer).getByRole("link", { name: "Mitmachen" })).toBeInTheDocument();
  expect(within(footer).getByRole("link", { name: "Kontakt" })).toBeInTheDocument();
  expect(screen.getByText(/Alle Rechte vorbehalten\./)).toBeInTheDocument();
  expect(screen.getByRole("contentinfo")).toHaveTextContent("Folgen Sie uns");
  expect(screen.getAllByRole("link", { name: "Instagram (neuer Tab)" })).toHaveLength(2);
  expect(screen.getByRole("link", { name: "Flickr (neuer Tab)" })).toBeInTheDocument();
  expect(
    screen.getAllByRole("link", { name: "Galerie auf Flickr (neuer Tab)" }).length,
  ).toBeGreaterThan(0);
});

test("the nav is still French by default", async () => {
  await renderWithSession(<Layout />);

  const nav = screen.getByRole("navigation", { name: "Navigation principale" });
  expect(within(nav).getByRole("link", { name: "Nous rejoindre" })).toBeInTheDocument();
});

/**
 * The footer's scalloped edge is drawn in the colour the page ends on (ADR
 * 0029). The home page ends on its yellow band once the agenda has answered,
 * and leaving the page has to put the cream back, or every page after it
 * shows yellow bumps under a cream body.
 */
test("the footer's edge takes the colour the page ends on, and drops it on leaving", async () => {
  const user = userEvent.setup();
  await renderWithSession(<AppRoutes />, { route: "/" });

  const footer = screen.getByRole("contentinfo");
  const edge = () => footer.querySelector("pattern path")?.getAttribute("style");

  await screen.findByRole("heading", { name: "Découvrir les Canetons" });
  expect(edge()).toContain("var(--color-yellow)");
  expect(footer).not.toHaveClass("mt-16");

  await user.click(within(footer).getByRole("link", { name: "Contact" }));
  await waitFor(() => expect(edge()).toContain("var(--color-ground)"));
  expect(footer).toHaveClass("mt-16");
});
