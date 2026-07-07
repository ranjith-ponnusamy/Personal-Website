/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

/**
 * Standard page section: applies `section-padding` and a centered
 * max-width container so section markup stays consistent.
 */
export function Section({
  id,
  className = "",
  containerClassName = "max-w-7xl mx-auto",
  children,
}: {
  id?: string;
  className?: string;
  containerClassName?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className={`section-padding ${className}`.trim()}>
      <div className={containerClassName}>{children}</div>
    </section>
  );
}

/**
 * A single contact detail (icon + label + value). Renders as a link when
 * `href` is provided (with hover styling), otherwise as a static block.
 */
export function ContactItem({
  icon: Icon,
  label,
  value,
  href,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  href?: string;
}) {
  const circle = (
    <div
      className={`w-12 h-12 rounded-full border border-white/20 flex items-center justify-center${
        href ? " group-hover:bg-accent group-hover:border-accent transition-all" : ""
      }`}
    >
      <Icon className="w-5 h-5" />
    </div>
  );

  const content = (
    <div>
      <p className="text-xs text-white/40 uppercase tracking-widest font-bold">{label}</p>
      <p className="text-lg">{value}</p>
    </div>
  );

  if (href) {
    return (
      <a href={href} className="flex items-center gap-4 group">
        {circle}
        {content}
      </a>
    );
  }

  return (
    <div className="flex items-center gap-4">
      {circle}
      {content}
    </div>
  );
}
