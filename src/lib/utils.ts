import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { ExpiryStatus, ItemStatus } from "@/types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// ========== 日期相关 ==========

const MS_PER_DAY = 1000 * 60 * 60 * 24;

/** 今天 0 点的 ISO 时间 */
export function todayISO(): string {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d.toISOString();
}

/** 格式化为 YYYY.MM.DD */
export function formatDate(iso: string | null | undefined): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}.${m}.${day}`;
}

/** 距今天还有多少天（负数表示已过去） */
export function daysUntil(iso: string | null | undefined): number | null {
  if (!iso) return null;
  const target = new Date(iso);
  if (Number.isNaN(target.getTime())) return null;
  target.setHours(0, 0, 0, 0);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((target.getTime() - today.getTime()) / MS_PER_DAY);
}

/** 临期状态：已过期 / 7 天内到期 / 正常 / 无到期日 */
export function expiryStatus(iso: string | null | undefined): ExpiryStatus {
  const days = daysUntil(iso);
  if (days === null) return "none";
  if (days < 0) return "expired";
  if (days <= 7) return "soon";
  return "ok";
}

/** 相对时间描述，如「3 天后到期」「已过期 2 天」「无到期日」 */
export function expiryLabel(iso: string | null | undefined): string {
  const days = daysUntil(iso);
  if (days === null) return "无到期日";
  if (days === 0) return "今日到期";
  if (days > 0) return `${days} 天后到期`;
  return `已过期 ${Math.abs(days)} 天`;
}

// ========== 状态映射 ==========

interface StatusMeta {
  label: string;
  /** tailwind 文本颜色 */
  text: string;
  /** tailwind 背景色 */
  bg: string;
  /** tailwind 边框色 */
  border: string;
  /** 小圆点颜色 */
  dot: string;
}

export const STATUS_META: Record<ItemStatus, StatusMeta> = {
  new: {
    label: "全新",
    text: "text-forest-700",
    bg: "bg-forest-100",
    border: "border-forest-300",
    dot: "bg-forest-600",
  },
  in_use: {
    label: "使用中",
    text: "text-tool-600",
    bg: "bg-tool-400/15",
    border: "border-tool-400/40",
    dot: "bg-tool-500",
  },
  idle: {
    label: "闲置",
    text: "text-ink-soft",
    bg: "bg-paper-300/60",
    border: "border-ink/15",
    dot: "bg-ink-soft",
  },
  replace: {
    label: "需更换",
    text: "text-ember-700",
    bg: "bg-ember-100",
    border: "border-ember-300",
    dot: "bg-ember-500",
  },
};

export const STATUS_ORDER: ItemStatus[] = ["new", "in_use", "idle", "replace"];

interface ExpiryMeta {
  label: string;
  text: string;
  bg: string;
  border: string;
  dot: string;
}

export const EXPIRY_META: Record<ExpiryStatus, ExpiryMeta> = {
  expired: {
    label: "已过期",
    text: "text-ember-700",
    bg: "bg-ember-100",
    border: "border-ember-400",
    dot: "bg-ember-600",
  },
  soon: {
    label: "即将到期",
    text: "text-tool-600",
    bg: "bg-tool-400/15",
    border: "border-tool-400/50",
    dot: "bg-tool-500",
  },
  ok: {
    label: "在保质期",
    text: "text-forest-700",
    bg: "bg-forest-100",
    border: "border-forest-300",
    dot: "bg-forest-600",
  },
  none: {
    label: "无到期日",
    text: "text-ink-soft",
    bg: "bg-paper-300/40",
    border: "border-ink/10",
    dot: "bg-ink-soft",
  },
};

// ========== 编号生成 ==========

/** 生成物品编号 ITM-0001 */
export function formatItemCode(n: number): string {
  return `ITM-${String(n).padStart(4, "0")}`;
}

// ========== ID 生成 ==========

export function genId(prefix = "id"): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 8)}`;
}
