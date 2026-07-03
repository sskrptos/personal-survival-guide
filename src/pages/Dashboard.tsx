import { useMemo } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Package,
  FolderTree,
  AlertTriangle,
  Archive,
  ArrowRight,
  Plus,
  Clock,
  TrendingUp,
} from "lucide-react";
import { useDataStore } from "@/store/useDataStore";
import { PageHeader, EmptyState } from "@/components/layout/Layout";
import { Button } from "@/components/ui/Button";
import { ItemRow } from "@/components/item/ItemCard";
import { getIcon } from "@/lib/icons";
import {
  cn,
  formatDate,
  expiryStatus,
  expiryLabel,
  daysUntil,
} from "@/lib/utils";

interface DashboardProps {
  onQuickAdd: () => void;
}

export function Dashboard({ onQuickAdd }: DashboardProps) {
  const categories = useDataStore((s) => s.categories);
  const subcategories = useDataStore((s) => s.subcategories);
  const items = useDataStore((s) => s.items);

  // 在组件内计算统计，避免 store 方法返回新对象导致无限渲染
  const stats = useMemo(() => {
    let expiring = 0;
    let idle = 0;
    for (const it of items) {
      if (it.status === "idle") idle++;
      if (it.expiryDate) {
        const days = daysUntil(it.expiryDate);
        if (days !== null && days <= 7) expiring++;
      }
    }
    return {
      total: items.length,
      categoryCount: categories.length,
      expiring,
      idle,
    };
  }, [items, categories]);

  const { expiringItems, recentItems } = useMemo(() => {
    const expiring = items
      .filter((it) => {
        const st = expiryStatus(it.expiryDate);
        return st === "expired" || st === "soon";
      })
      .sort((a, b) => {
        const da = daysUntil(a.expiryDate) ?? 9999;
        const db = daysUntil(b.expiryDate) ?? 9999;
        return da - db;
      });
    const recent = [...items]
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      )
      .slice(0, 6);
    return { expiringItems: expiring, recentItems: recent };
  }, [items]);

  const itemCountByCat = useMemo(() => {
    const map: Record<string, number> = {};
    for (const it of items) map[it.categoryId] = (map[it.categoryId] || 0) + 1;
    return map;
  }, [items]);

  return (
    <>
      <PageHeader
        eyebrow="FIELD LOG · DASHBOARD"
        title="生存仪表盘"
        description="一览个人生存物资的全貌 — 物品总数、临期预警、最近登记与分类速达。"
        actions={
          <Button variant="primary" size="md" onClick={onQuickAdd}>
            <Plus size={16} strokeWidth={2.4} />
            登记新物品
          </Button>
        }
      />

      {/* 统计卡 */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-10">
        <StatCard
          icon={<Package size={18} strokeWidth={2.3} />}
          label="物品总数"
          value={stats.total}
          hint="TOTAL ITEMS"
          tone="forest"
        />
        <StatCard
          icon={<FolderTree size={18} strokeWidth={2.3} />}
          label="主分类"
          value={stats.categoryCount}
          hint="CATEGORIES"
          tone="paper"
        />
        <StatCard
          icon={<AlertTriangle size={18} strokeWidth={2.3} />}
          label="临期预警"
          value={stats.expiring}
          hint="EXPIRING SOON"
          tone="ember"
        />
        <StatCard
          icon={<Archive size={18} strokeWidth={2.3} />}
          label="闲置物品"
          value={stats.idle}
          hint="IDLE"
          tone="tool"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 左侧：临期 + 最近 */}
        <div className="lg:col-span-2 space-y-6">
          {/* 临期预警 */}
          <section className="field-card">
            <SectionHead
              icon={<AlertTriangle size={14} />}
              title="临期预警"
              sub="EXPIRY ALERT"
              tone="ember"
              right={
                expiringItems.length > 0 && (
                  <span className="stamp text-ember-600">
                    {expiringItems.length} 项需关注
                  </span>
                )
              }
            />
            <div className="p-4 pt-0">
              {expiringItems.length === 0 ? (
                <div className="py-8 text-center text-sm text-ink-soft">
                  <Clock size={28} strokeWidth={1.5} className="mx-auto mb-2 text-forest-500" />
                  暂无临期物品，物资状态良好。
                </div>
              ) : (
                <div className="space-y-2">
                  {expiringItems.slice(0, 5).map((it) => {
                    const cat = categories.find((c) => c.id === it.categoryId);
                    const exp = expiryStatus(it.expiryDate);
                    const days = daysUntil(it.expiryDate);
                    return (
                      <Link
                        key={it.id}
                        to={`/item/${it.id}`}
                        className="group flex items-center gap-3 p-3 border border-ink/10 bg-paper-100/40 hover:bg-paper-100 hover:border-ink/25 transition-colors"
                      >
                        <span
                          className={cn(
                            "w-1 self-stretch",
                            exp === "expired" ? "bg-ember-600" : "bg-tool-500",
                          )}
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 stamp text-ink-soft">
                            <span>{it.itemCode}</span>
                            <span>·</span>
                            <span>{cat?.name}</span>
                          </div>
                          <div className="font-display font-bold text-ink truncate group-hover:text-forest-700">
                            {it.name}
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <div
                            className={cn(
                              "font-mono text-sm font-bold",
                              exp === "expired" ? "text-ember-700" : "text-tool-600",
                            )}
                          >
                            {days !== null && days < 0
                              ? `过期 ${Math.abs(days)} 天`
                              : `${days} 天`}
                          </div>
                          <div className="stamp text-ink-soft">
                            {formatDate(it.expiryDate)}
                          </div>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          </section>

          {/* 最近添加 */}
          <section className="field-card">
            <SectionHead
              icon={<TrendingUp size={14} />}
              title="最近登记"
              sub="RECENT LOG"
              tone="forest"
              right={
                <Link
                  to="/categories"
                  className="stamp text-forest-700 hover:text-forest-800 inline-flex items-center gap-1"
                >
                  查看全部 <ArrowRight size={10} />
                </Link>
              }
            />
            <div className="p-4 pt-0 space-y-2">
              {recentItems.length === 0 ? (
                <div className="py-8 text-center text-sm text-ink-soft">
                  还没有登记物品，点击右上角「登记新物品」开始。
                </div>
              ) : (
                recentItems.map((it) => {
                  const cat = categories.find((c) => c.id === it.categoryId);
                  return (
                    <ItemRow
                      key={it.id}
                      item={it}
                      categoryColor={cat?.color || "#2d3a24"}
                      categoryName={cat?.name || "未分类"}
                    />
                  );
                })
              )}
            </div>
          </section>
        </div>

        {/* 右侧：分类速达 */}
        <aside className="space-y-6">
          <section className="field-card">
            <SectionHead
              icon={<FolderTree size={14} />}
              title="分类速达"
              sub="QUICK ACCESS"
              tone="forest"
            />
            <div className="p-3 pt-0 space-y-1">
              {categories.map((cat) => {
                const Icon = getIcon(cat.icon);
                const count = itemCountByCat[cat.id] || 0;
                const subCount = subcategories.filter(
                  (s) => s.parentId === cat.id,
                ).length;
                return (
                  <Link
                    key={cat.id}
                    to={`/category/${cat.id}`}
                    className="group flex items-center gap-3 p-3 border border-ink/10 bg-paper-100/40 hover:bg-paper-100 hover:border-ink/25 transition-colors"
                  >
                    <div
                      className="w-11 h-11 shrink-0 inline-flex items-center justify-center border-2"
                      style={{
                        backgroundColor: cat.color + "20",
                        borderColor: cat.color,
                        color: cat.color,
                      }}
                    >
                      <Icon size={20} strokeWidth={2.2} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="font-display text-lg font-bold text-ink leading-none">
                        {cat.name}
                      </div>
                      <div className="stamp text-ink-soft mt-1">
                        {count} 件 · {subCount} 子分类
                      </div>
                    </div>
                    <ArrowRight
                      size={16}
                      className="text-ink-soft group-hover:text-forest-700 group-hover:translate-x-0.5 transition-all"
                    />
                  </Link>
                );
              })}
              {categories.length === 0 && (
                <EmptyState
                  title="还没有分类"
                  description="前往「管理」创建第一个主分类。"
                  action={
                    <Link to="/manage">
                      <Button variant="outline" size="sm">
                        去创建
                      </Button>
                    </Link>
                  }
                />
              )}
            </div>
          </section>

          {/* 提示卡 */}
          <section className="bg-forest-800 text-paper-100 border border-forest-900 p-5">
            <div className="stamp text-ember-400 mb-2">FIELD NOTE</div>
            <h3 className="font-display text-lg font-bold leading-tight">
              把生存物资数字化，
              <br />
              让未雨绸缪成为习惯。
            </h3>
            <p className="mt-3 text-xs text-paper-300 leading-relaxed">
              所有数据存储于本机浏览器，不上传任何服务器。
              建议定期检查临期物品并补充储备。
            </p>
          </section>
        </aside>
      </div>
    </>
  );
}

function StatCard({
  icon,
  label,
  value,
  hint,
  tone,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  hint: string;
  tone: "forest" | "paper" | "ember" | "tool";
}) {
  const toneCls = {
    forest: "text-forest-700 bg-forest-100 border-forest-300",
    paper: "text-ink bg-paper-200 border-ink/15",
    ember: "text-ember-700 bg-ember-100 border-ember-300",
    tool: "text-tool-600 bg-tool-400/15 border-tool-400/40",
  }[tone];

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="relative bg-paper-50 border border-ink/10 shadow-card p-5 overflow-hidden"
    >
      <div className="flex items-start justify-between gap-2 mb-3">
        <div className={cn("w-10 h-10 inline-flex items-center justify-center border", toneCls)}>
          {icon}
        </div>
        <span className="stamp text-ink-soft">{hint}</span>
      </div>
      <div className="font-display text-4xl font-bold text-ink leading-none tabular-nums">
        {value}
      </div>
      <div className="mt-2 stamp text-ink-soft">{label}</div>
    </motion.div>
  );
}

function SectionHead({
  icon,
  title,
  sub,
  tone,
  right,
}: {
  icon: React.ReactNode;
  title: string;
  sub: string;
  tone: "forest" | "ember";
  right?: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-3 px-4 pt-4 pb-3 border-b border-dashed border-ink/15">
      <div className="flex items-center gap-2.5">
        <span
          className={cn(
            "w-7 h-7 inline-flex items-center justify-center text-paper-100",
            tone === "forest" ? "bg-forest-700" : "bg-ember-500",
          )}
        >
          {icon}
        </span>
        <div>
          <h2 className="font-display text-lg font-bold text-ink leading-none">
            {title}
          </h2>
          <div className="stamp text-ink-soft mt-1">{sub}</div>
        </div>
      </div>
      {right}
    </div>
  );
}
