import { useMemo } from "react";
import { Link } from "react-router-dom";
import { Plus, FolderOpen } from "lucide-react";
import { useDataStore } from "@/store/useDataStore";
import { PageHeader, EmptyState } from "@/components/layout/Layout";
import { Button } from "@/components/ui/Button";
import { CategoryCard } from "@/components/category/CategoryCard";

export function CategoriesOverview() {
  const categories = useDataStore((s) => s.categories);
  const subcategories = useDataStore((s) => s.subcategories);
  const items = useDataStore((s) => s.items);

  const counts = useMemo(() => {
    const itemMap: Record<string, number> = {};
    const subMap: Record<string, number> = {};
    for (const it of items) {
      itemMap[it.categoryId] = (itemMap[it.categoryId] || 0) + 1;
    }
    for (const sub of subcategories) {
      subMap[sub.parentId] = (subMap[sub.parentId] || 0) + 1;
    }
    return { itemMap, subMap };
  }, [items, subcategories]);

  const sorted = [...categories].sort((a, b) => a.order - b.order);

  return (
    <>
      <PageHeader
        eyebrow="FIELD LOG · CATEGORIES"
        title="物资分类"
        description="按主分类查看个人物资储备。点击「查看物品」进入分类详情，或「+ 添加」直接登记新物品。"
        actions={
          <Link to="/manage">
            <Button variant="outline" size="md">
              <Plus size={16} strokeWidth={2.4} />
              管理分类
            </Button>
          </Link>
        }
      />

      {sorted.length === 0 ? (
        <EmptyState
          icon={<FolderOpen size={28} strokeWidth={1.5} />}
          title="还没有任何分类"
          description="前往「管理」页面创建你的第一个主分类，开始整理个人物资。"
          action={
            <Link to="/manage">
              <Button variant="primary" size="md">
                去创建分类
              </Button>
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {sorted.map((cat, idx) => (
            <CategoryCard
              key={cat.id}
              category={cat}
              index={idx}
              itemCount={counts.itemMap[cat.id] || 0}
              subcategoryCount={counts.subMap[cat.id] || 0}
            />
          ))}
        </div>
      )}
    </>
  );
}
