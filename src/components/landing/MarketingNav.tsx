"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/Icon";
import { LanguageSwitcher, Logo } from "@/components/ui/brand";
import { ButtonLink } from "@/components/ui/primitives";

export function MarketingNav() {
  const { t, user } = useStore();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const links = [
    { href: "#how", label: t("nav.howItWorks") },
    { href: "#features", label: t("nav.features") },
    { href: "#languages", label: t("nav.languages") },
    { href: "/library", label: t("nav.library") },
  ];

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-40 transition-all duration-300",
        scrolled ? "bg-ivory/85 backdrop-blur-md border-b border-sand-200/70" : "bg-transparent",
      )}
    >
      <nav className="mx-auto flex h-18 max-w-7xl items-center justify-between px-5 md:px-8">
        <Logo />
        <ul className="hidden items-center gap-8 text-sm font-medium text-ink-soft lg:flex">
          {links.map((l) => (
            <li key={l.href}>
              <Link href={l.href} className="transition-colors hover:text-forest-900">
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
        <div className="hidden items-center gap-2 md:flex">
          <LanguageSwitcher />
          {user ? (
            <ButtonLink href="/dashboard" size="sm" iconRight="arrowRight">
              {t("nav.openApp")}
            </ButtonLink>
          ) : (
            <>
              <ButtonLink href="/login" variant="ghost" size="sm">
                {t("nav.signIn")}
              </ButtonLink>
              <ButtonLink href="/login?mode=signup" size="sm">
                {t("nav.getStarted")}
              </ButtonLink>
            </>
          )}
        </div>
        <div className="flex items-center gap-2 md:hidden">
          <LanguageSwitcher compact />
          <button
            type="button"
            className="grid h-10 w-10 place-items-center rounded-full border border-sand-300 bg-paper"
            onClick={() => setOpen((o) => !o)}
            aria-label={t("nav.menu")}
            aria-expanded={open}
          >
            <Icon name={open ? "x" : "menu"} />
          </button>
        </div>
      </nav>
      {open && (
        <div className="border-t border-sand-200 bg-ivory px-5 pb-6 pt-2 md:hidden animate-fade-up">
          <ul className="flex flex-col">
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} onClick={() => setOpen(false)} className="block border-b border-sand-200 py-3.5 font-medium text-forest-900">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-5 grid grid-cols-2 gap-2">
            <ButtonLink href="/login" variant="secondary">
              {t("nav.signIn")}
            </ButtonLink>
            <ButtonLink href="/dashboard">{t("nav.openApp")}</ButtonLink>
          </div>
        </div>
      )}
    </header>
  );
}
