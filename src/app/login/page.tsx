"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { useStore } from "@/lib/store";
import { IMG } from "@/lib/data/images";
import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/Icon";
import { LanguageSwitcher, Logo } from "@/components/ui/brand";
import { Button, Photo } from "@/components/ui/primitives";

export default function LoginPage() {
  return (
    <Suspense>
      <Login />
    </Suspense>
  );
}

function Login() {
  const { t, signIn, profile, saveProfile } = useStore();
  const router = useRouter();
  const params = useSearchParams();
  const [mode, setMode] = useState<"login" | "signup">(params.get("mode") === "signup" ? "signup" : "login");
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!contact.trim() || !password || (mode === "signup" && !name.trim())) return setError(t("auth.errorRequired"));
    if (password.length < 6) return setError(t("auth.errorPassword"));
    // Demo auth: no credentials leave the browser and the password is not stored.
    const displayName = mode === "signup" ? name.trim() : contact.includes("@") ? contact.split("@")[0] : profile.farmerName;
    signIn({ name: displayName, contact: contact.trim() });
    if (mode === "signup") saveProfile({ ...profile, farmerName: name.trim(), phone: contact.includes("@") ? profile.phone : contact.trim() });
    router.push(mode === "signup" ? "/profile" : "/dashboard");
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Visual side */}
      <div className="relative hidden overflow-hidden lg:block">
        <Photo src={IMG.farmer} alt="Farmer planting seedlings" className="absolute inset-0 h-full w-full" />
        <div className="absolute inset-0 bg-gradient-to-t from-forest-950/90 via-forest-950/30 to-forest-950/10" />
        <div className="absolute left-10 top-10">
          <Logo light />
        </div>
        <blockquote className="absolute inset-x-10 bottom-12 text-ivory">
          <Icon name="leaf" size={28} className="text-sage-300" />
          <p className="mt-4 max-w-md font-display text-4xl font-light italic leading-tight">{t("auth.quote")}</p>
        </blockquote>
      </div>

      {/* Form side */}
      <div className="flex flex-col px-5 py-6 md:px-12">
        <div className="flex items-center justify-between">
          <div className="lg:invisible">
            <Logo />
          </div>
          <LanguageSwitcher />
        </div>

        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-12">
          <h1 className="font-display text-4xl text-forest-950">{mode === "login" ? t("auth.welcome") : t("auth.create")}</h1>
          <p className="mt-2 text-ink-muted">{t("brand.tagline")}</p>

          <div role="tablist" className="mt-8 grid grid-cols-2 rounded-full bg-sand-100 p-1">
            {(["login", "signup"] as const).map((m) => (
              <button
                key={m}
                type="button"
                role="tab"
                aria-selected={mode === m}
                onClick={() => {
                  setMode(m);
                  setError(null);
                }}
                className={cn("rounded-full py-2 text-sm font-semibold transition-colors", mode === m ? "bg-paper text-forest-950 shadow-soft" : "text-ink-muted")}
              >
                {m === "login" ? t("auth.loginTab") : t("auth.signupTab")}
              </button>
            ))}
          </div>

          <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
            {mode === "signup" && (
              <label className="block animate-fade-up">
                <span className="mb-1.5 block text-sm font-medium text-ink-soft">{t("auth.name")}</span>
                <input className="input" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
              </label>
            )}
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-ink-soft">{t("auth.contact")}</span>
              <input className="input" autoComplete="username" inputMode="email" value={contact} onChange={(e) => setContact(e.target.value)} />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-ink-soft">{t("auth.password")}</span>
              <div className="relative">
                <input
                  className="input pr-12"
                  type={showPw ? "text" : "password"}
                  autoComplete={mode === "login" ? "current-password" : "new-password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowPw((s) => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full px-2 py-1 text-xs font-semibold text-ink-muted hover:text-forest-900"
                >
                  {showPw ? "Hide" : "Show"}
                </button>
              </div>
            </label>
            {error && (
              <p role="alert" className="flex items-center gap-2 text-sm font-medium text-critical">
                <Icon name="alert" size={16} /> {error}
              </p>
            )}
            <Button type="submit" size="lg" className="w-full" iconRight="arrowRight">
              {mode === "login" ? t("auth.submitLogin") : t("auth.submitSignup")}
            </Button>
          </form>

          <div className="my-6 flex items-center gap-3 text-xs text-ink-muted">
            <span className="h-px flex-1 bg-sand-300" /> {t("diag.or")} <span className="h-px flex-1 bg-sand-300" />
          </div>
          <Button
            type="button"
            variant="secondary"
            size="lg"
            className="w-full"
            onClick={() => {
              signIn({ name: profile.farmerName, contact: "guest", guest: true });
              router.push("/dashboard");
            }}
          >
            {t("auth.guest")}
          </Button>

          <p className="mt-8 flex gap-2 rounded-2xl bg-sand-100 px-4 py-3 text-xs text-ink-muted">
            <Icon name="info" size={16} className="shrink-0" /> {t("auth.demoNote")}
          </p>
        </div>
      </div>
    </div>
  );
}
