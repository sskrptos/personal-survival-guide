import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface BadgeProps {
  children: ReactNode;
  className?: string;
  dot?: string; // tailwind bg-* 类
  variant?: "default" | "outline" | "solid";
}

export function Badge({
  children,
  className,
  dot,
  variant = "default",
}: BadgeProps) {
  return (
    <span
      className={cn(
        "tag-pill",
        variant === "default" && "bg-paper-200 text-ink border border-ink/10",
        variant === "outline" && "bg-transparent text-ink-soft border border-dashed border-ink/25",
        variant === "solid" && "bg-forest-700 text-paper-100 border border-forest-800",
        className,
      )}
    >
      {dot && <span className={cn("inline-block w-1.5 h-1.5 rounded-full", dot)} />}
      {children}
    </span>
  );
}
