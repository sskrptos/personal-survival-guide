import { useEffect, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: ReactNode;
  subtitle?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  size?: "sm" | "md" | "lg" | "xl";
}

const SIZE_MAP = {
  sm: "max-w-md",
  md: "max-w-lg",
  lg: "max-w-2xl",
  xl: "max-w-4xl",
};

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
  size = "md",
}: ModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
        >
          <div
            className="absolute inset-0 bg-forest-900/55 backdrop-blur-sm"
            onClick={onClose}
            aria-hidden
          />
          <motion.div
            className={cn(
              "relative w-full bg-paper-50 border border-ink/15 shadow-lift",
              "flex flex-col max-h-[90vh]",
              SIZE_MAP[size],
            )}
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            role="dialog"
            aria-modal="true"
          >
            {/* 标题区 — 印章式 */}
            {(title || subtitle) && (
              <div className="flex items-start justify-between gap-4 px-6 pt-5 pb-4 border-b border-dashed border-ink/15">
                <div className="min-w-0">
                  {subtitle && (
                    <div className="stamp mb-1">{subtitle}</div>
                  )}
                  {title && (
                    <h2 className="font-display text-2xl font-bold text-ink leading-tight truncate">
                      {title}
                    </h2>
                  )}
                </div>
                <button
                  onClick={onClose}
                  className="shrink-0 w-9 h-9 inline-flex items-center justify-center text-ink-soft hover:text-ink hover:bg-ink/5 transition-colors"
                  aria-label="关闭"
                >
                  <X size={18} strokeWidth={2.5} />
                </button>
              </div>
            )}

            {/* 内容区 */}
            <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>

            {/* 底部操作区 */}
            {footer && (
              <div className="px-6 py-4 border-t border-dashed border-ink/15 bg-paper-100/60 flex items-center justify-end gap-2">
                {footer}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
