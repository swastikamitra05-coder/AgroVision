"use client";

import { useId, useLayoutEffect, useMemo, useRef, useState } from "react";

export interface Point {
  label: string;
  value: number | null;
  detail?: string;
}

/**
 * Single-series line/area chart with a crosshair + tooltip.
 * Gaps (null) break the line instead of inventing values.
 */
export function LineChart({
  points,
  min = 0,
  max = 100,
  height = 200,
  unit = "",
  ariaLabel,
  ticks = [0, 50, 100],
  labelEvery = 1,
}: {
  points: Point[];
  min?: number;
  max?: number;
  height?: number;
  unit?: string;
  ariaLabel: string;
  ticks?: number[];
  labelEvery?: number;
}) {
  const gradId = useId();
  const [hover, setHover] = useState<number | null>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [W, setW] = useState(640);

  // Render at the container's real pixel width so text never shrinks.
  useLayoutEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    setW(Math.max(240, Math.round(el.clientWidth)));
    const ro = new ResizeObserver(([entry]) => setW(Math.max(240, Math.round(entry.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const H = height;
  const pad = { l: 34, r: 12, t: 14, b: 28 };
  const iw = W - pad.l - pad.r;
  const ih = H - pad.t - pad.b;
  // Keep roughly 56px between x-axis labels whatever the width.
  const every = Math.max(labelEvery, Math.ceil((points.length * 56) / iw));
  const x = (i: number) => pad.l + (points.length === 1 ? iw / 2 : (i / (points.length - 1)) * iw);
  const y = (v: number) => pad.t + ih - ((v - min) / (max - min)) * ih;

  const segments = useMemo(() => {
    const segs: Array<Array<[number, number]>> = [];
    let cur: Array<[number, number]> = [];
    points.forEach((p, i) => {
      if (p.value == null) {
        if (cur.length) segs.push(cur);
        cur = [];
      } else cur.push([x(i), y(p.value)]);
    });
    if (cur.length) segs.push(cur);
    return segs;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [points, min, max, H, W]);

  const line = (seg: Array<[number, number]>) => seg.map(([a, b], i) => `${i ? "L" : "M"}${a.toFixed(1)},${b.toFixed(1)}`).join(" ");
  const area = (seg: Array<[number, number]>) =>
    `${line(seg)} L${seg[seg.length - 1][0].toFixed(1)},${pad.t + ih} L${seg[0][0].toFixed(1)},${pad.t + ih} Z`;

  const onMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * W;
    let best = 0;
    let bestD = Infinity;
    points.forEach((_, i) => {
      const d = Math.abs(x(i) - px);
      if (d < bestD) {
        bestD = d;
        best = i;
      }
    });
    setHover(best);
  };

  const hp = hover != null ? points[hover] : null;

  return (
    <div className="relative" ref={wrapRef}>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="block h-auto w-full touch-none select-none"
        role="img"
        aria-label={ariaLabel}
        onPointerMove={onMove}
        onPointerLeave={() => setHover(null)}
      >
        <defs>
          <linearGradient id={gradId} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="var(--color-forest-600)" stopOpacity="0.22" />
            <stop offset="100%" stopColor="var(--color-forest-600)" stopOpacity="0" />
          </linearGradient>
        </defs>
        {ticks.map((tk) => (
          <g key={tk}>
            <line x1={pad.l} x2={W - pad.r} y1={y(tk)} y2={y(tk)} stroke="var(--color-sand-200)" strokeDasharray={tk === min ? undefined : "3 5"} />
            <text x={pad.l - 8} y={y(tk) + 4} textAnchor="end" fontSize="11" fill="var(--color-ink-muted)">
              {tk}
            </text>
          </g>
        ))}
        {points.map((p, i) =>
          i % every === 0 ? (
            <text key={i} x={x(i)} y={H - 8} textAnchor="middle" fontSize="11" fill="var(--color-ink-muted)">
              {p.label}
            </text>
          ) : null,
        )}
        {segments.map((seg, i) => (
          <g key={i}>
            {seg.length > 1 && <path d={area(seg)} fill={`url(#${gradId})`} />}
            {seg.length > 1 && <path d={line(seg)} fill="none" stroke="var(--color-forest-700)" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />}
          </g>
        ))}
        {points.map((p, i) =>
          p.value == null ? null : (
            <circle
              key={i}
              cx={x(i)}
              cy={y(p.value)}
              r={hover === i ? 5.5 : 4}
              fill="var(--color-forest-700)"
              stroke="var(--color-paper)"
              strokeWidth="2"
            />
          ),
        )}
        {hover != null && (
          <line x1={x(hover)} x2={x(hover)} y1={pad.t} y2={pad.t + ih} stroke="var(--color-forest-600)" strokeOpacity="0.35" strokeDasharray="2 3" />
        )}
      </svg>
      {hp && hover != null && (
        <div
          className="pointer-events-none absolute top-0 z-10 -translate-x-1/2 rounded-xl border border-sand-200 bg-paper px-3 py-2 text-xs shadow-lift"
          style={{ left: `${(x(hover) / W) * 100}%` }}
        >
          <div className="font-semibold text-forest-950">{hp.label}</div>
          <div className="text-ink-soft">{hp.value == null ? "No data" : `${hp.value}${unit}`}</div>
          {hp.detail && <div className="text-ink-muted">{hp.detail}</div>}
        </div>
      )}
    </div>
  );
}
