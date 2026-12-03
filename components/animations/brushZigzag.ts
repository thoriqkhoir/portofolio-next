/**
 * Geometry for a progressive zig-zag brush stroke that paints a w×h area from
 * the top-left corner to the bottom-right corner, each pass wider than the
 * last. Output is an SVG path `d` made of filled polygons (so it can be used
 * both as a visible fill and as a <clipPath>, which ignores strokes).
 */

type Pt = [number, number];

export interface BrushOptions {
  /** Number of zig-zag passes. */
  passes?: number;
  /** How much wider each pass is than the previous one. */
  growth?: number;
  /** Stroke width relative to the gap between passes (>1 = overlap), first pass. */
  overlap?: number;
  /** Same, for the last pass. Ramping up keeps the early zig-zag readable
   *  while the final passes close every gap. */
  overlapEnd?: number;
  /** Edge roughness, as a fraction of the stroke width. */
  roughness?: number;
  /** Samples along each pass (more = finer bristle edge). */
  samples?: number;
  /** Seed for the bristle noise, so edges are stable frame to frame. */
  seed?: number;
}

interface Segment {
  a: Pt;
  b: Pt;
  width: number;
  len: number;
  noiseL: number[];
  noiseR: number[];
  noiseCap: number[];
}

export interface BrushGeometry {
  segments: Segment[];
  totalLen: number;
}

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** Smoothed noise in [-1, 1] so bristle edges are ragged but not spiky. */
function smoothNoise(rand: () => number, n: number) {
  const raw = Array.from({ length: n }, () => rand() * 2 - 1);
  return raw.map((v, i) => {
    const p = raw[Math.max(0, i - 1)];
    const q = raw[Math.min(n - 1, i + 1)];
    return 0.25 * p + 0.5 * v + 0.25 * q;
  });
}

const CAP_STEPS = 7;

export function buildBrush(w: number, h: number, opts: BrushOptions = {}): BrushGeometry {
  const {
    passes = 9,
    growth = 1.28,
    overlap = 1.0,
    overlapEnd = 1.8,
    roughness = 0.07,
    samples = 22,
    seed = 7,
  } = opts;
  const rand = rng(seed);

  // Anti-diagonal "levels": x/w + y/h = t, t from 0 (top-left) to 2 (bottom-right).
  // Gaps between successive levels grow geometrically, so passes get wider.
  const t0 = 0.015;
  const weights = Array.from({ length: passes }, (_, i) => Math.pow(growth, i));
  const sum = weights.reduce((x, y) => x + y, 0);
  const levels = [t0];
  for (const wt of weights) levels.push(levels[levels.length - 1] + (wt / sum) * (2 - t0));

  // Perpendicular distance between level t and t+1, in px.
  const D = (w * h) / Math.hypot(w, h);
  // Unit vector along a level line, pointing up-right.
  const uLen = Math.hypot(w, h);
  const u: Pt = [w / uLen, -h / uLen];

  // End of level line t on side +1 (top/right edge) or -1 (left/bottom edge),
  // pushed past the edge so the brush overshoots the frame like a real stroke.
  const endpoint = (t: number, side: 1 | -1, push: number): Pt => {
    const lam = side > 0 ? Math.min(1 - t / 2, t / 2) : Math.max(-t / 2, t / 2 - 1);
    const x = (t / 2 + lam) * w;
    const y = (t / 2 - lam) * h;
    return [x + side * u[0] * push, y + side * u[1] * push];
  };

  const segments: Segment[] = [];
  let totalLen = 0;
  for (let i = 0; i < passes; i++) {
    const gapA = levels[i + 1] - levels[i];
    const gapB = (levels[i + 2] ?? levels[i + 1] + gapA * growth) - levels[i + 1];
    const k = passes > 1 ? i / (passes - 1) : 1;
    const ov = overlap + (overlapEnd - overlap) * k * k;
    const width = Math.max(14, ov * ((gapA + gapB) / 2) * D);
    const sideA: 1 | -1 = i % 2 === 0 ? 1 : -1;
    const a = endpoint(levels[i], sideA, width * 0.55);
    const b = endpoint(levels[i + 1], (-sideA) as 1 | -1, width * 0.55);
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    segments.push({
      a,
      b,
      width,
      len,
      noiseL: smoothNoise(rand, samples + 1).map((v) => v * roughness),
      noiseR: smoothNoise(rand, samples + 1).map((v) => v * roughness),
      noiseCap: smoothNoise(rand, CAP_STEPS * 2 + 2).map((v) => v * roughness * 1.4),
    });
    totalLen += len;
  }
  return { segments, totalLen };
}

const f = (n: number) => n.toFixed(1);

/** SVG path for the brush painted up to `progress` (0..1). */
export function brushPath(geo: BrushGeometry, progress: number): string {
  if (progress <= 0) return "M0 0Z";
  let remaining = Math.min(1, progress) * geo.totalLen;
  let d = "";

  for (const s of geo.segments) {
    if (remaining <= 0) break;
    const local = Math.min(1, remaining / s.len);
    remaining -= s.len;

    const dx = (s.b[0] - s.a[0]) / s.len;
    const dy = (s.b[1] - s.a[1]) / s.len;
    const nx = -dy;
    const ny = dx;
    const half = s.width / 2;
    const n = s.noiseL.length - 1;

    // Sample positions: the fixed grid points already painted, plus the head.
    const fs: number[] = [];
    for (let j = 0; j <= n; j++) {
      const fj = j / n;
      if (fj < local) fs.push(fj);
    }
    fs.push(local);

    const at = (fr: number): Pt => [s.a[0] + dx * s.len * fr, s.a[1] + dy * s.len * fr];
    const noise = (arr: number[], fr: number) => arr[Math.min(n, Math.round(fr * n))];

    const left: Pt[] = fs.map((fr) => {
      const p = at(fr);
      const r = half * (1 + noise(s.noiseL, fr));
      return [p[0] + nx * r, p[1] + ny * r];
    });
    const right: Pt[] = fs.map((fr) => {
      const p = at(fr);
      const r = half * (1 + noise(s.noiseR, fr));
      return [p[0] - nx * r, p[1] - ny * r];
    });

    // Rounded, slightly ragged caps at the head and the tail.
    const cap = (center: Pt, fromAngle: number, offset: number): Pt[] => {
      const pts: Pt[] = [];
      for (let k = 1; k < CAP_STEPS; k++) {
        const ang = fromAngle - (Math.PI * k) / CAP_STEPS;
        const r = half * (1 + s.noiseCap[offset + k]);
        pts.push([center[0] + Math.cos(ang) * r, center[1] + Math.sin(ang) * r]);
      }
      return pts;
    };
    const baseAng = Math.atan2(ny, nx); // angle of the left normal
    const head = cap(at(local), baseAng, 0); // left → right around the head
    const tail = cap(at(0), baseAng + Math.PI, CAP_STEPS); // right → left around the tail

    const poly = [...left, ...head, ...right.reverse(), ...tail];
    d += "M" + poly.map((p) => f(p[0]) + " " + f(p[1])).join("L") + "Z";
  }
  return d;
}
