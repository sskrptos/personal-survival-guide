import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Package, FolderTree } from "lucide-react";
import type { Category } from "@/types";
import { getIcon } from "@/lib/icons";

interface CategoryCardProps {
  category: Category;
  itemCount: number;
  subcategoryCount: number;
  index?: number;
}

export function CategoryCard({
  category,
  itemCount,
  subcategoryCount,
  index = 0,
}: CategoryCardProps) {
  const Icon = getIcon(category.icon);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: Math.min(index * 0.06, 0.5) }}
    >
      <div className="group relative bg-paper-50 border border-ink/10 shadow-card hover:shadow-lift transition-all duration-300 overflow-hidden">
        {/* 顶部色带 */}
        <div
          className="h-2"
          style={{ backgroundColor: category.color }}
        />

        <div className="p-6">
          {/* 图标 */}
          <div className="flex items-start justify-between gap-3">
            <div
              className="w-14 h-14 inline-flex items-center justify-center border-2 transition-transform group-hover:scale-105"
              style={{
                backgroundColor: category.color + "20",
                borderColor: category.color,
                color: category.color,
              }}
            >
              <Icon size={28} strokeWidth={2.2} />
            </div>
            <span className="stamp text-ink-soft">CAT-{String(category.order).padStart(2, "0")}</span>
          </div>

          {/* 名称 */}
          <h3 className="mt-4 font-display text-3xl font-bold text-ink leading-none">
            {category.name}
          </h3>

          {/* 统计 */}
          <div className="mt-3 flex items-center gap-4 stamp text-ink-soft">
            <span className="inline-flex items-center gap-1.5">
              <Package size={11} strokeWidth={2.2} />
              {itemCount} 件物品
            </span>
            <span className="inline-flex items-center gap-1.5">
              <FolderTree size={11} strokeWidth={2.2} />
              {subcategoryCount} 子分类
            </span>
          </div>

          {/* 操作 */}
          <div className="mt-5 pt-4 border-t border-dashed border-ink/15 flex items-center gap-2">
            <Link
              to={`/category/${category.id}`}
              className="flex-1 inline-flex items-center justify-center gap-2 h-11 bg-forest-700 text-paper-100 hover:bg-forest-800 border border-forest-800 transition-colors text-sm font-medium uppercase tracking-wider"
            >
              查看物品
              <ArrowRight size={16} strokeWidth={2.4} className="transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link
              to={`/item/new?category=${category.id}`}
              className="inline-flex items-center justify-center h-11 px-4 bg-transparent text-ink border border-dashed border-ink/30 hover:border-forest-700 hover:text-forest-700 transition-colors text-sm font-medium uppercase tracking-wider"
            >
              + 添加
            </Link>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
