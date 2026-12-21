import { useEffect, useReducer, useRef, type CSSProperties } from 'react';

/**
 * The hero's live bubble sort.
 *
 * Bar k always has height k + 1; sorting reorders the bars, never resizes
 * them. Each bar is absolutely placed and moved with `translate`, so a swap
 * is a compositor-only transition. The server renders the same markup from
 * the same starting order, so hydration changes nothing on screen.
 */

const N = 24;
const PASSES = N - 1;
/** Time per comparison. A swap glides for the same time (.sort-bar in global.css). */
const TICK_MS = 60;
const AUTOPLAY_DELAY_MS = 700;

/** Fixed starting order, so the server and client render alike. */
const START = [13, 2, 20, 7, 16, 0, 23, 10, 5, 18, 1, 12, 22, 8, 15, 3, 19, 11, 6, 21, 9, 17, 4, 14];

type Status = 'idle' | 'running' | 'done';

interface State {
  /** order[position] = bar id (and height - 1). */
  order: number[];
  /** Pass in progress, 0-based. Equals PASSES when done. */
  pass: number;
  /** Position of the left bar of the pair being compared. */
  j: number;
  status: Status;
}

type Action = { type: 'start' } | { type: 'tick' } | { type: 'shuffle' } | { type: 'finish' };

const initial: State = { order: START, pass: 0, j: 0, status: 'idle' };

function shuffled(): number[] {
  const a = Array.from({ length: N }, (_, i) => i);
  for (let i = N - 1; i > 0; i--) {
    const k = Math.floor(Math.random() * (i + 1));
    [a[i], a[k]] = [a[k]!, a[i]!];
  }
  return a;
}

function reducer(s: State, a: Action): State {
  switch (a.type) {
    case 'start':
      return s.status === 'idle' ? { ...s, status: 'running' } : s;
    case 'shuffle':
      return { order: shuffled(), pass: 0, j: 0, status: 'idle' };
    case 'finish':
      return { order: [...s.order].sort((x, y) => x - y), pass: PASSES, j: 0, status: 'done' };
    case 'tick': {
      if (s.status !== 'running') return s;
      const order = [...s.order];
      const left = order[s.j]!;
      const right = order[s.j + 1]!;
      if (left > right) {
        order[s.j] = right;
        order[s.j + 1] = left;
      }
      let { pass, j } = s;
      j++;
      if (j >= N - 1 - pass) {
        pass++;
        j = 0;
      }
      return pass >= PASSES ? { order, pass, j: 0, status: 'done' } : { order, pass, j, status: 'running' };
    }
  }
}

function useMedia(query: string): boolean {
  const [match, setMatch] = useReducer((_: boolean, v: boolean) => v, false);
  useEffect(() => {
    const mq = window.matchMedia(query);
    setMatch(mq.matches);
    const on = (e: MediaQueryListEvent) => setMatch(e.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, [query]);
  return match;
}

export default function SortBars() {
  const [s, dispatch] = useReducer(reducer, initial);
  const reduced = useMedia('(prefers-reduced-motion: reduce)');
  const finePointer = useMedia('(hover: hover) and (pointer: fine)');
  const barsRef = useRef<HTMLDivElement>(null);
  const [onScreen, setOnScreen] = useReducer((_: boolean, v: boolean) => v, true);

  // Pause while the figure is scrolled away or the tab is hidden.
  useEffect(() => {
    const el = barsRef.current;
    if (!el) return;
    let inView = true;
    const update = () => setOnScreen(inView && document.visibilityState === 'visible');
    const io = new IntersectionObserver(([e]) => {
      inView = e?.isIntersecting ?? true;
      update();
    });
    io.observe(el);
    document.addEventListener('visibilitychange', update);
    return () => {
      io.disconnect();
      document.removeEventListener('visibilitychange', update);
    };
  }, []);

  // Auto-sort once on load, unless the visitor asked for less motion.
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setTimeout(() => dispatch({ type: 'start' }), AUTOPLAY_DELAY_MS);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (s.status !== 'running' || !onScreen) return;
    const t = setTimeout(() => dispatch({ type: 'tick' }), TICK_MS);
    return () => clearTimeout(t);
  }, [s, onScreen]);

  // Bars lean a little toward the cursor while it is over the hero.
  useEffect(() => {
    const bars = barsRef.current;
    const area = bars?.closest('section');
    if (!bars || !area || reduced || !finePointer) return;
    let frame = 0;
    let x = 0;
    const apply = () => {
      frame = 0;
      const r = bars.getBoundingClientRect();
      bars.style.setProperty('--cx', String((x - r.left) / r.width));
      bars.style.setProperty('--lean', '1');
    };
    const move = (e: PointerEvent) => {
      x = e.clientX;
      if (!frame) frame = requestAnimationFrame(apply);
    };
    const leave = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      bars.style.setProperty('--lean', '0');
    };
    area.addEventListener('pointermove', move);
    area.addEventListener('pointerleave', leave);
    return () => {
      leave();
      area.removeEventListener('pointermove', move);
      area.removeEventListener('pointerleave', leave);
    };
  }, [reduced, finePointer]);

  const position = new Array<number>(N);
  s.order.forEach((id, pos) => (position[id] = pos));
  const sortedFrom = s.status === 'done' ? 0 : N - s.pass;
  const comparing = s.status === 'running';

  const sort = () => {
    if (s.status !== 'idle') return;
    dispatch(reduced ? { type: 'finish' } : { type: 'start' });
  };
  const sortUnavailable = s.status !== 'idle';

  return (
    <figure>
      <div
        ref={barsRef}
        className="sort-bars relative h-56 border-b border-ink md:h-72"
        role="img"
        aria-label="24 bars of different heights, sorted shortest to tallest by bubble sort"
      >
        {Array.from({ length: N }, (_, id) => {
          const pos = position[id]!;
          const tone =
            pos >= sortedFrom
              ? 'bg-ink'
              : comparing && (pos === s.j || pos === s.j + 1)
                ? 'bg-accent'
                : 'bg-muted/50';
          return (
            <span
              key={id}
              className={`sort-bar ${tone}`}
              style={
                {
                  height: `${((id + 1) / N) * 100}%`,
                  '--pos': pos,
                  '--x': (pos + 0.5) / N,
                } as CSSProperties
              }
            />
          );
        })}
      </div>
      <figcaption className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <span className="label">
          bubble sort, live · pass {s.status === 'running' ? s.pass + 1 : s.pass} of {PASSES}
        </span>
        <span className="flex gap-2">
          <button type="button" className="btn btn-line min-h-11 px-4" onClick={() => dispatch({ type: 'shuffle' })}>
            Shuffle
          </button>
          <button
            type="button"
            className="btn btn-line min-h-11 px-4 aria-disabled:cursor-default aria-disabled:opacity-50 aria-disabled:hover:bg-transparent aria-disabled:hover:text-ink"
            aria-disabled={sortUnavailable || undefined}
            onClick={sort}
          >
            Sort
          </button>
        </span>
      </figcaption>
    </figure>
  );
}
