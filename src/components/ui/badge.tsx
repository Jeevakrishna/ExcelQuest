import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export type BadgeVariant =
  | "neutral"
  | "primary"
  | "accent"
  | "success"
  | "warning"
  | "danger"
  | "info"
  | "outline";

const variants: Record<BadgeVariant, string> = {
  neutral: "bg-surface-muted text-muted-foreground border-transparent",
  primary: "bg-primary/12 text-primary-strong border-primary/25",
  accent: "bg-accent/18 text-accent-foreground border-accent/30",
  success: "bg-success/12 text-success border-success/25",
  warning: "bg-warning/16 text-warning border-warning/30",
  danger: "bg-danger/12 text-danger border-danger/25",
  info: "bg-info/12 text-info border-info/25",
  outline: "bg-transparent text-foreground border-border",
};

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

export function Badge({ className, variant = "neutral", ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium",
        variants[variant],
        className,
      )}
      {...props}
    />
  );
}
