import { useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus,
  Pencil,
  Trash2,
  ChevronDown,
  FolderPlus,
  Package,
  Check,
  X,
} from "lucide-react";
import { useDataStore } from "@/store/useDataStore";
import { PageHeader, EmptyState } from "@/components/layout/Layout";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { CategoryForm } from "@/components/category/CategoryForm";
import { getIcon } from "@/lib/icons";
import { cn } from "@/lib/utils";
import type { Category } from "@/types";

export function CategoryManage() {
  const categories = useDataStore((s) => s.categories);
  const subcategories = useDataStore((s) => s.subcategories);
  const items = useDataStore((s) => s.items);
  const addSubcategory = useDataStore((s) => s.addSubcategory);
  const updateSubcategory = useDataStore((s) => s.updateSubcategory);
  const deleteSubcategory = useDataStore((s) => s.deleteSubcategory);
  const deleteCategory = useDataStore((s) => s.deleteCategory);

  const [expanded, setExpanded] = useState<Set<string>>(
    new Set(categories.map((c) => c.id)),
  );
  const [catFormOpen, setCatFormOpen] = useState(false);
  const [editingCat, setEditingCat] = useState<Category | null>(null);
  const [deleteCat, setDeleteCat] = useState<Category | null>(null);
  const [deleteSub, setDeleteSub] = useState<{ id: string; name: string } | null>(null);

  // 子分类编辑态
  const [editingSub, setEditingSub] = useState<string | null>(null);
  const [editingSubValue, setEditingSubValue] = useState("");
  // 子分类新增态
  const [addingSubTo, setAddingSubTo] = useState<string | null>(null);
  const [newSubName, setNewSubName] = useState("");

  const addCategory = useDataStore((s) => s.addCategory);
  const updateCategory = useDataStore((s) => s.updateCategory);

  function toggleExpand(id: string) {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function handleCatSubmit(data: { name: string; icon: string; color: string }) {
    if (editingCat) {
      updateCategory(editingCat.id, data);
    } else {
      addCategory(data);
    }
    setCatFormOpen(false);
    setEditingCat(null);
  }

  function handleAddSub(parentId: string) {
    if (!newSubName.trim()) return;
    addSubcategory(newSubName.trim(), parentId);
    setNewSubName("");
    setAddingSubTo(null);
  }

  function handleUpdateSub(id: string) {
    if (!editingSubValue.trim()) return;
    updateSubcategory(id, editingSubValue.trim());
    setEditingSub(null);
    setEditingSubValue("");
  }

  function confirmDeleteCat() {
    if (!deleteCat) return;
    deleteCategory(deleteCat.id);
    setDeleteCat(null);
  }
  function confirmDeleteSub() {
    if (!deleteSub) return;
    deleteSubcategory(deleteSub.id);
    setDeleteSub(null);
  }

  const sorted = [...categories].sort((a, b) => a.order - b.order);

  return (
    <>
      <PageHeader
        eyebrow="FIELD LOG · MANAGE"
        title="分类管理"
        description="管理主分类与子分类的创建、编辑、删除。删除主分类将同时移除其下所有子分类与物品。"
        actions={
          <Button
            variant="primary"
            size="md"
            onClick={() => {
              setEditingCat(null);
              setCatFormOpen(true);
            }}
          >
            <Plus size={16} strokeWidth={2.4} />
            新建主分类
          </Button>
        }
      />

      {sorted.length === 0 ? (
        <EmptyState
          icon={<FolderPlus size={28} strokeWidth={1.5} />}
          title="还没有任何分类"
          description="创建你的第一个主分类，开始整理个人物资。"
          action={
            <Button
              variant="primary"
              size="md"
              onClick={() => {
                setEditingCat(null);
                setCatFormOpen(true);
              }}
            >
              <Plus size={16} strokeWidth={2.4} />
              新建主分类
            </Button>
          }
        />
      ) : (
        <div className="space-y-3">
          {sorted.map((cat) => {
            const Icon = getIcon(cat.icon);
            const subs = subcategories.filter((s) => s.parentId === cat.id);
            const itemCount = items.filter((it) => it.categoryId === cat.id).length;
            const isExpanded = expanded.has(cat.id);
            return (
              <motion.div
                key={cat.id}
                layout
                className="field-card overflow-hidden"
              >
                {/* 主分类行 */}
                <div className="flex items-center gap-3 p-4">
                  {/* 展开按钮 */}
                  <button
                    onClick={() => toggleExpand(cat.id)}
                    className="shrink-0 w-8 h-8 inline-flex items-center justify-center text-ink-soft hover:bg-ink/5 transition-colors"
                    aria-label={isExpanded ? "收起" : "展开"}
                  >
                    <ChevronDown
                      size={18}
                      className={cn(
                        "transition-transform",
                        isExpanded ? "rotate-0" : "-rotate-90",
                      )}
                    />
                  </button>

                  {/* 图标 */}
                  <div
                    className="shrink-0 w-11 h-11 inline-flex items-center justify-center border-2"
                    style={{
                      backgroundColor: cat.color + "20",
                      borderColor: cat.color,
                      color: cat.color,
                    }}
                  >
                    <Icon size={20} strokeWidth={2.2} />
                  </div>

                  {/* 名称与统计 */}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-display text-xl font-bold text-ink">
                        {cat.name}
                      </h3>
                      <span className="stamp text-ink-soft">
                        CAT-{String(cat.order).padStart(2, "0")}
                      </span>
                    </div>
                    <div className="stamp text-ink-soft mt-0.5">
                      {itemCount} 件物品 · {subs.length} 个子分类
                    </div>
                  </div>

                  {/* 操作 */}
                  <div className="flex items-center gap-1.5 shrink-0">
                    <Link
                      to={`/category/${cat.id}`}
                      className="h-9 px-3 inline-flex items-center justify-center text-xs font-medium uppercase tracking-wider text-ink-soft hover:text-forest-700 border border-ink/15 hover:border-forest-700 transition-colors"
                    >
                      <Package size={13} strokeWidth={2.2} className="mr-1.5" />
                      查看
                    </Link>
                    <button
                      onClick={() => {
                        setEditingCat(cat);
                        setCatFormOpen(true);
                      }}
                      className="w-9 h-9 inline-flex items-center justify-center text-ink-soft hover:text-forest-700 hover:bg-forest-50 border border-ink/15 hover:border-forest-700 transition-colors"
                      aria-label="编辑"
                    >
                      <Pencil size={14} strokeWidth={2.3} />
                    </button>
                    <button
                      onClick={() => setDeleteCat(cat)}
                      className="w-9 h-9 inline-flex items-center justify-center text-ink-soft hover:text-ember-700 hover:bg-ember-50 border border-ink/15 hover:border-ember-500 transition-colors"
                      aria-label="删除"
                    >
                      <Trash2 size={14} strokeWidth={2.3} />
                    </button>
                  </div>
                </div>

                {/* 子分类区 */}
                <AnimatePresence initial={false}>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden border-t border-dashed border-ink/15"
                    >
                      <div className="p-4 bg-paper-100/40">
                        <div className="flex items-center justify-between mb-3">
                          <div className="stamp text-ink-soft">子分类</div>
                          <button
                            onClick={() => {
                              setAddingSubTo(cat.id);
                              setNewSubName("");
                            }}
                            className="inline-flex items-center gap-1.5 stamp text-forest-700 hover:text-forest-800"
                          >
                            <Plus size={12} strokeWidth={2.4} />
                            添加子分类
                          </button>
                        </div>

                        {subs.length === 0 && !addingSubTo && (
                          <div className="text-sm text-ink-soft py-2">
                            暂无子分类
                          </div>
                        )}

                        <div className="flex flex-wrap gap-2">
                          {subs.map((sub) => {
                            const subCount = items.filter(
                              (it) => it.subcategoryId === sub.id,
                            ).length;
                            const isEditing = editingSub === sub.id;
                            return (
                              <div
                                key={sub.id}
                                className="group inline-flex items-center gap-2 bg-paper-50 border border-ink/15 hover:border-ink/30 transition-colors"
                              >
                                {isEditing ? (
                                  <>
                                    <input
                                      autoFocus
                                      value={editingSubValue}
                                      onChange={(e) =>
                                        setEditingSubValue(e.target.value)
                                      }
                                      onKeyDown={(e) => {
                                        if (e.key === "Enter") handleUpdateSub(sub.id);
                                        if (e.key === "Escape") setEditingSub(null);
                                      }}
                                      className="h-8 px-2 bg-transparent text-sm focus:outline-none w-24"
                                    />
                                    <button
                                      onClick={() => handleUpdateSub(sub.id)}
                                      className="w-7 h-7 inline-flex items-center justify-center text-forest-700 hover:bg-forest-50"
                                    >
                                      <Check size={13} strokeWidth={2.4} />
                                    </button>
                                    <button
                                      onClick={() => setEditingSub(null)}
                                      className="w-7 h-7 inline-flex items-center justify-center text-ink-soft hover:bg-ink/5"
                                    >
                                      <X size={13} strokeWidth={2.4} />
                                    </button>
                                  </>
                                ) : (
                                  <>
                                    <span className="px-3 py-1.5 text-sm font-medium text-ink">
                                      {sub.name}
                                    </span>
                                    <span className="stamp text-ink-soft pr-1">
                                      {subCount}
                                    </span>
                                    <button
                                      onClick={() => {
                                        setEditingSub(sub.id);
                                        setEditingSubValue(sub.name);
                                      }}
                                      className="w-7 h-7 inline-flex items-center justify-center text-ink-soft opacity-0 group-hover:opacity-100 hover:text-forest-700 transition-all"
                                    >
                                      <Pencil size={11} strokeWidth={2.3} />
                                    </button>
                                    <button
                                      onClick={() =>
                                        setDeleteSub({ id: sub.id, name: sub.name })
                                      }
                                      className="w-7 h-7 inline-flex items-center justify-center text-ink-soft opacity-0 group-hover:opacity-100 hover:text-ember-700 transition-all mr-1"
                                    >
                                      <Trash2 size={11} strokeWidth={2.3} />
                                    </button>
                                  </>
                                )}
                              </div>
                            );
                          })}

                          {/* 添加子分类输入 */}
                          {addingSubTo === cat.id && (
                            <div className="inline-flex items-center gap-2 bg-paper-50 border border-forest-500">
                              <input
                                autoFocus
                                value={newSubName}
                                onChange={(e) => setNewSubName(e.target.value)}
                                onKeyDown={(e) => {
                                  if (e.key === "Enter") handleAddSub(cat.id);
                                  if (e.key === "Escape") setAddingSubTo(null);
                                }}
                                placeholder="子分类名称"
                                className="h-8 px-2 bg-transparent text-sm focus:outline-none w-28"
                              />
                              <button
                                onClick={() => handleAddSub(cat.id)}
                                className="w-7 h-7 inline-flex items-center justify-center text-forest-700 hover:bg-forest-50"
                              >
                                <Check size={13} strokeWidth={2.4} />
                              </button>
                              <button
                                onClick={() => setAddingSubTo(null)}
                                className="w-7 h-7 inline-flex items-center justify-center text-ink-soft hover:bg-ink/5 mr-1"
                              >
                                <X size={13} strokeWidth={2.4} />
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>
      )}

      <CategoryForm
        open={catFormOpen}
        onClose={() => {
          setCatFormOpen(false);
          setEditingCat(null);
        }}
        onSubmit={handleCatSubmit}
        initial={editingCat}
      />

      <ConfirmDialog
        open={!!deleteCat}
        title="删除主分类"
        message={`确定要删除分类「${deleteCat?.name}」吗？该分类下的所有子分类与物品将一并被删除，此操作无法撤销。`}
        confirmLabel="确认删除"
        onCancel={() => setDeleteCat(null)}
        onConfirm={confirmDeleteCat}
      />
      <ConfirmDialog
        open={!!deleteSub}
        title="删除子分类"
        message={`确定要删除子分类「${deleteSub?.name}」吗？该子分类下的物品将被保留，但会失去子分类归属。`}
        confirmLabel="确认删除"
        onCancel={() => setDeleteSub(null)}
        onConfirm={confirmDeleteSub}
      />
    </>
  );
}
