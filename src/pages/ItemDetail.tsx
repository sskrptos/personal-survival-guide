import { useState, useMemo } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Pencil,
  Trash2,
  RefreshCw,
  Calendar,
  AlarmClock,
  Tag,
  FolderTree,
  FileText,
  Package,
} from "lucide-react";
import { useDataStore } from "@/store/useDataStore";
import { EmptyState } from "@/components/layout/Layout";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { ImageGallery } from "@/components/item/ImageGallery";
import { ItemForm, type ItemFormValues } from "@/components/item/ItemForm";
import { ItemCard } from "@/components/item/ItemCard";
import { getIcon } from "@/lib/icons";
import {
  cn,
  formatDate,
  expiryStatus,
  expiryLabel,
  daysUntil,
  STATUS_META,
  STATUS_ORDER,
  EXPIRY_META,
} from "@/lib/utils";
import type { ItemStatus } from "@/types";

export function ItemDetail() {
  const { id = "" } = useParams();
  const navigate = useNavigate();

  const items = useDataStore((s) => s.items);
  const categories = useDataStore((s) => s.categories);
  const subcategories = useDataStore((s) => s.subcategories);
  const updateItem = useDataStore((s) => s.updateItem);
  const deleteItem = useDataStore((s) => s.deleteItem);

  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const item = items.find((it) => it.id === id);
  const category = item ? categories.find((c) => c.id === item.categoryId) : null;
  const subcategory = item && item.subcategoryId
    ? subcategories.find((s) => s.id === item.subcategoryId)
    : null;

  // 同分类相关物品
  const related = useMemo(() => {
    if (!item) return [];
    return items
      .filter((it) => it.categoryId === item.categoryId && it.id !== item.id)
      .slice(0, 4);
  }, [items, item]);

  if (!item || !category) {
    return (
      <EmptyState
        icon={<Package size={28} strokeWidth={1.5} />}
        title="物品不存在"
        description="该物品可能已被删除或链接有误。"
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

  const status = STATUS_META[item.status];
  const expStatus = expiryStatus(item.expiryDate);
  const expMeta = EXPIRY_META[expStatus];
  const Icon = getIcon(category.icon);

  function handleEdit(values: ItemFormValues) {
    updateItem(item!.id, values);
    setEditOpen(false);
  }

  function handleDelete() {
    deleteItem(item!.id);
    navigate(`/category/${item!.categoryId}`);
  }

  function cycleStatus() {
    const idx = STATUS_ORDER.indexOf(item!.status);
    const next = STATUS_ORDER[(idx + 1) % STATUS_ORDER.length];
    updateItem(item!.id, { status: next });
  }

  return (
    <>
      <Link
        to={`/category/${category.id}`}
        className="inline-flex items-center gap-1.5 stamp text-ink-soft hover:text-forest-700 mb-4 transition-colors"
      >
        <ArrowLeft size={12} strokeWidth={2.4} />
        返回 {category.name}
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* 左：图片画廊 */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="lg:col-span-2"
        >
          <ImageGallery
            images={item.images}
            fallbackName={item.name}
            fallbackColor={category.color}
            editable
            onImagesChange={(images) => updateItem(item.id, { images })}
          />
        </motion.div>

        {/* 右：信息 */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.08 }}
          className="lg:col-span-3"
        >
          <div className="field-card p-6">
            {/* 编号 + 状态 */}
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className="stamp text-ink-soft">{item.itemCode}</span>
              <span className="stamp text-ink-soft">·</span>
              <span className={cn("tag-pill border", status.bg, status.text, status.border)}>
                <span className={cn("w-1.5 h-1.5 rounded-full", status.dot)} />
                {status.label}
              </span>
              {(expStatus === "expired" || expStatus === "soon") && (
                <span className={cn("tag-pill border", expMeta.bg, expMeta.text, expMeta.border)}>
                  {expMeta.label}
                </span>
              )}
            </div>

            {/* 名称 */}
            <h1 className="font-display text-4xl font-bold text-ink leading-tight">
              {item.name}
            </h1>

            {/* 描述 */}
            {item.description && (
              <p className="mt-3 text-sm text-ink-soft leading-relaxed">
                {item.description}
              </p>
            )}

            {/* 元数据网格 */}
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <MetaItem
                icon={<FolderTree size={14} />}
                label="所属分类"
                value={
                  <Link
                    to={`/category/${category.id}`}
                    className="inline-flex items-center gap-2 hover:text-forest-700"
                  >
                    <span
                      className="w-4 h-4 inline-flex items-center justify-center border"
                      style={{
                        backgroundColor: category.color + "20",
                        borderColor: category.color,
                        color: category.color,
                      }}
                    >
                      <Icon size={10} strokeWidth={2.5} />
                    </span>
                    {category.name}
                  </Link>
                }
              />
              {subcategory && (
                <MetaItem
                  icon={<Tag size={14} />}
                  label="子分类"
                  value={subcategory.name}
                />
              )}
              <MetaItem
                icon={<Calendar size={14} />}
                label="获取时间"
                value={formatDate(item.acquiredDate)}
              />
              <MetaItem
                icon={<AlarmClock size={14} />}
                label="保质期 / 到期"
                value={
                  <span
                    className={cn(
                      expStatus === "expired" && "text-ember-700 font-bold",
                      expStatus === "soon" && "text-tool-600 font-bold",
                    )}
                  >
                    {formatDate(item.expiryDate)}
                    {item.expiryDate && (
                      <span className="stamp ml-1.5">
                        ({expiryLabel(item.expiryDate)})
                      </span>
                    )}
                  </span>
                }
              />
              <MetaItem
                icon={<FileText size={14} />}
                label="登记时间"
                value={formatDate(item.createdAt)}
              />
              <MetaItem
                icon={<RefreshCw size={14} />}
                label="更新时间"
                value={formatDate(item.updatedAt)}
              />
            </div>

            {/* 操作按钮 */}
            <div className="mt-6 pt-5 border-t border-dashed border-ink/15 flex flex-wrap items-center gap-2">
              <Button variant="primary" size="md" onClick={() => setEditOpen(true)}>
                <Pencil size={15} strokeWidth={2.4} />
                编辑
              </Button>
              <Button variant="outline" size="md" onClick={cycleStatus}>
                <RefreshCw size={15} strokeWidth={2.4} />
                切换状态
              </Button>
              <Button
                variant="danger"
                size="md"
                onClick={() => setDeleteOpen(true)}
                className="ml-auto"
              >
                <Trash2 size={15} strokeWidth={2.4} />
                删除
              </Button>
            </div>
          </div>

          {/* 状态切换提示 */}
          <div className="mt-3 stamp text-ink-soft text-center">
            点击「切换状态」可循环：{STATUS_ORDER.map((s) => STATUS_META[s].label).join(" → ")}
          </div>
        </motion.div>
      </div>

      {/* 相关物品 */}
      {related.length > 0 && (
        <section className="mt-12">
          <div className="flex items-center gap-2 mb-4">
            <span className="w-7 h-7 inline-flex items-center justify-center bg-forest-700 text-paper-100">
              <Package size={14} />
            </span>
            <div>
              <h2 className="font-display text-lg font-bold text-ink leading-none">
                同分类物品
              </h2>
              <div className="stamp text-ink-soft mt-1">RELATED IN {category.name.toUpperCase()}</div>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {related.map((it, idx) => (
              <ItemCard
                key={it.id}
                item={it}
                index={idx}
                categoryColor={category.color}
                categoryName={category.name}
              />
            ))}
          </div>
        </section>
      )}

      <ItemForm
        open={editOpen}
        onClose={() => setEditOpen(false)}
        onSubmit={handleEdit}
        initial={item}
      />
      <ConfirmDialog
        open={deleteOpen}
        title="删除物品"
        message={`确定要删除「${item.name}」吗？此操作无法撤销，物品的所有信息与照片将被永久移除。`}
        confirmLabel="确认删除"
        onCancel={() => setDeleteOpen(false)}
        onConfirm={handleDelete}
      />
    </>
  );
}

function MetaItem({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div className="flex items-start gap-3 p-3 bg-paper-100/50 border border-ink/8">
      <span className="shrink-0 w-7 h-7 inline-flex items-center justify-center bg-paper-200 text-ink-soft border border-ink/10">
        {icon}
      </span>
      <div className="min-w-0 flex-1">
        <div className="stamp text-ink-soft mb-0.5">{label}</div>
        <div className="text-sm text-ink font-medium">{value}</div>
      </div>
    </div>
  );
}
