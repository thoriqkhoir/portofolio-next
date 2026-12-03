"use client";

import { useEffect, useRef } from "react";

/**
 * Fractal-glass background: horizontal glass ribs refracting soft, slowly
 * drifting blue light. The light only lives in the given corners; everywhere
 * else the canvas is transparent, so the section's own background shows.
 *
 * One fullscreen WebGL quad, no libraries. Kept light on purpose:
 * - rendered at reduced resolution (the glow is soft anyway),
 * - pauses when off-screen or when the tab is hidden,
 * - draws a single static frame for prefers-reduced-motion,
 * - falls back to plain CSS radial gradients if WebGL is unavailable.
 */

export interface GlassCorner {
  /** Center, as a fraction of width (0 = left, 1 = right). */
  x: number;
  /** Center, as a fraction of height (0 = top, 1 = bottom). */
  y: number;
  /** Radius, as a fraction of the shorter side. */
  r: number;
}

const MAX_CORNERS = 4;

const VERT = `
attribute vec2 a_pos;
varying vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

const FRAG = `
precision mediump float;
varying vec2 v_uv;
uniform vec2 u_res;
uniform float u_time;
uniform float u_strips;
uniform vec3 u_corners[${MAX_CORNERS}];
uniform int u_count;
uniform float u_fill; // 1 = glass everywhere (corners act as light/dark centres)

// Site blues
const vec3 BLUE = vec3(0.118, 0.267, 0.761); // #1e44c2
const vec3 SKY  = vec3(0.420, 0.560, 1.000); // light tint of the blue
const vec3 INK  = vec3(0.039, 0.098, 0.333); // deep navy

float blob(vec2 p, vec2 c, float r) {
  float d = length(p - c) / r;
  return exp(-d * d * 2.2);
}

// Returns colour (rgb) and coverage (a). (x, y) are 0..1 from the top-left.
vec4 field(vec2 uv, float t) {
  vec2 sc = u_res / min(u_res.x, u_res.y);
  vec2 p = uv * sc;

  float cover = 0.0;
  float deep = 0.0;
  float light = 0.0;
  for (int i = 0; i < ${MAX_CORNERS}; i++) {
    if (i >= u_count) break;
    vec3 c = u_corners[i];
    float fi = float(i);
    vec2 drift = vec2(sin(t * 0.6 + fi * 2.1), cos(t * 0.5 + fi * 1.3)) * 0.035;
    vec2 cc = (c.xy + drift) * sc;
    cover = max(cover, blob(p, cc, c.z));
    // A deep core and a light rim inside each corner glow.
    deep = max(deep, blob(p, cc + vec2(0.04, 0.03) * sc, c.z * 0.55));
    light = max(light, blob(p, cc - vec2(0.10, -0.08) * sc * sign(c.xy - 0.5), c.z * 0.6));
  }

  if (u_fill > 0.5) {
    vec3 col = mix(BLUE, INK, 0.7 * deep);
    col = mix(col, SKY, 0.55 * light * (1.0 - deep));
    return vec4(col, 1.0);
  }

  vec3 col = mix(SKY, BLUE, smoothstep(0.2, 0.7, cover));
  col = mix(col, INK, 0.6 * deep);
  col = mix(col, SKY, 0.3 * light * (1.0 - deep));
  return vec4(col, smoothstep(0.16, 0.62, cover));
}

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
}

void main() {
  vec2 uv = vec2(v_uv.x, 1.0 - v_uv.y); // 0..1 from the top-left
  float t = u_time;

  // Which rib are we in, and where inside it (0 = top edge, 1 = bottom edge)
  float y = uv.y * u_strips;
  float n = floor(y);
  float f = fract(y);

  // Refraction: each rib shows a compressed, slightly shifted slice
  float k = 2.4;
  float ry = (n + 0.5 + (f - 0.5) * k) / u_strips;
  float rx = uv.x + (f - 0.5) * 0.03 + 0.01 * sin(n * 1.7);
  vec4 s = field(vec2(rx, ry), t);

  // Rib shading: darker at the top edge, bright lip near the bottom edge
  float shade = mix(-0.16, 0.16, smoothstep(0.0, 0.9, f));
  shade -= 0.18 * smoothstep(0.93, 1.0, f);
  vec3 col = s.rgb + shade;

  // Tiny grain to avoid banding
  col += (hash(gl_FragCoord.xy) - 0.5) * 0.02;

  float a = s.a;
  gl_FragColor = vec4(clamp(col, 0.0, 1.0) * a, a); // premultiplied
}
`;

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const s = gl.createShader(type)!;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    console.warn(gl.getShaderInfoLog(s));
    gl.deleteShader(s);
    return null;
  }
  return s;
}

interface FractalGlassProps {
  corners: GlassCorner[];
  /** Fill the whole area with glass instead of only around the corners. */
  fill?: boolean;
  /** Approximate rib height in CSS px. */
  ribHeight?: number;
  /** Render scale relative to CSS px (lower = lighter). */
  resolution?: number;
  style?: React.CSSProperties;
  className?: string;
}

export default function FractalGlass({
  corners,
  fill = false,
  ribHeight = 30,
  resolution = 0.6,
  style,
  className,
}: FractalGlassProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fallbackRef = useRef<HTMLDivElement>(null);
  const cornersKey = JSON.stringify(corners);

  useEffect(() => {
    const canvas = canvasRef.current;
    const fallback = fallbackRef.current;
    if (!canvas || !fallback) return;
    const list: GlassCorner[] = JSON.parse(cornersKey);

    const showFallback = () => {
      canvas.style.display = "none";
      fallback.style.display = "block";
    };

    const gl = canvas.getContext("webgl", {
      antialias: false,
      alpha: true,
      premultipliedAlpha: true,
      depth: false,
      stencil: false,
      powerPreference: "low-power",
    });
    if (!gl || gl.isContextLost()) return showFallback();

    const vs = compile(gl, gl.VERTEX_SHADER, VERT);
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) return showFallback();
    const prog = gl.createProgram()!;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return showFallback();
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );
    const loc = gl.getAttribLocation(prog, "a_pos");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(prog, "u_res");
    const uTime = gl.getUniformLocation(prog, "u_time");
    const uStrips = gl.getUniformLocation(prog, "u_strips");
    const uCorners = gl.getUniformLocation(prog, "u_corners");
    const uCount = gl.getUniformLocation(prog, "u_count");
    gl.uniform1f(gl.getUniformLocation(prog, "u_fill"), fill ? 1 : 0);

    const flat = new Float32Array(MAX_CORNERS * 3);
    list.slice(0, MAX_CORNERS).forEach((c, i) => flat.set([c.x, c.y, c.r], i * 3));
    gl.uniform3fv(uCorners, flat);
    gl.uniform1i(uCount, Math.min(list.length, MAX_CORNERS));
    gl.clearColor(0, 0, 0, 0);

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const scale = Math.min(window.devicePixelRatio || 1, 2) * resolution;
      const w = Math.max(1, Math.round(rect.width * scale));
      const h = Math.max(1, Math.round(rect.height * scale));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
      }
      gl.uniform2f(uRes, w, h);
      gl.uniform1f(uStrips, Math.max(8, Math.round(rect.height / ribHeight)));
    };

    let raf = 0;
    let visible = false;
    let elapsed = 0;
    let last = 0;

    const draw = () => {
      gl.uniform1f(uTime, elapsed * 0.35);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };

    const loop = (now: number) => {
      if (last) elapsed += Math.min(0.1, (now - last) / 1000);
      last = now;
      draw();
      raf = requestAnimationFrame(loop);
    };

    const play = () => {
      if (reduceMotion || raf || !visible || document.hidden) return;
      last = 0;
      raf = requestAnimationFrame(loop);
    };
    const pause = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };

    resize();
    draw();

    const ro = new ResizeObserver(() => {
      resize();
      if (!raf) draw();
    });
    ro.observe(canvas);

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) play();
      else pause();
    });
    io.observe(canvas);

    const onVis = () => (document.hidden ? pause() : play());
    document.addEventListener("visibilitychange", onVis);

    return () => {
      pause();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      // Free resources but keep the context alive: the same canvas gets the
      // same context back if this effect re-runs (Fast Refresh / StrictMode),
      // and a deliberately lost context would leave it blank.
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [cornersKey, fill, ribHeight, resolution]);

  return (
    <div
      aria-hidden="true"
      className={className}
      style={{
        position: "absolute",
        inset: 0,
        overflow: "hidden",
        pointerEvents: "none",
        ...style,
      }}
    >
      <canvas ref={canvasRef} style={{ width: "100%", height: "100%", display: "block" }} />
      {/* Fallback when WebGL is unavailable */}
      <div
        ref={fallbackRef}
        style={{
          display: "none",
          position: "absolute",
          inset: 0,
          background: fill
            ? "#1e44c2"
            : corners
            .map(
              (c) =>
                `radial-gradient(circle at ${c.x * 100}% ${c.y * 100}%, rgba(30,68,194,.55), transparent ${c.r * 70}%)`
            )
            .join(","),
        }}
      />
    </div>
  );
}
