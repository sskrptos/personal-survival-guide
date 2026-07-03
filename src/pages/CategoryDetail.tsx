import { useMemo, useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { Plus, ArrowLeft, PackageSearch, Layers } from "lucide-react";
import { useDataStore } from "@/store/useDataStore";
import { PageHeader, EmptyState } from "@/components/layout/Layout";
import { Button } from "@/components/ui/Button";
import { ItemCard } from "@/components/item/ItemCard";
import { ItemForm, type ItemFormValues } from "@/components/item/ItemForm";
import { getIcon } from "@/lib/icons";
import { cn, STATUS_ORDER, STATUS_META } from "@/lib/utils";
import type { ItemStatus } from "@/types";

export function CategoryDetail() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const categories = useDataStore((s) => s.categories);
  const subcategories = useDataStore((s) => s.subcategories);
  const items = useDataStore((s) => s.items);
  const addItem = useDataStore((s) => s.addItem);

  const [filterSub, setFilterSub] = useState<string | "all">("all");
  const [filterStatus, setFilterStatus] = useState<ItemStatus | "all">("all");
  const [formOpen, setFormOpen] = useState(false);

  const category = categories.find((c) => c.id === id);

  const subs = useMemo(
    () => subcategories.filter((s) => s.parentId === id),
    [subcategories, id],
  );

  const filteredItems = useMemo(() => {
    let list = items.filter((it) => it.categoryId === id);
    if (filterSub !== "all") {
      list = list.filter((it) => it.subcategoryId === filterSub);
    }
    if (filterStatus !== "all") {
      list = list.filter((it) => it.status === filterStatus);
    }
    return list;
  }, [items, id, filterSub, filterStatus]);

  if (!category) {
    return (
      <EmptyState
        icon={<PackageSearch size={28} strokeWidth={1.5} />}
        title="分类不存在"
        description="该分类可能已被删除或链接有误。"
        action={
          <Link to="/categories">
            <Button variant="primary" size="md">
              返回分类列表
            </Button>
          </Link>
        }
      />
    );
  }

  const Icon = getIcon(category.icon);

  function handleSubmit(values: ItemFormValues) {
    const newItemId = addItem({
      ...values,
      subcategoryId: values.subcategoryId,
    });
    setFormOpen(false);
    navigate(`/item/${newItemId}`);
  }

  return (
    <>
      <Link
        to="/categories"
        className="inline-flex items-center gap-1.5 stamp text-ink-soft hover:text-forest-700 mb-4 transition-colors"
      >
        <ArrowLeft size={12} strokeWidth={2.4} />
        返回分类列表
      </Link>

      <PageHeader
        eyebrow={`CATEGORY · CAT-${String(category.order).padStart(2, "0")}`}
        title={category.name}
        description={`该分类下共有 ${filteredItems.length} 件物品，${subs.length} 个子分类。`}
        actions={
          <Button variant="primary" size="md" onClick={() => setFormOpen(true)}>
            <Plus size={16} strokeWidth={2.4} />
            添加物品
          </Button>
        }
      />

      {/* 分类图标横幅 */}
      <div
        className="mb-6 p-5 border border-ink/10 flex items-center gap-4"
        style={{
          backgroundColor: category.color + "12",
          borderColor: category.color + "40",
        }}
      >
        <div
          className="w-16 h-16 inline-flex items-center justify-center border-2"
          style={{
            backgroundColor: category.color + "20",
            borderColor: category.color,
            color: category.color,
          }}
        >
          <Icon size={32} strokeWidth={2.2} />
        </div>
        <div>
          <div className="stamp text-ink-soft">主分类</div>
          <div className="font-display text-2xl font-bold text-ink">
            {category.name}
          </div>
        </div>
      </div>

      {/* 筛选条 — 子分类 */}
      {subs.length > 0 && (
        <div className="mb-4">
          <div className="stamp text-ink-soft mb-2 inline-flex items-center gap-1.5">
            <Layers size={11} strokeWidth={2.2} />
            子分类筛选
          </div>
          <div className="flex flex-wrap gap-2">
            <FilterPill
              active={filterSub === "all"}
              onClick={() => setFilterSub("all")}
            >
              全部 · {items.filter((it) => it.categoryId === id).length}
            </FilterPill>
            {subs.map((sub) => {
              const count = items.filter(
                (it) => it.categoryId === id && it.subcategoryId === sub.id,
              ).length;
              return (
                <FilterPill
                  key={sub.id}
                  active={filterSub === sub.id}
                  onClick={() => setFilterSub(sub.id)}
                >
                  {sub.name} · {count}
                </FilterPill>
              );
            })}
          </div>
        </div>
      )}

      {/* 筛选条 — 状态 */}
      <div className="mb-6">
        <div className="stamp text-ink-soft mb-2">状态筛选</div>
        <div className="flex flex-wrap gap-2">
          <FilterPill
            active={filterStatus === "all"}
            onClick={() => setFilterStatus("all")}
          >
            全部状态
          </FilterPill>
          {STATUS_ORDER.map((s) => {
            const count = items.filter(
              (it) => it.categoryId === id && it.status === s,
            ).length;
            return (
              <FilterPill
                key={s}
                active={filterStatus === s}
                onClick={() => setFilterStatus(s)}
              >
                {STATUS_META[s].label} · {count}
              </FilterPill>
            );
          })}
        </div>
      </div>

      {/* 物品列表 */}
      {filteredItems.length === 0 ? (
        <EmptyState
          icon={<PackageSearch size={28} strokeWidth={1.5} />}
          title="暂无物品"
          description={
            subs.length === 0
              ? "该分类下还没有物品，也没有子分类。点击「添加物品」开始登记。"
              : "当前筛选条件下没有物品。试试切换筛选或添加新物品。"
          }
          action={
            <Button variant="primary" size="md" onClick={() => setFormOpen(true)}>
              <Plus size={16} strokeWidth={2.4} />
              添加物品
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredItems.map((it, idx) => (
            <ItemCard
              key={it.id}
              item={it}
              index={idx}
              categoryColor={category.color}
              categoryName={category.name}
            />
          ))}
        </div>
      )}

      <ItemForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSubmit={handleSubmit}
        defaultCategoryId={category.id}
      />
    </>
  );
}

function FilterPill({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "h-8 px-3 text-xs font-medium uppercase tracking-wider transition-colors border",
        active
          ? "bg-forest-700 text-paper-100 border-forest-800"
          : "bg-paper-100/60 text-ink-soft border-ink/15 hover:border-ink/35 hover:text-ink",
      )}
    >
      {children}
    </button>
  );
}
