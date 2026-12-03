"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

interface Tool {
  name: string;
  /** Part of the everyday core stack: shown in blue. */
  core?: boolean;
}

interface Category {
  title: string;
  note: string;
  tools: Tool[];
}

const CATEGORIES: Category[] = [
  {
    title: "Frontend",
    note: "Interfaces, motion & interaction",
    tools: [
      { name: "React", core: true },
      { name: "Next.js", core: true },
      { name: "TypeScript" },
      { name: "Inertia.js", core: true },
      { name: "Tailwind CSS" },
      { name: "GSAP" },
    ],
  },
  {
    title: "Backend",
    note: "APIs & business logic",
    tools: [{ name: "Laravel", core: true }, { name: "PHP" }, { name: "Node.js" }],
  },
  {
    title: "Data",
    note: "Storage, queries & caching",
    tools: [{ name: "MySQL" }, { name: "PostgreSQL" }, { name: "Redis" }],
  },
  {
    title: "Workflow",
    note: "Shipping & designing",
    tools: [{ name: "Git" }, { name: "Docker" }, { name: "Figma" }],
  },
];

const ALL_TOOLS = CATEGORIES.flatMap((c) => c.tools.map((t) => t.name));
const TOTAL = ALL_TOOLS.length;
// Two copies so the band can loop seamlessly at -50%.
const BAND = [...ALL_TOOLS, ...ALL_TOOLS];

// Running number of the first tool in each category (for the catalogue index).
const STARTS = CATEGORIES.map((_, i) =>
  CATEGORIES.slice(0, i).reduce((n, c) => n + c.tools.length, 0)
);

const pad = (n: number) => String(n).padStart(2, "0");

export default function StackSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const bandRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      // Rows slide up one after another the first time they come into view.
      if (!reduce) {
        gsap.from(section.querySelectorAll(".stack-row"), {
          y: 48,
          opacity: 0,
          duration: 0.9,
          ease: "power3.out",
          stagger: 0.1,
          scrollTrigger: { trigger: section.querySelector(".stack-index"), start: "top 82%", once: true },
        });
      }

      // Endless band; paused while the section is off-screen.
      if (reduce || !bandRef.current) return;
      const band = gsap.to(bandRef.current, { xPercent: -50, duration: 40, ease: "none", repeat: -1 });
      ScrollTrigger.create({
        trigger: section,
        start: "top bottom",
        end: "bottom top",
        onToggle: (self) => (self.isActive ? band.resume() : band.pause()),
      });
      if (!ScrollTrigger.isInViewport(section)) band.pause();
    },
    { scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      id="stack"
      className="section-padding"
      style={{ borderTop: "1px solid var(--border)", overflow: "hidden" }}
    >
      <div className="container-portfolio">
        {/* Header row */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            flexWrap: "wrap",
            gap: "1rem",
            marginBottom: "clamp(2.5rem, 5vw, 4rem)",
          }}
        >
          <span className="text-meta">[ TECH STACK ]</span>
          <span className="text-meta" style={{ color: "var(--muted)" }}>
            {pad(TOTAL)} TOOLS · {pad(CATEGORIES.length)} DISCIPLINES
          </span>
        </div>

        {/* Title + legend */}
        <div
          className="stack-head"
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-end",
            gap: "2rem",
            marginBottom: "clamp(2rem, 4vw, 3.5rem)",
          }}
        >
          <h2 className="text-section-title" style={{ lineHeight: 0.9 }}>
            TOOLKIT
            <sup
              style={{
                fontSize: "0.32em",
                verticalAlign: "top",
                marginLeft: "0.2em",
                color: "#1e44c2",
                fontWeight: 500,
              }}
            >
              ({TOTAL})
            </sup>
          </h2>
          <p
            className="stack-legend"
            style={{
              maxWidth: "32ch",
              color: "var(--muted)",
              fontSize: "clamp(0.9rem, 1.1vw, 1rem)",
              lineHeight: 1.55,
              textAlign: "right",
            }}
          >
            The tools I reach for every day, grouped by what they do.{" "}
            <span style={{ color: "#1e44c2", whiteSpace: "nowrap" }}>● Core stack</span>
          </p>
        </div>

        {/* Category index */}
        <div className="stack-index" style={{ borderTop: "1px solid var(--border)" }}>
          {CATEGORIES.map((cat, ci) => (
            <div key={cat.title} className="stack-row">
              <div className="stack-cat">
                <span className="text-meta stack-num">{pad(ci + 1)}</span>
                <div style={{ display: "flex", flexDirection: "column", gap: "0.35rem" }}>
                  <span
                    style={{
                      fontFamily: "var(--font-display)",
                      fontWeight: 600,
                      fontSize: "clamp(1rem, 1.3vw, 1.15rem)",
                      letterSpacing: "0.06em",
                      textTransform: "uppercase",
                    }}
                  >
                    {cat.title}
                  </span>
                  <span className="text-meta" style={{ color: "var(--muted)", letterSpacing: "0.06em" }}>
                    {cat.note}
                  </span>
                </div>
              </div>

              <ul className="stack-tools">
                {cat.tools.map((tool, ti) => (
                  <li key={tool.name} className={tool.core ? "stack-tool is-core" : "stack-tool"}>
                    <span className="stack-tool-name">{tool.name}</span>
                    <sup className="stack-tool-idx">{pad(STARTS[ci] + ti + 1)}</sup>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Tilted blue band */}
      <div
        aria-hidden="true"
        style={{
          marginTop: "clamp(4rem, 8vw, 7rem)",
          background: "#1e44c2",
          color: "#fff",
          transform: "rotate(-2deg)",
          width: "110%",
          marginLeft: "-5%",
          padding: "clamp(0.9rem, 1.6vw, 1.4rem) 0",
          overflow: "hidden",
        }}
      >
        <div
          ref={bandRef}
          style={{ display: "flex", width: "max-content", willChange: "transform" }}
        >
          {BAND.map((name, i) => (
            <span
              key={i}
              style={{
                fontFamily: "var(--font-display)",
                fontWeight: 600,
                fontSize: "clamp(1.1rem, 2.2vw, 1.9rem)",
                textTransform: "uppercase",
                letterSpacing: "0.04em",
                whiteSpace: "nowrap",
                display: "inline-flex",
                alignItems: "center",
              }}
            >
              {name}
              <span style={{ margin: "0 0.9em", color: "var(--accent)", fontSize: "0.7em" }}>✦</span>
            </span>
          ))}
        </div>
      </div>

      <style>{`
        .stack-row {
          position: relative;
          display: grid;
          grid-template-columns: minmax(0, 0.85fr) minmax(0, 2.15fr);
          gap: 2rem;
          align-items: start;
          padding: clamp(1.5rem, 2.6vw, 2.25rem) 0;
          border-bottom: 1px solid rgba(17, 17, 17, 0.18);
        }
        /* Blue rule that draws across the row on hover */
        .stack-row::after {
          content: "";
          position: absolute;
          left: 0;
          right: 0;
          bottom: -1px;
          height: 2px;
          background: #1e44c2;
          transform: scaleX(0);
          transform-origin: left;
          transition: transform 0.6s cubic-bezier(0.22, 1, 0.36, 1);
        }
        .stack-row:hover::after { transform: scaleX(1); }

        .stack-cat {
          display: flex;
          gap: 1.25rem;
          align-items: baseline;
          padding-top: 0.6rem;
        }
        .stack-num {
          color: var(--muted);
          transition: color 0.3s ease;
        }
        .stack-row:hover .stack-num { color: var(--accent); }

        .stack-tools {
          list-style: none;
          margin: 0;
          padding: 0;
          display: flex;
          flex-wrap: wrap;
          column-gap: clamp(1.25rem, 2.6vw, 2.5rem);
          row-gap: 0.25rem;
        }
        .stack-tool {
          display: inline-flex;
          align-items: flex-start;
          font-family: var(--font-display);
          font-weight: 500;
          font-size: clamp(1.75rem, 4vw, 3.6rem);
          line-height: 1.08;
          letter-spacing: -0.02em;
          color: var(--fg);
        }
        .stack-tool.is-core { color: #1e44c2; }
        .stack-tool-name {
          display: inline-block;
          transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1), color 0.25s ease;
        }
        .stack-tool-idx {
          font-family: var(--font-body);
          font-size: 0.6rem;
          font-weight: 500;
          letter-spacing: 0.08em;
          color: var(--muted);
          margin-left: 0.3rem;
          margin-top: 0.5em;
        }
        /* Dim the siblings so the hovered tool stands out */
        @media (hover: hover) {
          .stack-tools:hover .stack-tool-name { color: rgba(17, 17, 17, 0.28); }
          .stack-tools .stack-tool:hover .stack-tool-name {
            color: #1e44c2;
            transform: translateY(-4px);
          }
        }

        @media (max-width: 768px) {
          .stack-head {
            flex-direction: column;
            align-items: flex-start !important;
          }
          .stack-legend { text-align: left !important; }
          .stack-row {
            grid-template-columns: 1fr;
            gap: 1rem;
          }
          .stack-cat { padding-top: 0; }
        }
      `}</style>
    </section>
  );
}
