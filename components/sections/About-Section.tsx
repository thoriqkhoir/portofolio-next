"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import ImageReveal from "@/components/animations/ImageReveal";
import Magnetic from "@/components/animations/Magnetic";

gsap.registerPlugin(ScrollTrigger);

const STATS: { value: string; label: string; count?: number; suffix?: string }[] = [
  { value: "2+", label: "Years experience", count: 2, suffix: "+" },
  { value: "10+", label: "Projects shipped", count: 10, suffix: "+" },
  { value: "IDN", label: "Based in" },
  { value: "∞", label: "Love for clean code" },
];

const BADGE_TEXT = "WEB DEVELOPER • BASED IN MALANG • INDONESIA • ";

export default function AboutSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      // Text blocks rise in one after another.
      gsap.from(section.querySelectorAll(".about-rise"), {
        y: 40,
        opacity: 0,
        duration: 0.9,
        ease: "power3.out",
        stagger: 0.12,
        scrollTrigger: { trigger: section.querySelector(".about-copy"), start: "top 80%", once: true },
      });

      // Numbers count up when the stats come into view.
      section.querySelectorAll<HTMLElement>("[data-count]").forEach((el) => {
        const target = Number(el.dataset.count);
        const suffix = el.dataset.suffix ?? "";
        const obj = { v: 0 };
        gsap.to(obj, {
          v: target,
          duration: 1.4,
          ease: "power2.out",
          scrollTrigger: { trigger: el, start: "top 90%", once: true },
          onStart: () => {
            el.textContent = `0${suffix}`;
          },
          onUpdate: () => {
            el.textContent = `${Math.round(obj.v)}${suffix}`;
          },
        });
      });

      // Gentle parallax on the photo (desktop only).
      const mm = gsap.matchMedia();
      mm.add("(min-width: 769px)", () => {
        gsap.fromTo(
          section.querySelector(".about-photo"),
          { yPercent: 6 },
          {
            yPercent: -6,
            ease: "none",
            scrollTrigger: { trigger: section, start: "top bottom", end: "bottom top", scrub: true },
          }
        );
      });
    },
    { scope: sectionRef }
  );

  return (
    <section ref={sectionRef} id="about" className="section-padding" style={{ borderTop: "none" }}>
      <div className="container-portfolio">
        {/* Header row */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            marginBottom: "clamp(3rem, 6vw, 5rem)",
            flexWrap: "wrap",
            gap: "1rem",
          }}
        >
          <span className="text-meta">[ ABOUT ]</span>
          <span className="text-meta" style={{ color: "var(--muted)" }}>
            2025 — NOW
          </span>
        </div>

        <div className="about-grid">
          {/* ── Photo column ── */}
          <figure className="about-figure">
            <div className="about-photo" style={{ position: "relative" }}>
              <ImageReveal
                src="/assets/images/aku.jpg"
                alt="Thoriq Khoir"
                className="about-image"
                sizes="(max-width: 768px) 92vw, 560px"
                style={{ width: "100%", aspectRatio: "4/5", borderRadius: "clamp(12px, 1.4vw, 20px)" }}
              />

              {/* Rotating badge */}
              <div className="about-badge" aria-hidden="true">
                <svg viewBox="0 0 100 100" className="about-badge-ring">
                  <defs>
                    <path id="aboutBadgeCircle" d="M50,50 m-37,0 a37,37 0 1,1 74,0 a37,37 0 1,1 -74,0" />
                  </defs>
                  <text fontSize="8.4" fontWeight="600" letterSpacing="0.6" fill="#fff">
                    <textPath href="#aboutBadgeCircle" textLength="230">
                      {BADGE_TEXT}
                    </textPath>
                  </text>
                </svg>
                <span className="about-badge-core">✦</span>
              </div>
            </div>

            <figcaption
              className="text-meta"
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginTop: "1rem",
                color: "var(--muted)",
              }}
            >
              <span>FIG. 01 — THORIQ</span>
              <span>MALANG, ID</span>
            </figcaption>
          </figure>

          {/* ── Copy column ── */}
          <div className="about-copy">
            <h2 className="text-section-title about-rise" style={{ marginBottom: "clamp(1.5rem, 3vw, 2.5rem)" }}>
              ABOUT<span style={{ color: "#1e44c2" }}>.</span>
            </h2>

            <p
              className="about-rise"
              style={{
                fontFamily: "var(--font-display)",
                fontSize: "clamp(1.35rem, 2.4vw, 2.3rem)",
                lineHeight: 1.22,
                letterSpacing: "-0.015em",
                maxWidth: "28ch",
                marginBottom: "clamp(2.5rem, 5vw, 4rem)",
                textWrap: "balance",
              }}
            >
              I&apos;m Thoriq, a web developer focused on building{" "}
              <span style={{ color: "#1e44c2" }}>modern web applications</span> and digital
              experiences with a strong attention to{" "}
              <span style={{ color: "#1e44c2" }}>functionality and detail.</span>
            </p>

            <div className="about-stats about-rise">
              {STATS.map((stat) => (
                <div key={stat.label} className="about-stat">
                  <div
                    data-count={stat.count}
                    data-suffix={stat.suffix}
                    style={{
                      fontFamily: "var(--font-display)",
                      fontSize: "clamp(2.2rem, 4vw, 3.5rem)",
                      lineHeight: 1,
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    {stat.value}
                  </div>
                  <div className="text-meta about-stat-label">{stat.label}</div>
                </div>
              ))}
            </div>

            <div className="about-rise" style={{ marginTop: "clamp(2.5rem, 4vw, 3.5rem)" }}>
              <Magnetic strength={0.3} className="inline-block">
                <a
                  href="https://github.com/thoriqkhoir"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="about-cta"
                  data-magnetic
                >
                  View GitHub <span className="about-cta-arrow">↗</span>
                </a>
              </Magnetic>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .about-grid {
          display: grid;
          grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
          gap: clamp(3rem, 7vw, 7rem);
          align-items: start;
        }
        .about-figure { margin: 0; }
        .about-image {
          width: 100%;
          aspect-ratio: 4/5;
        }
        .about-copy { padding-top: 0.5rem; }

        .about-badge {
          position: absolute;
          right: clamp(-3rem, -3vw, -1rem);
          bottom: clamp(2rem, 5vw, 4rem);
          width: clamp(96px, 10vw, 136px);
          aspect-ratio: 1;
          border-radius: 50%;
          background: #1e44c2;
          display: grid;
          place-items: center;
          box-shadow: 0 10px 30px rgba(30, 68, 194, 0.28);
          z-index: 2;
        }
        .about-badge-ring {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          animation: aboutSpin 18s linear infinite;
        }
        .about-badge-core {
          color: var(--accent);
          font-size: clamp(1.2rem, 1.6vw, 1.6rem);
          line-height: 1;
        }
        @keyframes aboutSpin { to { transform: rotate(360deg); } }

        .about-stats {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          border-top: 1px solid var(--border);
        }
        .about-stat {
          padding: 1.5rem 1.25rem 0 0;
          position: relative;
        }
        .about-stat + .about-stat {
          padding-left: 1.25rem;
          border-left: 1px solid rgba(17, 17, 17, 0.15);
        }
        .about-stat::before {
          content: "";
          position: absolute;
          top: -1px;
          left: 0;
          right: 0;
          height: 2px;
          background: #1e44c2;
          transform: scaleX(0);
          transform-origin: left;
          transition: transform 0.5s cubic-bezier(0.22, 1, 0.36, 1);
        }
        .about-stat:hover::before { transform: scaleX(1); }
        .about-stat-label {
          margin-top: 0.6rem;
          color: var(--muted);
        }

        .about-cta {
          display: inline-flex;
          align-items: center;
          gap: 0.6rem;
          padding: 0.85rem 1.6rem;
          border: 1.5px solid var(--fg);
          border-radius: 999px;
          font-size: 0.75rem;
          font-weight: 500;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: var(--fg);
          transition: background 0.25s ease, color 0.25s ease, border-color 0.25s ease;
        }
        .about-cta:hover {
          background: #1e44c2;
          border-color: #1e44c2;
          color: #fff;
        }
        .about-cta-arrow {
          display: inline-block;
          transition: transform 0.3s cubic-bezier(0.22, 1, 0.36, 1);
        }
        .about-cta:hover .about-cta-arrow { transform: translate(2px, -2px) rotate(45deg); }

        @media (max-width: 1024px) {
          .about-stats { grid-template-columns: repeat(2, minmax(0, 1fr)); }
          .about-stat:nth-child(3) {
            padding-left: 0;
            border-left: none;
          }
          .about-stat:nth-child(n + 3) { margin-top: 1.5rem; }
        }
        @media (max-width: 768px) {
          .about-grid {
            grid-template-columns: 1fr;
            gap: 3.5rem;
          }
          .about-badge { right: 0.75rem; bottom: 0.75rem; width: 88px; }
        }
        @media (prefers-reduced-motion: reduce) {
          .about-badge-ring { animation: none; }
        }
      `}</style>
    </section>
  );
}
