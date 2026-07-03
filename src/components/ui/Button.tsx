import { forwardRef, type ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "danger" | "outline" | "ghost" | "subtle" | "tool";
type Size = "sm" | "md" | "lg";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
}

const VARIANT_CLASSES: Record<Variant, string> = {
  primary:
    "bg-forest-700 text-paper-100 hover:bg-forest-800 border border-forest-800",
  danger:
    "bg-ember-500 text-paper-50 hover:bg-ember-600 border border-ember-700",
  tool: "bg-tool-500 text-paper-50 hover:bg-tool-600 border border-tool-600",
  outline:
    "bg-transparent text-ink border border-dashed border-ink/40 hover:border-forest-700 hover:text-forest-700 hover:bg-forest-50",
  ghost:
    "bg-transparent text-ink hover:bg-ink/5 border border-transparent",
  subtle:
    "bg-paper-200 text-ink border border-ink/10 hover:bg-paper-300 hover:border-ink/20",
};

const SIZE_CLASSES: Record<Size, string> = {
  sm: "h-8 px-3 text-xs gap-1.5",
  md: "h-10 px-4 text-sm gap-2",
  lg: "h-12 px-6 text-sm gap-2.5",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center font-sans font-medium tracking-tight uppercase",
          "transition-all duration-150 active:translate-y-px",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-700/40 focus-visible:ring-offset-1 focus-visible:ring-offset-paper-200",
          "disabled:opacity-50 disabled:cursor-not-allowed disabled:active:translate-y-0",
          VARIANT_CLASSES[variant],
          SIZE_CLASSES[size],
          className,
        )}
        {...props}
      />
    );
  },
);
Button.displayName = "Button";
