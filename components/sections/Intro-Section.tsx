"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { buildBrush, brushPath, type BrushGeometry } from "@/components/animations/brushZigzag";

gsap.registerPlugin(ScrollTrigger);

export default function IntroSection() {
  const containerRef = useRef<HTMLElement>(null);
  const brushSvgRef = useRef<SVGSVGElement>(null);
  const brushFillRef = useRef<SVGPathElement>(null);
  const brushClipRef = useRef<SVGPathElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const textContainerRef = useRef<HTMLDivElement>(null);
  const whiteTextLayerRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const container = containerRef.current;
      const svg = brushSvgRef.current;
      const fillPath = brushFillRef.current;
      const clipPath = brushClipRef.current;
      const overlay = overlayRef.current;
      const textContainer = textContainerRef.current;
      const whiteTextLayer = whiteTextLayerRef.current;

      if (!container || !svg || !fillPath || !clipPath || !whiteTextLayer) return;

      // ── Brush geometry, rebuilt whenever the section size changes ──
      let geo: BrushGeometry | null = null;
      let progress = 0;
      let lastD = "";

      const render = () => {
        if (!geo) return;
        const d = brushPath(geo, progress);
        if (d === lastD) return;
        lastD = d;
        fillPath.setAttribute("d", d);
        clipPath.setAttribute("d", d);
      };

      const measure = () => {
        const w = container.clientWidth;
        const h = container.clientHeight;
        if (!w || !h) return;
        svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
        geo = buildBrush(w, h, { passes: w < 700 ? 8 : 10, growth: 1.22 });
        // The white text layer is clipped in its own coordinate space, so
        // shift the clip shape by that layer's offset inside the section.
        const sec = container.getBoundingClientRect();
        const lay = whiteTextLayer.getBoundingClientRect();
        clipPath.setAttribute(
          "transform",
          `translate(${(sec.left - lay.left).toFixed(1)} ${(sec.top - lay.top).toFixed(1)})`
        );
        lastD = "";
        render();
      };
      measure();

      const ro = new ResizeObserver(measure);
      ro.observe(container);

      // Master scroll-driven scrub timeline synced with Lenis smooth scrolling
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: container,
          start: "top top",
          end: "+=190%", // Generous scroll distance for fluid scrubbing
          pin: true,
          scrub: 0.8,
          // no anticipatePin: with Lenis smooth scrolling it pins early and
          // the section visibly jumps over the end of the previous one
          invalidateOnRefresh: true,
          onRefresh: measure,
        },
      });

      // 1 + 2. Zig-zag brush paints from the top-left to the bottom-right,
      // each pass wider than the last. The white text is clipped to exactly
      // the painted area, so it only ever shows on blue.
      const brush = { p: 0 };
      tl.to(
        brush,
        {
          p: 1,
          duration: 0.84,
          ease: "none",
          onUpdate: () => {
            progress = brush.p;
            render();
          },
        },
        0
      );

      // 3. Seamless full-bleed blue background layer fade-in near completion
      if (overlay) {
        tl.to(
          overlay,
          {
            opacity: 1,
            duration: 0.16,
            ease: "power1.in",
          },
          0.82
        );
      }

      // 4. Elegant text exit as the section fully transforms to deep blue
      if (textContainer) {
        tl.to(
          textContainer,
          {
            y: -35,
            opacity: 0,
            duration: 0.15,
            ease: "power1.in",
          },
          0.85
        );
      }

      return () => ro.disconnect();
    },
    { scope: containerRef }
  );

  return (
    <section
      id="intro"
      ref={containerRef}
      style={{
        position: "relative",
        width: "100%",
        height: "100vh",
        overflow: "hidden",
        backgroundColor: "var(--bg)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        borderTop: "none",
      }}
    >
      {/* ─── SCROLL-DRIVEN ORGANIC SVG SHAPE LAYER (Z-INDEX 1) ─── */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          overflow: "hidden",
          pointerEvents: "none",
          zIndex: 1,
        }}
      >
        <svg
          ref={brushSvgRef}
          preserveAspectRatio="none"
          xmlns="http://www.w3.org/2000/svg"
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
          }}
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="introBrushGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#2558e8" />
              <stop offset="45%" stopColor="#1e44c2" />
              <stop offset="100%" stopColor="#1e44c2" />
            </linearGradient>
            {/* Same shape, used to clip the white text to the painted area */}
            <clipPath id="introBrushClip" clipPathUnits="userSpaceOnUse">
              <path ref={brushClipRef} d="M0 0Z" />
            </clipPath>
          </defs>
          <path ref={brushFillRef} d="M0 0Z" fill="url(#introBrushGrad)" />
        </svg>

        {/* Safety overlay to ensure 100% solid matching tone prior to unpinning */}
        <div
          ref={overlayRef}
          style={{
            position: "absolute",
            inset: 0,
            backgroundColor: "#1e44c2",
            opacity: 0,
            pointerEvents: "none",
          }}
        />
      </div>

      {/* ─── FOREGROUND TEXT LAYERS (Z-INDEX 10) ─── */}
      <div
        ref={textContainerRef}
        className="container-portfolio"
        style={{
          position: "relative",
          zIndex: 10,
          width: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          paddingInline: "1.5rem",
          willChange: "transform, opacity",
        }}
      >
        {/* Layer 1: Dark text on light background */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            textAlign: "center",
            width: "100%",
          }}
        >
          <h2
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: "0.15em",
              marginBottom: "1.75rem",
            }}
          >
            <span
              className="text-display"
              style={{
                color: "var(--fg)",
                fontWeight: 800,
                letterSpacing: "-0.03em",
                lineHeight: 0.9,
              }}
            >
              THOUGHTFUL DETAILS.
            </span>
            <span
              className="text-display"
              style={{
                color: "var(--fg)",
                fontWeight: 800,
                letterSpacing: "-0.03em",
                lineHeight: 0.9,
              }}
            >
              GREAT IMPACT.
            </span>
          </h2>

          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "0.55rem 1.6rem",
              borderRadius: "999px",
              border: "1.5px solid #1e44c2",
              color: "#1e44c2",
              fontSize: "clamp(0.85rem, 1.2vw, 1.05rem)",
              fontWeight: 700,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
            }}
          >
            [ SELECTED WORK ]
          </div>

          <p
            style={{
              marginTop: "2rem",
              maxWidth: "46ch",
              fontSize: "clamp(0.95rem, 1.25vw, 1.15rem)",
              color: "var(--muted)",
              lineHeight: 1.6,
            }}
          >
            I build digital experiences and web applications with a focus on functionality and detail.
          </p>
        </div>

        {/* Layer 2: White text on blue background, revealed by dynamic diagonal mask */}
        <div
          ref={whiteTextLayerRef}
          aria-hidden="true"
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            textAlign: "center",
            width: "100%",
            // Same inline padding as the container, so this layer wraps text
            // exactly like the dark layer underneath (otherwise the two copies
            // line-break differently on narrow screens and look doubled).
            paddingInline: "1.5rem",
            pointerEvents: "none",
            clipPath: "url(#introBrushClip)",
            WebkitClipPath: "url(#introBrushClip)",
          }}
        >
          <h2
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: "0.15em",
              marginBottom: "1.75rem",
            }}
          >
            <span
              className="text-display"
              style={{
                color: "#ffffff",
                fontWeight: 800,
                letterSpacing: "-0.03em",
                lineHeight: 0.9,
              }}
            >
              THOUGHTFUL DETAILS.
            </span>
            <span
              className="text-display"
              style={{
                color: "#ffffff",
                fontWeight: 800,
                letterSpacing: "-0.03em",
                lineHeight: 0.9,
              }}
            >
              GREAT IMPACT.
            </span>
          </h2>

          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "0.55rem 1.6rem",
              borderRadius: "999px",
              border: "1.5px solid rgba(255, 255, 255, 0.45)",
              backgroundColor: "rgba(255, 255, 255, 0.12)",
              color: "#ffffff",
              fontSize: "clamp(0.85rem, 1.2vw, 1.05rem)",
              fontWeight: 700,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              backdropFilter: "blur(6px)",
            }}
          >
            [ SELECTED WORK ]
          </div>

          <p
            style={{
              marginTop: "2rem",
              maxWidth: "46ch",
              fontSize: "clamp(0.95rem, 1.25vw, 1.15rem)",
              color: "rgba(255, 255, 255, 0.8)",
              lineHeight: 1.6,
            }}
          >
            I build digital experiences and web applications with a focus on functionality and detail.
          </p>
        </div>
      </div>
    </section>
  );
}
