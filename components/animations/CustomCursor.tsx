"use client";

import { useEffect, useRef, useState } from "react";

export default function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const [hidden, setHidden] = useState(true);
  const [label, setLabel] = useState("");
  const pos = useRef({ x: 0, y: 0 });
  const ring = useRef({ x: 0, y: 0 });
  const rafId = useRef<number>(0);
  const sizeRef = useRef(36);

  // Keep the ring size in a ref so the animation loop never restarts.
  useEffect(() => {
    sizeRef.current = label ? 60 : 36;
  }, [label]);

  useEffect(() => {
    // Only on pointer-fine (desktop) devices
    if (!window.matchMedia("(pointer: fine)").matches) return;

    setHidden(false);
    document.body.style.cursor = "none";

    let running = false;
    let lastTarget: EventTarget | null = null;

    const animate = () => {
      const dot = dotRef.current;
      const ringEl = ringRef.current;
      if (dot && ringEl) {
        // Dot follows instantly
        dot.style.transform = `translate(${pos.current.x - 4}px, ${pos.current.y - 4}px)`;

        // Ring lerps toward dot
        ring.current.x += (pos.current.x - ring.current.x) * 0.1;
        ring.current.y += (pos.current.y - ring.current.y) * 0.1;
        const size = sizeRef.current;
        ringEl.style.transform = `translate(${ring.current.x - size / 2}px, ${ring.current.y - size / 2}px)`;
        ringEl.style.width = `${size}px`;
        ringEl.style.height = `${size}px`;

        // Stop the loop once the ring has caught up; mousemove restarts it.
        if (
          Math.abs(pos.current.x - ring.current.x) < 0.1 &&
          Math.abs(pos.current.y - ring.current.y) < 0.1
        ) {
          running = false;
          return;
        }
      }
      rafId.current = requestAnimationFrame(animate);
    };

    const onMove = (e: MouseEvent) => {
      pos.current = { x: e.clientX, y: e.clientY };

      if (e.target !== lastTarget) {
        lastTarget = e.target;
        const target = e.target as HTMLElement;
        if (target.closest("[data-project-card]")) setLabel("VIEW");
        else if (target.closest("a, button, [data-magnetic]")) setLabel("→");
        else setLabel("");
      }

      if (!running) {
        running = true;
        rafId.current = requestAnimationFrame(animate);
      }
    };

    document.addEventListener("mousemove", onMove, { passive: true });

    return () => {
      document.removeEventListener("mousemove", onMove);
      cancelAnimationFrame(rafId.current);
      document.body.style.cursor = "";
    };
  }, []);

  if (hidden) return null;

  return (
    <>
      {/* Dot */}
      <div
        ref={dotRef}
        style={{
          position: "fixed",
          top: 0, left: 0,
          width: 8, height: 8,
          borderRadius: "50%",
          background: "var(--accent)",
          pointerEvents: "none",
          zIndex: 9999,
          willChange: "transform",
        }}
      />
      {/* Ring */}
      <div
        ref={ringRef}
        style={{
          position: "fixed",
          top: 0, left: 0,
          borderRadius: "50%",
          border: "1.5px solid var(--fg)",
          pointerEvents: "none",
          zIndex: 9998,
          willChange: "transform, width, height",
          transition: "width 0.3s ease, height 0.3s ease, border-color 0.3s ease",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {label && (
          <span style={{
            fontSize: "0.55rem",
            letterSpacing: "0.08em",
            fontWeight: 700,
            color: "var(--fg)",
            textTransform: "uppercase",
          }}>
            {label}
          </span>
        )}
      </div>
    </>
  );
}
