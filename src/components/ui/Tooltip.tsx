import type { ReactNode } from "react";

export type TooltipSide = "top" | "bottom" | "left" | "right";

interface TooltipProps {
  label: string;
  side?: TooltipSide;
  children: ReactNode;
}

export function Tooltip({ label, side = "top", children }: TooltipProps) {
  return (
    <span className="tooltip relative inline-flex" data-side={side}>
      {children}
      <span className="tooltip-bubble" aria-hidden="true">
        {label}
      </span>
    </span>
  );
}
