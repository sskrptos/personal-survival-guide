import { type ReactNode } from "react";
import { Header } from "./Header";

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 container max-w-7xl px-4 sm:px-6 py-8">
        {children}
      </main>
      <footer className="border-t border-dashed border-ink/15 mt-12">
        <div className="container max-w-7xl px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
          <div className="stamp text-ink-soft">
            © {new Date().getFullYear()} · 个人生存指南 · LOCAL EDITION
          </div>
          <div className="stamp text-ink-soft">
            所有数据存储于本机浏览器，请勿在多设备间同步
          </div>
        </div>
      </footer>
    </div>
  );
}

/** 页面标题区 — 各页面顶部统一使用 */
export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
      <div className="min-w-0">
        {eyebrow && (
          <div className="stamp text-ember-600 mb-2">{eyebrow}</div>
        )}
        <h1 className="font-display text-4xl sm:text-5xl font-bold text-ink leading-none tracking-tight">
          {title}
        </h1>
        {description && (
          <p className="mt-3 text-sm text-ink-soft max-w-2xl leading-relaxed">
            {description}
          </p>
        )}
      </div>
      {actions && <div className="flex items-center gap-2 shrink-0">{actions}</div>}
    </div>
  );
}

/** 空状态 */
export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="border border-dashed border-ink/20 bg-paper-50/50 py-16 px-6 text-center">
      <div className="inline-flex items-center justify-center w-14 h-14 bg-paper-200 text-ink-soft border border-ink/10 mb-4">
        {icon}
      </div>
      <h3 className="font-display text-xl font-bold text-ink">{title}</h3>
      {description && (
        <p className="mt-2 text-sm text-ink-soft max-w-md mx-auto">
          {description}
        </p>
      )}
      {action && <div className="mt-5 inline-flex">{action}</div>}
    </div>
  );
}
