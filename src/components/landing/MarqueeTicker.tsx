"use client";

import { useRef } from "react";
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "framer-motion";

const MARQUEE_TEXT =
  "FREE CAREER CONSULTANCY • PAKISTAN SCHOOL MUSCAT • FEDERAL BOARD STREAM • PAKISTAN & ABROAD • ";

export function MarqueeTicker() {
  const baseX = useMotionValue(0);
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, {
    damping: 50,
    stiffness: 400,
  });
  const velocityFactor = useTransform(smoothVelocity, [0, 1000], [0, 4], {
    clamp: false,
  });

  const directionFactor = useRef<number>(1);

  useAnimationFrame((_, delta) => {
    let moveBy = directionFactor.current * -1.8 * (delta / 1000);

    if (velocityFactor.get() < 0) {
      directionFactor.current = -1;
    } else if (velocityFactor.get() > 0) {
      directionFactor.current = 1;
    }

    moveBy += directionFactor.current * moveBy * Math.abs(velocityFactor.get());
    let next = baseX.get() + moveBy;
    if (next <= -50) next = 0;
    if (next > 0) next = -50;
    baseX.set(next);
  });

  const x = useTransform(baseX, (v) => `${v}%`);

  return (
    <div className="overflow-hidden border-b border-[var(--border-hairline)] bg-[#01FF01] py-3 text-[#0A0A0A] select-none">
      <motion.div
        style={{ x }}
        className="flex whitespace-nowrap font-mono text-xs font-bold uppercase tracking-[0.2em]"
      >
        <span>{MARQUEE_TEXT.repeat(6)}</span>
      </motion.div>
    </div>
  );
}
