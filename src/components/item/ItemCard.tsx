import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Calendar, AlertTriangle, Clock, ImageOff } from "lucide-react";
import type { Item } from "@/types";
import { cn, formatDate, expiryStatus, expiryLabel, STATUS_META, EXPIRY_META } from "@/lib/utils";
import { getMainImage } from "@/lib/image";

interface ItemCardProps {
  item: Item;
  categoryColor: string;
  categoryName: string;
  index?: number;
}

export function ItemCard({ item, categoryColor, categoryName, index = 0 }: ItemCardProps) {
  const status = STATUS_META[item.status];
  const expStatus = expiryStatus(item.expiryDate);
  const expMeta = EXPIRY_META[expStatus];
  const isUrgent = expStatus === "expired" || expStatus === "soon";
  const img = getMainImage(item.images, item.name, categoryColor);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: Math.min(index * 0.04, 0.4) }}
    >
      <Link
        to={`/item/${item.id}`}
        className="group block bg-paper-50 border border-ink/10 shadow-card hover:shadow-lift hover:border-ink/20 transition-all duration-200 overflow-hidden"
      >
        {/* 图片区 */}
        <div className="relative aspect-[4/3] bg-paper-200 overflow-hidden">
          <img
            src={img}
            alt={item.name}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            onError={(e) => {
              const t = e.currentTarget;
              t.style.display = "none";
              t.parentElement!.innerHTML = `<div class="w-full h-full flex items-center justify-center text-ink-soft"><svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 8H3a1 1 0 0 0-1 1v9a1 1 0 0 0 1 1h18a1 1 0 0 0 1-1V9a1 1 0 0 0-1-1Z"/><circle cx="9" cy="13" r="2"/><path d="m19 11-3 3"/></svg></div>`;
            }}
          />
          {/* 顶部状态条 */}
          <div className="absolute top-0 left-0 right-0 flex items-center justify-between p-2.5">
            <span
              className={cn(
                "tag-pill border backdrop-blur-sm",
                status.bg,
                status.text,
                status.border,
              )}
            >
              <span className={cn("w-1.5 h-1.5 rounded-full", status.dot)} />
              {status.label}
            </span>
            {isUrgent && (
              <span
                className={cn(
                  "tag-pill border backdrop-blur-sm",
                  expMeta.bg,
                  expMeta.text,
                  expMeta.border,
                )}
              >
                <AlertTriangle size={11} strokeWidth={2.5} />
                {expMeta.label}
              </span>
            )}
          </div>
          {/* 编号 */}
          <div className="absolute bottom-2 left-2.5 stamp text-paper-100 bg-ink/55 px-1.5 py-0.5 backdrop-blur-sm">
            {item.itemCode}
          </div>
        </div>

        {/* 信息区 */}
        <div className="p-4">
          <div className="stamp text-ink-soft mb-1">{categoryName}</div>
          <h3 className="font-display text-lg font-bold text-ink leading-tight truncate group-hover:text-forest-700 transition-colors">
            {item.name}
          </h3>
          {item.description && (
            <p className="mt-1.5 text-xs text-ink-soft line-clamp-2 leading-relaxed">
              {item.description}
            </p>
          )}
          {/* 元数据 */}
          <div className="mt-3 pt-3 border-t border-dashed border-ink/15 flex items-center justify-between gap-2">
            <div className="inline-flex items-center gap-1.5 stamp text-ink-soft">
              <Calendar size={11} strokeWidth={2.2} />
              {formatDate(item.acquiredDate)}
            </div>
            <div
              className={cn(
                "inline-flex items-center gap-1.5 stamp",
                expStatus === "expired" && "text-ember-700",
                expStatus === "soon" && "text-tool-600",
              )}
            >
              <Clock size={11} strokeWidth={2.2} />
              {expiryLabel(item.expiryDate)}
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

/** 列表行形式 — 紧凑版 */
export function ItemRow({
  item,
  categoryColor,
  categoryName,
}: ItemCardProps) {
  const status = STATUS_META[item.status];
  const expStatus = expiryStatus(item.expiryDate);
  const img = getMainImage(item.images, item.name, categoryColor);

  return (
    <Link
      to={`/item/${item.id}`}
      className="group flex items-center gap-4 px-4 py-3 border border-ink/10 bg-paper-50 hover:bg-paper-100 hover:border-ink/20 transition-colors"
    >
      <div className="w-12 h-12 shrink-0 bg-paper-200 border border-ink/10 overflow-hidden">
        <img src={img} alt={item.name} className="w-full h-full object-cover" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="stamp text-ink-soft">{item.itemCode}</span>
          <span className="stamp text-ink-soft">·</span>
          <span className="stamp text-ink-soft">{categoryName}</span>
        </div>
        <div className="font-display text-base font-bold text-ink truncate group-hover:text-forest-700">
          {item.name}
        </div>
      </div>
      <div className="hidden sm:flex items-center gap-2">
        <span
          className={cn(
            "tag-pill border",
            status.bg,
            status.text,
            status.border,
          )}
        >
          <span className={cn("w-1.5 h-1.5 rounded-full", status.dot)} />
          {status.label}
        </span>
        {expStatus === "expired" && (
          <span className="tag-pill bg-ember-100 text-ember-700 border border-ember-300">
            已过期
          </span>
        )}
        {expStatus === "soon" && (
          <span className="tag-pill bg-tool-400/15 text-tool-600 border border-tool-400/50">
            即将到期
          </span>
        )}
      </div>
    </Link>
  );
}
