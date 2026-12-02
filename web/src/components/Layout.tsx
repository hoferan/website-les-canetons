import {
  Calendar,
  Drama,
  Drum,
  Globe,
  Images,
  Inbox,
  type LucideIcon,
  ShieldCheck,
  Tags,
  Users,
} from "lucide-react";
import { Suspense, useEffect, useRef, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";

import { Logo } from "./Logo";
import { DesktopNav } from "./DesktopNav";
import { type NavEntry } from "./NavEntry";
import { type MemberEntry, PhoneNav } from "./PhoneNav";

import { useInboxSummary } from "../api/generated/endpoints";
import { FooterEdgeContext } from "../carnival/footerEdge";
import { type TranslationKey, t } from "../i18n";
import { Link } from "../i18n/routing";
import { Hreflang } from "../i18n/Hreflang";
import { LanguageSwitch } from "../i18n/LanguageSwitch";
import { type AccountTool } from "../session/AccountMenu";
import { useSession } from "../session/SessionProvider";
import { EnvRibbon } from "./EnvRibbon";
import { Footer } from "./Footer";
import { RouteFocus } from "./RouteFocus";
import { ScrollToTop } from "./ScrollToTop";
import { NETWORK_MARKS, networksOf } from "./social";
import { buttonVariants, loadToasts, ToastOutlet } from "@ds";
import { lazyNamed } from "@/lib/lazy";
import { cn } from "@/lib/utils";
import { INBOX_PERMISSIONS } from "@/lib/inboxPermissions";
import { WEBSITE_PERMISSIONS } from "@/lib/websitePermissions";

import { EditModeAnnouncer, EditModeBar, EditModeStart } from "../content/EditMode";
import { PUBLIC_NAV } from "../content/publicPages";
import { useSite } from "../content/blocks/SiteBlock";

/** Only a member sees the avatar's menu, so a visitor never downloads it (#476). */
const AccountDropdown = lazyNamed(() => import("../session/AccountMenu"), "AccountDropdown");

/**
 * The committee's screens, each gated by the permission that gates the API
 * route behind it. Under the avatar on desktop, in "Mon espace" on a phone.
 *
 * A member without the permission never sees the entry: a link that leads to
 * "Accès refusé" teaches people that parts of the site are broken for them.
 * Gated on a permission, never a role name (ADR 0014). A list means any one
 * of them, or all of them with `every`.
 */
const TOOLS: Array<{
  to: string;
  labelKey: TranslationKey;
  permission: string | readonly string[];
  every?: boolean;
  icon: LucideIcon;
}> = [
  // First, beside Événements: the tags label the planning.
  { to: "/event-tags", labelKey: "nav.eventTags", permission: "events.manage", icon: Tags },
  { to: "/members", labelKey: "nav.members", permission: "members.manage", icon: Users },
  { to: "/inbox", labelKey: "nav.inbox", permission: INBOX_PERMISSIONS, icon: Inbox },
  { to: "/media", labelKey: "nav.media", permission: "images.manage", icon: Images },
  { to: "/registers", labelKey: "nav.registers", permission: "members.manage", icon: Drum },
  { to: "/teams", labelKey: "nav.teams", permission: "members.manage", icon: Drama },
  { to: "/roles", labelKey: "nav.roles", permission: "roles.manage", icon: ShieldCheck },
  {
    to: "/website",
    labelKey: "nav.website",
    permission: WEBSITE_PERMISSIONS,
    every: true,
    icon: Globe,
  },
];

export function Layout() {
  const { config, user, can } = useSession();
  const site = useSite();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  // The colour the page ends on, for the footer's scalloped edge. Null is the
  // cream; see carnival/footerEdge.ts.
  const [footerEdge, setFooterEdge] = useState<string | null>(null);
  // Every link in the phone layer closes it on click, but a route change can
  // also come from Back or from a redirect, and the layer covers the whole
  // screen, so it must never outlive the page it was opened on.
  useEffect(() => setOpen(false), [pathname]);
  // Only members raise toasts. Fetched once one is logged in, so the first
  // toast does not wait for sonner; a visitor never downloads it (#476).
  const loggedIn = user !== null;
  useEffect(() => {
    if (loggedIn) void loadToasts();
  }, [loggedIn]);
  const active = pathname;

  const canAny = (permission: string | readonly string[]) =>
    (typeof permission === "string" ? [permission] : permission).some((one) => can(one));
  const mayReadInbox = canAny(INBOX_PERMISSIONS);
  // Disabled for anyone who may not read the inbox, so the permission check
  // happens once here instead of at every read of `.data`.
  const inboxSummary = useInboxSummary({ query: { enabled: user !== null && mayReadInbox } });
  const inboxTotal =
    inboxSummary.data && inboxSummary.data.status === 200 ? inboxSummary.data.data.total : 0;

  // Built in one place so the desktop bar and the phone list cannot disagree
  // about what exists. A network the band has no address for is left out.
  const networks = networksOf(site.networks);
  // The first Flickr entry is the gallery and keeps its word beside the mark
  // (#224); every other network is its mark alone, named for screen readers.
  const galleryAt = networks.findIndex((network) => network.icon === "flickr");
  const publicEntries: NavEntry[] = [
    ...PUBLIC_NAV.map((item) => ({ key: item.to, to: item.to, label: t(item.labelKey) })),
  ];
  // The gallery leads, as it always has, so the bar folds the same entries
  // first whatever order the band keeps its networks in.
  const ordered =
    galleryAt < 0
      ? networks
      : [networks[galleryAt]!, ...networks.filter((_, i) => i !== galleryAt)];
  ordered.forEach(({ label, href, icon }, index) => {
    const mark = NETWORK_MARKS[icon];
    publicEntries.push(
      index === 0 && galleryAt >= 0
        ? {
            key: "gallery",
            href,
            label: t("nav.gallery"),
            ariaLabel: t("nav.newTab", { name: t("nav.galleryName") }),
            icon: mark,
          }
        : {
            key: `network-${index}`,
            href,
            label,
            ariaLabel: t("nav.newTab", { name: label }),
            icon: mark,
            iconOnly: true,
          },
    );
  });
  // The planning comes first when logged in: everybody in the band reads it
  // every week, so it is the last thing to fold. Shown on `events.view`, the
  // permission its route asks for; the account link answers to
  // `account.manage` the same way.
  const mayReadPlanning = can("events.view");
  const mayManageAccount = can("account.manage");
  const memberEntries: NavEntry[] = mayReadPlanning
    ? [{ key: "/events", to: "/events", label: t("nav.events") }]
    : [];
  const tools = TOOLS.filter((item) =>
    item.every
      ? (typeof item.permission === "string" ? [item.permission] : item.permission).every((one) =>
          can(one),
        )
      : canAny(item.permission),
  );
  const countFor = (to: string) => (to === "/inbox" ? inboxTotal : 0);
  const accountTools: AccountTool[] = tools.map((item) => ({
    to: item.to,
    label: t(item.labelKey),
    icon: item.icon,
    count: countFor(item.to),
  }));
  // The phone layer's "mine" card: Événements, then the committee's screens,
  // each with its icon and the inbox with its count.
  const mineEntries: MemberEntry[] = [
    ...(mayReadPlanning
      ? [{ key: "/events", to: "/events", label: t("nav.events"), icon: Calendar }]
      : []),
    ...tools.map((item) => ({
      key: item.to,
      to: item.to,
      label: t(item.labelKey),
      icon: item.icon,
      badge:
        countFor(item.to) > 0 ? (
          <span
            aria-label={t("nav.pending", { n: countFor(item.to) })}
            className="ml-auto inline-flex min-w-5 items-center justify-center rounded-full bg-pink px-1.5 py-0.5 text-xs font-semibold text-ink"
          >
            {countFor(item.to)}
          </span>
        ) : undefined,
    })),
  ];

  // Refreshes the badge on navigation, never on a timer. Layout wraps every
  // route and never remounts, so the query's refetch-on-mount fires only
  // once. `isFirstRender` skips the run that would double that first fetch.
  const isFirstRender = useRef(true);
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    if (user !== null && mayReadInbox) {
      void inboxSummary.refetch();
    }
    // inboxSummary and mayReadInbox are omitted: both are fresh every render,
    // and listing them would refire this on every settle of the query.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  return (
    <>
      {/* Mounted here rather than per route, so they survive navigation. */}
      <ScrollToTop />
      <RouteFocus />

      {/* The skip link, first in the tab order (#15). Hidden until focused.
          Following it focuses <main>, which is why that carries tabIndex -1.
          It shows over the black header, so its ring is the stage's white:
          violet there is 2.5:1 (#391). */}
      <a
        href="#main"
        data-surface="stage"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-sm focus:bg-panel focus:px-4 focus:py-3 focus:text-ink focus-ring"
      >
        {t("nav.skipToContent")}
      </a>

      <EnvRibbon env={config.env} />

      <header data-surface="stage" className="bg-stage text-white">
        <div className="mx-auto flex max-w-shell items-center justify-between gap-3 px-4 py-3 md:pb-0">
          <Logo />
          {/* Desktop only. The phone's copy sits in the Menu bar below; see
              LanguageSwitch for why the two differ. */}
          <div className="hidden md:flex md:items-center md:gap-4">
            <EditModeStart />
            <LanguageSwitch />
          </div>
        </div>
      </header>

      {/* Named, because the band page carries a second nav (the register
          index) and the front page repeats four of these links as
          destination cards. Unnamed navs are indistinguishable to a
          screen-reader user moving by landmark.

          A sibling of the header so it can stick: a sticky element only
          sticks within its parent. On a phone the Menu bar stays at the top;
          the desktop bar scrolls away.

          On the stage, like the header (ADR 0029). The desktop entries keep
          a row of their own: beside the full lockup and the language switch
          only three fit before "Plus" at 1280px, and nav.spec.ts pins that
          nothing folds there. */}
      <nav
        aria-label={t("nav.primary")}
        data-surface="stage"
        className="sticky top-0 z-30 bg-stage text-white md:static"
      >
        <PhoneNav
          open={open}
          onOpenChange={setOpen}
          member={user}
          mine={user ? mineEntries : []}
          band={publicEntries}
          active={active}
          showAccount={mayManageAccount}
        />

        <DesktopNav
          entries={user ? [...memberEntries, ...publicEntries] : publicEntries}
          active={active}
          trailing={
            user ? (
              // A box the trigger's size while its chunk loads, so the bar
              // does not refit its entries when the avatar arrives.
              <Suspense fallback={<span className="block size-touch" />}>
                <AccountDropdown
                  member={user}
                  active={active}
                  tools={accountTools}
                  showAccount={mayManageAccount}
                />
              </Suspense>
            ) : (
              // The yellow button; the stage gives it a pink shadow.
              <Link
                to="/login"
                aria-current={active === "/login" ? "page" : undefined}
                className={cn(buttonVariants({ variant: "accent", size: "sm" }), "border-2")}
              >
                {t("nav.login")}
              </Link>
            )
          }
        />
      </nav>

      {/* Renders nothing; keeps the head's alternates in step with the page. */}
      {/* A sibling of the nav, like it, so it can stick below the Menu bar. */}
      <EditModeBar />
      <EditModeAnnouncer />

      <Hreflang />

      {/* tabIndex -1 so the skip link can move focus here; it is never a tab stop.

          min-h-dvh keeps the footer below the first screen, so it is not
          pushed down when a page's data arrives (a layout shift, #236). The
          cost is a footer one scroll away on a page shorter than the screen. */}
      <main id="main" tabIndex={-1} className="min-h-dvh outline-none">
        <FooterEdgeContext.Provider value={setFooterEdge}>
          {/* For the pages routes.tsx loads on demand. Only a fresh load of
              such a URL shows it, an empty main under the chrome; a
              navigation keeps the previous page up until the chunk is in. */}
          <Suspense fallback={null}>
            <Outlet />
          </Suspense>
        </FooterEdgeContext.Provider>
      </main>

      <Footer above={footerEdge} />

      {/* Mounted once here, so a toast raised by a mutation survives the
          redirect that follows it. */}
      <ToastOutlet />
    </>
  );
}
