/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/** Shared framer-motion viewport config used by scroll-reveal animations. */
export const viewportOnce = { once: true } as const;

/**
 * Props for a fade-in-on-scroll reveal. Spread onto a `motion` element:
 * `<motion.div {...revealOnView({ y: 20, delay: i * 0.1 })} />`.
 */
export function revealOnView({
  x = 0,
  y = 0,
  delay = 0,
}: {
  x?: number;
  y?: number;
  delay?: number;
} = {}) {
  return {
    initial: { opacity: 0, x, y },
    whileInView: { opacity: 1, x: 0, y: 0 },
    viewport: viewportOnce,
    transition: { delay },
  };
}
