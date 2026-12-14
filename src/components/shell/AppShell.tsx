"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useStore } from "@/lib/store";
import type { DictKey } from "@/lib/i18n/dictionaries";
import { cn } from "@/lib/utils";
import { Icon, type IconName } from "@/components/ui/Icon";
import { LanguageSwitcher, Logo } from "@/components/ui/brand";

const NAV: Array<{ href: string; label: DictKey; icon: IconName }> = [
  { href: "/dashboard", label: "nav.dashboard", icon: "home" },
  { href: "/diagnose", label: "nav.diagnose", icon: "scan" },
  { href: "/weather", label: "nav.weather", icon: "cloud-sun" },
  { href: "/assistant", label: "nav.assistant", icon: "chat" },
  { href: "/library", label: "nav.library", icon: "book" },
  { href: "/marketplace", label: "nav.marketplace", icon: "bag" },
  { href: "/journal", label: "nav.journal", icon: "journal" },
  { href: "/profile", label: "nav.profile", icon: "user" },
];

const MOBILE: Array<{ href: string; label: DictKey; icon: IconName }> = [
  { href: "/dashboard", label: "nav.dashboard", icon: "home" },
  { href: "/weather", label: "nav.weather", icon: "cloud-sun" },
  { href: "/diagnose", label: "nav.diagnose", icon: "scan" },
  { href: "/assistant", label: "nav.assistant", icon: "chat" },
  { href: "/marketplace", label: "nav.marketplace", icon: "bag" },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const { t, user, profile, signOut, hydrated, cart } = useStore();
  const pathname = usePathname();
  const router = useRouter();
  const [drawer, setDrawer] = useState(false);

  // Close the drawer on navigation.
  // eslint-disable-next-line react-hooks/set-state-in-effect -- sync UI with route change
  useEffect(() => setDrawer(false), [pathname]);

  const isActive = (href: string) => pathname === href || pathname.startsWith(href + "/");
  const displayName = profile.farmerName.trim() || "User";
  const cartCount = cart.reduce((n, l) => n + l.qty, 0);

  const renderNav = (onNavigate?: () => void) => (
    <ul className="space-y-1">
      {NAV.map((item) => {
        const active = isActive(item.href);
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={cn(
                "group flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-[0.93rem] font-medium transition-all",
                active ? "bg-forest-900 text-ivory shadow-soft" : "text-ink-soft hover:bg-sand-100 hover:text-forest-900",
              )}
            >
              <Icon name={item.icon} size={19} className={active ? "text-sage-300" : "text-ink-muted group-hover:text-forest-700"} />
              <span className="flex-1">{t(item.label)}</span>
              {item.href === "/marketplace" && cartCount > 0 && (
                <span className={cn("rounded-full px-2 text-xs font-bold", active ? "bg-sage-300 text-forest-950" : "bg-clay-100 text-clay-600")}>{cartCount}</span>
              )}
            </Link>
          </li>
        );
      })}
    </ul>
  );

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[17rem_1fr]">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen flex-col border-r border-sand-200 bg-paper/70 px-4 py-6 lg:flex">
        <div className="px-2">
          <Logo href="/" />
        </div>
        <nav className="mt-9 flex-1 overflow-y-auto" aria-label="Main">
          {renderNav()}
        </nav>
        <div className="relative mt-6 overflow-hidden rounded-3xl bg-sage-200 p-4">
          <div className="absolute -right-6 -top-6 h-20 w-20 rounded-full bg-sage-300/70" />
          <p className="relative font-display text-lg leading-snug text-forest-950">{t("dash.newScan")}</p>
          <p className="relative mt-1 text-xs text-forest-800">{t("diag.subtitle")}</p>
          <Link href="/diagnose" className="relative mt-3 inline-flex items-center gap-1.5 rounded-full bg-forest-900 px-3.5 py-1.5 text-xs font-semibold text-ivory">
            <Icon name="scan" size={14} /> {t("landing.ctaPrimary")}
          </Link>
        </div>
      </aside>

      <div className="flex min-w-0 flex-col">
        {/* Top bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-sand-200/80 bg-ivory/85 px-4 backdrop-blur-md md:px-8">
          <div className="flex items-center gap-3 lg:hidden">
            <button type="button" className="grid h-10 w-10 place-items-center rounded-full border border-sand-300 bg-paper" onClick={() => setDrawer(true)} aria-label={t("nav.menu")}>
              <Icon name="menu" />
            </button>
            <Logo href="/" className="[&>span]:text-lg" />
          </div>
          <div className="hidden items-center gap-2 text-sm text-ink-muted lg:flex">
            <Icon name="pin" size={16} />
            {profile.village}, {profile.district}
          </div>
          <div className="flex items-center gap-2">
            <LanguageSwitcher compact />
            {user ? (
              <div className="flex items-center gap-2">
                <Link href="/profile" className="hidden items-center gap-2 rounded-full border border-sand-300 bg-paper py-1 pl-1 pr-3 sm:flex">
                  <span className="grid h-7 w-7 place-items-center rounded-full bg-forest-800 text-xs font-bold text-ivory">
                    {displayName.slice(0, 1).toUpperCase()}
                  </span>
                  <span className="max-w-[9rem] truncate text-sm font-semibold text-forest-900">{displayName}</span>
                </Link>
                <button
                  type="button"
                  title={t("nav.signOut")}
                  aria-label={t("nav.signOut")}
                  onClick={() => {
                    signOut();
                    router.push("/");
                  }}
                  className="grid h-9 w-9 place-items-center rounded-full text-ink-muted hover:bg-sand-100 hover:text-forest-900"
                >
                  <Icon name="logout" size={18} />
                </button>
              </div>
            ) : (
              <Link href="/login" className="rounded-full bg-forest-900 px-4 py-2 text-sm font-semibold text-ivory">
                {t("nav.signIn")}
              </Link>
            )}
          </div>
        </header>

        <main className="flex-1 px-4 pb-28 pt-6 md:px-8 md:pt-10 lg:pb-12">
          <div className="mx-auto max-w-6xl">{hydrated ? children : <ShellSkeleton />}</div>
        </main>
      </div>

      {/* Mobile drawer */}
      {drawer && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true">
          <button type="button" aria-label="Close menu" className="absolute inset-0 bg-forest-950/40 backdrop-blur-sm" onClick={() => setDrawer(false)} />
          <div className="absolute inset-y-0 left-0 flex w-[82%] max-w-xs flex-col bg-ivory p-5 shadow-lift animate-fade-up">
            <div className="flex items-center justify-between">
              <Logo href="/" />
              <button type="button" onClick={() => setDrawer(false)} className="grid h-9 w-9 place-items-center rounded-full hover:bg-sand-100" aria-label="Close menu">
                <Icon name="x" />
              </button>
            </div>
            <nav className="mt-8 flex-1 overflow-y-auto" aria-label="Main">
              {renderNav(() => setDrawer(false))}
            </nav>
          </div>
        </div>
      )}

      {/* Mobile bottom nav */}
      <nav className="fixed inset-x-3 bottom-3 z-40 rounded-[1.6rem] border border-sand-200 bg-paper/95 px-2 py-1.5 shadow-lift backdrop-blur lg:hidden" aria-label="Quick">
        <ul className="grid grid-cols-5">
          {MOBILE.map((item) => {
            const active = isActive(item.href);
            const center = item.href === "/diagnose";
            return (
              <li key={item.href} className="flex justify-center">
                <Link
                  href={item.href}
                  aria-label={t(item.label)}
                  className={cn(
                    "flex flex-col items-center gap-0.5 rounded-2xl px-2 py-1.5 text-[10px] font-semibold",
                    center ? "-mt-6 h-14 w-14 justify-center rounded-full bg-forest-900 text-ivory shadow-lift" : active ? "text-forest-900" : "text-ink-muted",
                  )}
                >
                  <Icon name={item.icon} size={center ? 24 : 20} />
                  {!center && <span className="max-w-[4.5rem] truncate">{t(item.label).split(" ")[0]}</span>}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}

function ShellSkeleton() {
  return (
    <div className="animate-pulse space-y-6" aria-busy="true">
      <div className="h-4 w-32 rounded-full bg-sand-200" />
      <div className="h-10 w-2/3 rounded-full bg-sand-200" />
      <div className="grid gap-4 md:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-40 rounded-3xl bg-sand-100" />
        ))}
      </div>
      <div className="h-72 rounded-3xl bg-sand-100" />
    </div>
  );
}
