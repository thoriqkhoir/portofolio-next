"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import FractalGlass, { type GlassCorner } from "@/components/animations/FractalGlass";

gsap.registerPlugin(ScrollTrigger);

// Light / dark centres inside the glass pane (it is filled everywhere).
const GLASS_LIGHTS: GlassCorner[] = [
  { x: 0.12, y: 0.18, r: 1.1 },
  { x: 0.92, y: 0.9, r: 1.0 },
  { x: 0.78, y: 0.12, r: 0.8 },
];

// The manifesto, split into phrases that light up one after another.
const MANIFESTO: { text: string; strong?: boolean }[] = [
  { text: "I build", strong: true },
  { text: "functional and aesthetic websites,", strong: true },
  { text: "blending thoughtful design" },
  { text: "with purposeful development" },
  { text: "to create digital experiences" },
  { text: "that feel as good as they work.", strong: true },
];

export default function SelfDescription() {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      // Phrases brighten from dim to full white as the pane scrolls through.
      const phrases = section.querySelectorAll<HTMLElement>(".manifesto-phrase");
      gsap.fromTo(
        phrases,
        { opacity: 0.22 },
        {
          opacity: 1,
          ease: "none",
          stagger: 0.5,
          scrollTrigger: {
            trigger: section.querySelector(".manifesto"),
            start: "top 85%",
            end: "bottom 70%",
            scrub: 0.6,
          },
        }
      );
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="philosophy"
      ref={sectionRef}
      className="section-padding"
      aria-label="Philosophy and Craft"
      style={{
        backgroundColor: "var(--bg)",
        color: "var(--fg)",
        position: "relative",
        zIndex: 15,
      }}
    >
      <div className="container-portfolio">
        <div
          style={{
            position: "relative",
            overflow: "hidden",
            borderRadius: "clamp(16px, 2vw, 28px)",
            backgroundColor: "#1e44c2",
            color: "#ffffff",
            isolation: "isolate",
          }}
        >
          <FractalGlass corners={GLASS_LIGHTS} fill ribHeight={34} style={{ zIndex: 0 }} />

          <div
            style={{
              position: "relative",
              zIndex: 1,
              display: "flex",
              flexDirection: "column",
              gap: "clamp(3rem, 7vw, 6rem)",
              padding: "clamp(1.75rem, 5vw, 4.5rem)",
            }}
          >
            {/* Header row */}
            <div
              className="glass-row"
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
                gap: "2rem",
              }}
            >
              <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                <span
                  className="text-meta"
                  style={{ color: "rgba(255,255,255,0.75)", letterSpacing: "0.2em" }}
                >
                  [ 02 — PHILOSOPHY &amp; CRAFT ]
                </span>
                <span className="text-meta" style={{ color: "rgba(255,255,255,0.5)" }}>
                  ENGINEERING × DESIGN
                </span>
              </div>
              <p
                className="glass-intro"
                style={{
                  maxWidth: "30ch",
                  fontSize: "clamp(0.9rem, 1.1vw, 1rem)",
                  lineHeight: 1.6,
                  color: "rgba(255,255,255,0.8)",
                  textAlign: "right",
                }}
              >
                Every line of code is written with intent. Every layout is calibrated
                for human interaction.
              </p>
            </div>

            {/* Manifesto */}
            <p
              className="manifesto"
              style={{
                fontFamily: "var(--font-display)",
                fontSize: "clamp(2rem, 5.2vw, 5.4rem)",
                lineHeight: 1.02,
                letterSpacing: "-0.025em",
                maxWidth: "18ch",
                textWrap: "balance",
              }}
            >
              {MANIFESTO.map((phrase, i) => (
                <span
                  key={i}
                  className="manifesto-phrase"
                  style={{
                    fontWeight: phrase.strong ? 700 : 300,
                    textTransform: phrase.strong ? "uppercase" : "none",
                  }}
                >
                  {phrase.text}
                  {i < MANIFESTO.length - 1 ? " " : ""}
                </span>
              ))}
            </p>

            {/* Colophon */}
            <div
              className="glass-row"
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-end",
                gap: "1.5rem",
                paddingTop: "1.5rem",
                borderTop: "1px solid rgba(255,255,255,0.25)",
              }}
            >
              <div style={{ display: "flex", flexDirection: "column", gap: "0.3rem" }}>
                <span
                  style={{
                    fontFamily: "var(--font-display)",
                    fontWeight: 700,
                    letterSpacing: "0.04em",
                    fontSize: "clamp(1rem, 1.4vw, 1.25rem)",
                  }}
                >
                  THORIQ KHOIR
                </span>
                <span className="text-meta" style={{ color: "rgba(255,255,255,0.65)" }}>
                  WEB DEVELOPER &amp; INTERFACE CRAFTSMAN
                </span>
              </div>
              <span className="text-meta" style={{ color: "rgba(255,255,255,0.65)" }}>
                [ 100% RESPONSIVE &amp; HUMAN-CENTERED ]
              </span>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @media (max-width: 768px) {
          .glass-row {
            flex-direction: column !important;
            align-items: flex-start !important;
          }
          .glass-intro {
            text-align: left !important;
          }
        }
      `}</style>
    </section>
  );
}
