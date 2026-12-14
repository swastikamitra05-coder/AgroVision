"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useMemo, useState } from "react";
import { useStore } from "@/lib/store";
import { PRODUCTS, productById } from "@/lib/data/products";
import { diseaseBySlug } from "@/lib/data/diseases";
import type { Product } from "@/lib/types";
import { cn, formatINR } from "@/lib/utils";
import { Icon } from "@/components/ui/Icon";
import { Badge, Button, Card, EmptyState, PageHeader, Photo } from "@/components/ui/primitives";

const CATS: Product["category"][] = ["seeds", "crop-protection", "nutrition", "tools", "sensors"];
const FREE_DELIVERY = 1500;

export default function MarketplacePage() {
  return (
    <Suspense>
      <Marketplace />
    </Suspense>
  );
}

function Marketplace() {
  const { t, lang, scans, profile, cart, addToCart, setCartQty, clearCart } = useStore();
  const params = useSearchParams();
  const forSlug = params.get("for");
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<Product["category"] | "all">("all");
  const [sort, setSort] = useState<"featured" | "low" | "high">("featured");
  const [cartOpen, setCartOpen] = useState(false);
  const [ordered, setOrdered] = useState(false);
  const [justAdded, setJustAdded] = useState<string | null>(null);

  // Recommendation signals: explicit disease, recent problem scans and grown crops.
  const focus = forSlug ? diseaseBySlug(forSlug) : undefined;
  const recommended = useMemo(() => {
    const problemScan = scans.find((s) => s.result.primary.slug !== "healthy");
    const disease = focus ?? (problemScan ? diseaseBySlug(problemScan.result.primary.slug) : undefined);
    const tags = new Set<string>([...(disease?.productTags ?? []), ...profile.fields.map((f) => f.crop)]);
    return PRODUCTS.map((p) => ({ p, score: p.tags.filter((tg) => tags.has(tg)).length + (disease && p.tags.some((tg) => disease.productTags.includes(tg)) ? 2 : 0) }))
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 4)
      .map((x) => ({ product: x.p, reason: disease ? disease.name[lang] : undefined }));
  }, [focus, scans, profile.fields, lang]);

  const list = useMemo(() => {
    const query = q.trim().toLowerCase();
    const filtered = PRODUCTS.filter((p) => (cat === "all" || p.category === cat) && (!query || `${p.name} ${p.description} ${p.seller}`.toLowerCase().includes(query)));
    if (sort === "low") return [...filtered].sort((a, b) => a.price - b.price);
    if (sort === "high") return [...filtered].sort((a, b) => b.price - a.price);
    return filtered;
  }, [q, cat, sort]);

  const lines = cart.map((l) => ({ ...l, product: productById(l.productId)! })).filter((l) => l.product);
  const subtotal = lines.reduce((a, l) => a + l.product.price * l.qty, 0);
  const delivery = subtotal === 0 || subtotal >= FREE_DELIVERY ? 0 : 80;
  const count = lines.reduce((a, l) => a + l.qty, 0);

  const add = (id: string) => {
    addToCart(id);
    setJustAdded(id);
    setTimeout(() => setJustAdded((cur) => (cur === id ? null : cur)), 1400);
  };

  return (
    <div>
      <PageHeader
        eyebrow={t("mk.eyebrow")}
        title={t("mk.title")}
        subtitle={t("mk.subtitle")}
        actions={
          <Button type="button" variant="secondary" icon="bag" onClick={() => setCartOpen(true)}>
            {t("mk.cart")}
            {count > 0 && <span className="ml-1 rounded-full bg-forest-900 px-2 text-xs text-ivory">{count}</span>}
          </Button>
        }
      />

      <div className="mb-8 flex items-start gap-3 rounded-3xl border border-clay-400/30 bg-clay-100/50 px-4 py-3 text-sm text-clay-600">
        <Icon name="info" size={18} className="mt-0.5 shrink-0" />
        {t("mk.orderBody")}
      </div>

      {/* Recommended */}
      {recommended.length > 0 && (
        <section className="mb-10 rounded-[2rem] bg-sage-200/60 p-5 md:p-7">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="flex items-center gap-2 font-display text-2xl text-forest-950">
                <Icon name="sparkle" className="text-olive-700" /> {t("mk.recommended")}
              </h2>
              <p className="text-sm text-forest-800">
                {t("mk.recommendedBody")}
                {recommended[0]?.reason && (
                  <>
                    {" "}
                    · <strong>{recommended[0].reason}</strong>
                  </>
                )}
              </p>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {recommended.map(({ product }) => (
              <ProductCard key={product.id} product={product} onAdd={add} added={justAdded === product.id} compact />
            ))}
          </div>
        </section>
      )}

      {/* Filters */}
      <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-center">
        <label className="relative flex-1">
          <Icon name="search" size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-muted" />
          <input className="input !rounded-full !pl-11" placeholder={t("mk.searchPh")} value={q} onChange={(e) => setQ(e.target.value)} aria-label={t("common.search")} />
        </label>
        <select className="input !w-auto !rounded-full" value={sort} onChange={(e) => setSort(e.target.value as typeof sort)} aria-label={t("mk.sort")}>
          <option value="featured">{t("mk.sort.featured")}</option>
          <option value="low">{t("mk.sort.low")}</option>
          <option value="high">{t("mk.sort.high")}</option>
        </select>
      </div>
      <div className="mb-6 flex gap-2 overflow-x-auto pb-1 scrollbar-none">
        {(["all", ...CATS] as const).map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCat(c)}
            aria-pressed={cat === c}
            className={cn(
              "shrink-0 rounded-full border px-4 py-1.5 text-sm font-medium transition-colors",
              cat === c ? "border-forest-900 bg-forest-900 text-ivory" : "border-sand-300 bg-paper text-ink-soft hover:border-sage-400",
            )}
          >
            {c === "all" ? t("common.all") : t(`mk.cat.${c}`)}
          </button>
        ))}
      </div>

      {list.length === 0 ? (
        <EmptyState icon="bag">{t("mk.empty")}</EmptyState>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {list.map((p) => (
            <ProductCard key={p.id} product={p} onAdd={add} added={justAdded === p.id} />
          ))}
        </div>
      )}

      {/* Cart drawer */}
      {cartOpen && (
        <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label={t("mk.cart")}>
          <button type="button" aria-label="Close cart" className="absolute inset-0 bg-forest-950/40 backdrop-blur-sm" onClick={() => setCartOpen(false)} />
          <div className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-ivory shadow-lift animate-fade-up">
            <div className="flex items-center justify-between border-b border-sand-200 px-6 py-5">
              <h2 className="font-display text-2xl text-forest-950">{t("mk.cart")}</h2>
              <button type="button" onClick={() => setCartOpen(false)} className="grid h-9 w-9 place-items-center rounded-full hover:bg-sand-100" aria-label="Close">
                <Icon name="x" />
              </button>
            </div>
            {ordered ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
                <span className="grid h-16 w-16 place-items-center rounded-full bg-sage-100 text-good">
                  <Icon name="check" size={30} />
                </span>
                <h3 className="font-display text-2xl text-forest-950">{t("mk.orderPlaced")}</h3>
                <p className="text-sm text-ink-soft">{t("mk.orderBody")}</p>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => {
                    setOrdered(false);
                    setCartOpen(false);
                  }}
                >
                  {t("common.back")}
                </Button>
              </div>
            ) : lines.length === 0 ? (
              <div className="flex-1 p-6">
                <EmptyState icon="bag">{t("mk.emptyCart")}</EmptyState>
              </div>
            ) : (
              <>
                <ul className="flex-1 divide-y divide-sand-200 overflow-y-auto px-6">
                  {lines.map((l) => (
                    <li key={l.productId} className="flex gap-3 py-4">
                      <Photo src={l.product.image} alt="" className="h-16 w-16 shrink-0 rounded-xl" />
                      <div className="min-w-0 flex-1">
                        <p className="line-clamp-2 text-sm font-semibold text-forest-950">{l.product.name}</p>
                        <p className="text-xs text-ink-muted">{l.product.unit}</p>
                        <div className="mt-2 flex items-center justify-between">
                          <div className="inline-flex items-center rounded-full border border-sand-300 bg-paper">
                            <button type="button" className="grid h-8 w-8 place-items-center" onClick={() => setCartQty(l.productId, l.qty - 1)} aria-label="Decrease">
                              <Icon name="minus" size={14} />
                            </button>
                            <span className="w-6 text-center text-sm font-semibold">{l.qty}</span>
                            <button type="button" className="grid h-8 w-8 place-items-center" onClick={() => setCartQty(l.productId, l.qty + 1)} aria-label="Increase">
                              <Icon name="plus" size={14} />
                            </button>
                          </div>
                          <span className="font-semibold text-forest-950">{formatINR(l.product.price * l.qty)}</span>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
                <div className="space-y-2 border-t border-sand-200 bg-paper px-6 py-5 text-sm">
                  <Row label={t("mk.subtotal")} value={formatINR(subtotal)} />
                  <Row label={t("mk.delivery")} value={delivery ? formatINR(delivery) : t("mk.free")} />
                  {delivery > 0 && <p className="text-xs text-ink-muted">Free delivery above {formatINR(FREE_DELIVERY)}</p>}
                  <div className="flex justify-between border-t border-sand-200 pt-3 text-base font-semibold text-forest-950">
                    <span>{t("mk.total")}</span>
                    <span>{formatINR(subtotal + delivery)}</span>
                  </div>
                  <Button
                    type="button"
                    size="lg"
                    className="mt-3 w-full"
                    iconRight="arrowRight"
                    onClick={() => {
                      clearCart();
                      setOrdered(true);
                    }}
                  >
                    {t("mk.checkout")}
                  </Button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between text-ink-soft">
      <span>{label}</span>
      <span className="font-medium text-forest-950">{value}</span>
    </div>
  );
}

function ProductCard({ product: p, onAdd, added, compact }: { product: Product; onAdd: (id: string) => void; added: boolean; compact?: boolean }) {
  const { t } = useStore();
  return (
    <Card className="group flex flex-col overflow-hidden p-1.5">
      <div className={cn("relative overflow-hidden rounded-[1.1rem]", compact ? "aspect-[16/10]" : "aspect-square")}>
        <Photo src={p.image} alt="" className="h-full w-full transition-transform duration-700 group-hover:scale-105" />
        <div className="absolute left-2.5 top-2.5 flex gap-1.5">
          <Badge className="bg-paper/90">{t(`mk.cat.${p.category}`)}</Badge>
          {p.organic && (
            <Badge tone="sage" className="bg-sage-100/95">
              <Icon name="leaf" size={11} /> {t("mk.organic")}
            </Badge>
          )}
        </div>
      </div>
      <div className="flex flex-1 flex-col p-3.5">
        <h3 className="line-clamp-2 font-semibold leading-snug text-forest-950">{p.name}</h3>
        {!compact && <p className="mt-1 line-clamp-2 text-xs text-ink-muted">{p.description}</p>}
        <p className="mt-2 flex items-center gap-1 text-xs text-ink-muted">
          <Icon name="star" size={12} className="fill-olive-500 text-olive-500" /> {p.rating.toFixed(1)} · {t("mk.by")} {p.seller}
        </p>
        <div className="mt-auto flex items-center justify-between gap-2 pt-4">
          <div>
            <div className="font-display text-xl text-forest-950">{formatINR(p.price)}</div>
            <div className="text-[11px] text-ink-muted">{p.unit}</div>
          </div>
          <Button type="button" size="sm" variant={added ? "secondary" : "primary"} icon={added ? "check" : "plus"} onClick={() => onAdd(p.id)}>
            {added ? t("mk.added") : t("mk.addToCart")}
          </Button>
        </div>
      </div>
    </Card>
  );
}
