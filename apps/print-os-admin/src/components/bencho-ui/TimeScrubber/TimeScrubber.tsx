import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

const stillness = () =>
  typeof window !== 'undefined' &&
  !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

const W = 300;
/* px per minute along the ruler */
const PX = 2;
const HALF = (W - 36) / 2;
const DAY = 1440;

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const wrap = (m: number) => ((m % DAY) + DAY) % DAY;

function Digit({ d }: { d: string }) {
  const prev = useRef(d);
  const flip = useRef<boolean | null>(null);
  if (prev.current !== d) {
    prev.current = d;
    flip.current = !flip.current;
  }
  return (
    <span className="tms-col -my-[0.25em] inline-block h-[1.5em] overflow-hidden">
      <span
        className="tms-strip flex flex-col transition-transform duration-[220ms] ease-[cubic-bezier(0.24,1.34,0.38,1)]"
        data-flip={flip.current === null ? undefined : flip.current ? 'a' : 'b'}
        style={{ transform: `translateY(${-Number(d) * 1.5}em)` }}
      >
        {'0123456789'.split('').map((n) => (
          <span key={n} className="h-[1.5em] leading-[1.5em]">
            {n}
          </span>
        ))}
      </span>
    </span>
  );
}

function label(m: number, h24: boolean) {
  const t = wrap(Math.round(m));
  const h = Math.floor(t / 60);
  const mm = String(t % 60).padStart(2, '0');
  if (h24) return { time: `${String(h).padStart(2, '0')}:${mm}`, mer: '' };
  return { time: `${h % 12 || 12}:${mm}`, mer: h < 12 ? 'AM' : 'PM' };
}

export function TimeScrubber({
  /* what it settles on, minutes */
  step = '15',
  /* how far a fling carries, 0..100 */
  momentum = 50,
  format = '12h',
  corner = 20,
  start = 570,
  onChange,
}: {
  step?: string;
  momentum?: number;
  format?: string;
  corner?: number;
  start?: number;
  onChange?: (minutes: number) => void;
} = {}) {
  const still = stillness();
  const [pos, setPos] = useState(start);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  const didMountRef = useRef(false);

  useEffect(() => {
    if (!didMountRef.current) {
      didMountRef.current = true;
      return;
    }
    onChangeRef.current?.(wrap(Math.round(pos)));
  }, [pos]);
  const p = useRef({ x: start, v: 0, to: start });
  const raf = useRef(0);
  const knobs = useRef({ step: Number(step) || 15, momentum });
  knobs.current = { step: Number(step) || 15, momentum };
  const ruler = useRef<HTMLDivElement>(null);
  const lastStep = useRef(Math.floor(start / (Number(step) || 15)));

  /* a tick under the thumb for every step crossed, a firmer one
     on the hour */
  const hear = (x: number) => {
    const s = knobs.current.step;
    const k = Math.floor(x / s);
    if (k === lastStep.current) return;
    lastStep.current = k;
  };

  const set = (x: number) => {
    p.current.x = x;
    hear(x);
    setPos(x);
  };

  const run = () => {
    if (raf.current) return;
    let prev = 0;
    const tick = (t: number) => {
      const dt = prev ? clamp((t - prev) / 16.67, 0, 2.5) : 1;
      prev = t;
      const c = p.current;
      /* near-critical: glides in and lands with a hint of give,
         no swing back and no slow creep at the end */
      c.v += ((c.to - c.x) * 0.022 - c.v * 0.26) * dt;
      const x = c.x + c.v * dt;
      if (Math.abs(c.to - x) < 0.01 && Math.abs(c.v) < 0.01) {
        c.v = 0;
        set(c.to);
        raf.current = 0;
        return;
      }
      set(x);
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  };
  useEffect(
    () => () => {
      cancelAnimationFrame(raf.current);
      raf.current = 0;
    },
    [],
  );

  /* go to a time, by the spring */
  const goTo = (to: number, v = p.current.v) => {
    p.current.to = to;
    p.current.v = v;
    if (still) {
      p.current.v = 0;
      set(to);
      return;
    }
    run();
  };

  /* ── the drag ──────────────────────────────────────────── */
  const drag = useRef<null | { x: number; t: number; v: number; k: number }>(null);

  const onDown = (e: React.PointerEvent<HTMLDivElement>) => {
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* a scripted pointer */
    }
    cancelAnimationFrame(raf.current);
    raf.current = 0;
    const k = e.currentTarget.getBoundingClientRect().width / e.currentTarget.offsetWidth || 1;
    drag.current = { x: e.clientX, t: performance.now(), v: 0, k };
    p.current.v = 0;
  };

  const onMove = (e: React.PointerEvent) => {
    const g = drag.current;
    if (!g) return;
    const now = performance.now();
    /* left is later: the ruler moves under a fixed mark */
    const dm = -(e.clientX - g.x) / g.k / PX;
    const dt = Math.max(1, now - g.t) / 16.67;
    g.v = g.v * 0.5 + (dm / dt) * 0.5;
    g.x = e.clientX;
    g.t = now;
    set(p.current.x + dm);
  };

  const onUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const g = drag.current;
    drag.current = null;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      /* never captured */
    }
    if (!g) return;
    /* a hand that stopped before letting go threw nothing */
    /* capped, so a flick spins it hours, never days */
    const v = performance.now() - g.t > 80 ? 0 : clamp(g.v, -14, 14);
    const s = knobs.current.step;
    const carry = 6 + (clamp(knobs.current.momentum, 0, 100) / 100) * 30;
    const land = Math.round((p.current.x + v * carry) / s) * s;
    /* the landing already includes the throw, so the spring starts
       with only part of the hand's speed — the whole of it on top
       would carry it well past the step and swing back */
    goTo(land, v * 0.6);
  };

  /* a trackpad's sideways swipe moves it too — only sideways, so
     scrolling the page past the block is never caught */
  useEffect(() => {
    const el = ruler.current;
    if (!el) return;
    let idle = 0;
    const wheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      cancelAnimationFrame(raf.current);
      raf.current = 0;
      set(p.current.x + e.deltaX / PX);
      clearTimeout(idle);
      idle = window.setTimeout(() => {
        const s = knobs.current.step;
        goTo(Math.round(p.current.x / s) * s, 0);
      }, 120);
    };
    el.addEventListener('wheel', wheel, { passive: false });
    return () => {
      el.removeEventListener('wheel', wheel);
      clearTimeout(idle);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ── the ticks in the window ───────────────────────────── */
  const ticks: { m: number; x: number; f: number; kind: 'hour' | 'quarter' | 'five' }[] = [];
  const span = HALF / PX + 10;
  for (let m = Math.ceil((pos - span) / 5) * 5; m <= pos + span; m += 5) {
    const x = (m - pos) * PX;
    const f = clamp(1 - Math.pow(Math.abs(x) / HALF, 2), 0, 1);
    const w = wrap(m);
    ticks.push({ m, x, f, kind: w % 60 === 0 ? 'hour' : w % 15 === 0 ? 'quarter' : 'five' });
  }

  const h24 = format === '24h';
  const { time, mer } = label(pos, h24);
  const s = Number(step) || 15;

  return (
    <div
      className="w-[300px] select-none border border-border/60 bg-card px-5 pt-5 pb-4 text-card-foreground shadow-lg"
      style={{ borderRadius: `${Math.max(0, corner)}px` }}
    >
      <style>{`
        .tms-col {
          display: inline-block;
          height: 1.5em;
          margin: -0.25em 0;
          overflow: hidden;
          mask-image: linear-gradient(transparent, #000 30%, #000 70%, transparent);
        }
        .tms-strip {
          display: flex;
          flex-direction: column;
          transition: transform 220ms cubic-bezier(0.24, 1.34, 0.38, 1);
        }
        .tms-strip > span {
          height: 1.5em;
          line-height: 1.5em;
        }
        .tms-strip[data-flip='a'] {
          animation: tms-blur-a 260ms ease-out;
        }
        .tms-strip[data-flip='b'] {
          animation: tms-blur-b 260ms ease-out;
        }
        .tms-ruler {
          mask-image: linear-gradient(90deg, transparent, #000 22%, #000 78%, transparent);
        }
        @keyframes tms-blur-a {
          from { filter: blur(2px); }
          to { filter: blur(0); }
        }
        @keyframes tms-blur-b {
          from { filter: blur(2px); }
          to { filter: blur(0); }
        }
      `}</style>
      <div
        className="flex items-baseline justify-center gap-2"
        aria-live="polite"
        aria-label={`${time} ${mer}`}
      >
        <span className="inline-flex text-[30px] leading-none font-medium tracking-[-0.03em] tabular-nums">
          {time.split('').map((c, i) =>
            c === ':' ? (
              <span key={`c${i}`} className="px-[0.02em]">
                :
              </span>
            ) : (
              <Digit key={time.length - i} d={c} />
            ),
          )}
        </span>
        {mer && (
          <span className="text-sm font-medium tracking-[-0.01em] text-muted-foreground">
            {mer}
          </span>
        )}
      </div>
      <div
        ref={ruler}
        className="tms-ruler relative mt-4 h-[58px] cursor-grab touch-pan-y outline-none active:cursor-grabbing focus-visible:rounded-[10px] focus-visible:ring-2 focus-visible:ring-ring"
        role="slider"
        tabIndex={0}
        aria-label="Time"
        aria-valuetext={`${time} ${mer}`}
        aria-valuenow={wrap(Math.round(pos))}
        aria-valuemin={0}
        aria-valuemax={DAY - 1}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onKeyDown={(e) => {
          const d = e.key === 'ArrowRight' ? s : e.key === 'ArrowLeft' ? -s : 0;
          if (!d) return;
          e.preventDefault();
          goTo(Math.round(p.current.to / s) * s + d, 0);
        }}
      >
        <div className="absolute inset-y-0 left-1/2">
          {ticks.map((t) => (
            <span
              key={t.m}
              className={cn(
                'absolute top-2 -left-px w-0.5 origin-top rounded-[1px] bg-foreground',
                t.kind === 'hour' ? 'h-[25px]' : t.kind === 'quarter' ? 'h-[17px]' : 'h-[10px]',
              )}
              style={{
                transform: `translateX(${t.x.toFixed(2)}px) scaleY(${(0.55 + 0.45 * t.f).toFixed(3)})`,
                opacity: 0.18 + 0.82 * t.f,
              }}
            />
          ))}
          {ticks
            .filter((t) => t.kind === 'hour')
            .map((t) => {
              const h = Math.floor(wrap(t.m) / 60);
              return (
                <span
                  key={`l${t.m}`}
                  className="absolute top-[38px] left-0 text-[11px] font-normal tracking-normal whitespace-nowrap text-muted-foreground"
                  style={{
                    transform: `translateX(${t.x.toFixed(2)}px) translateX(-50%)`,
                    opacity: 0.15 + 0.85 * t.f,
                  }}
                >
                  {h24 ? String(h).padStart(2, '0') : `${h % 12 || 12} ${h < 12 ? 'AM' : 'PM'}`}
                </span>
              );
            })}
        </div>
        <span
          className="pointer-events-none absolute top-0.5 left-1/2 -ml-[1.5px] h-8 w-[3px] rounded-[2px] bg-[#e5484d]"
          aria-hidden="true"
        />
      </div>
    </div>
  );
}
