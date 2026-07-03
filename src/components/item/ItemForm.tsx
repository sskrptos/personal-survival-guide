import { useState, useEffect, type FormEvent } from "react";
import { Package, Calendar, AlarmClock, Tag, FileText } from "lucide-react";
import type { Item, ItemImage, ItemStatus } from "@/types";
import { useDataStore } from "@/store/useDataStore";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { ImageUploader } from "./ImageUploader";
import { STATUS_META, STATUS_ORDER, cn } from "@/lib/utils";

export interface ItemFormValues {
  name: string;
  description: string;
  categoryId: string;
  subcategoryId: string | null;
  acquiredDate: string;
  expiryDate: string | null;
  status: ItemStatus;
  images: ItemImage[];
}

interface ItemFormProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (values: ItemFormValues) => void;
  initial?: Item | null;
  /** 预选分类（来自分类页"添加物品"） */
  defaultCategoryId?: string;
  defaultSubcategoryId?: string | null;
}

function toDateInput(iso: string | null | undefined): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function fromDateInput(s: string): string | null {
  if (!s) return null;
  const d = new Date(s + "T00:00:00");
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

export function ItemForm({
  open,
  onClose,
  onSubmit,
  initial,
  defaultCategoryId,
  defaultSubcategoryId,
}: ItemFormProps) {
  const categories = useDataStore((s) => s.categories);
  const subcategories = useDataStore((s) => s.subcategories);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [subcategoryId, setSubcategoryId] = useState<string | null>(null);
  const [acquiredDate, setAcquiredDate] = useState("");
  const [expiryDate, setExpiryDate] = useState("");
  const [status, setStatus] = useState<ItemStatus>("new");
  const [images, setImages] = useState<ItemImage[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // 重置/初始化表单
  useEffect(() => {
    if (!open) return;
    if (initial) {
      setName(initial.name);
      setDescription(initial.description);
      setCategoryId(initial.categoryId);
      setSubcategoryId(initial.subcategoryId);
      setAcquiredDate(toDateInput(initial.acquiredDate));
      setExpiryDate(toDateInput(initial.expiryDate));
      setStatus(initial.status);
      setImages(initial.images);
    } else {
      const catId = defaultCategoryId || categories[0]?.id || "";
      setName("");
      setDescription("");
      setCategoryId(catId);
      setSubcategoryId(defaultSubcategoryId ?? null);
      setAcquiredDate(toDateInput(new Date().toISOString()));
      setExpiryDate("");
      setStatus("new");
      setImages([]);
    }
    setErrors({});
  }, [open, initial, defaultCategoryId, defaultSubcategoryId, categories]);

  // 切换分类时清空子分类（如果不是当前分类下的）
  const currentSubs = subcategories.filter((s) => s.parentId === categoryId);
  useEffect(() => {
    if (subcategoryId && !currentSubs.some((s) => s.id === subcategoryId)) {
      setSubcategoryId(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [categoryId]);

  function validate(): boolean {
    const e: Record<string, string> = {};
    if (!name.trim()) e.name = "请输入物品名称";
    if (!categoryId) e.categoryId = "请选择主分类";
    if (!acquiredDate) e.acquiredDate = "请选择获取时间";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    onSubmit({
      name: name.trim(),
      description: description.trim(),
      categoryId,
      subcategoryId: subcategoryId || null,
      acquiredDate: fromDateInput(acquiredDate) || new Date().toISOString(),
      expiryDate: fromDateInput(expiryDate),
      status,
      images,
    });
  }

  const isEdit = !!initial;

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      title={isEdit ? "编辑物品" : "登记新物品"}
      subtitle={isEdit ? "EDIT ITEM" : "NEW ITEM"}
      footer={
        <>
          <Button variant="ghost" size="md" onClick={onClose} type="button">
            取消
          </Button>
          <Button variant="primary" size="md" type="submit" form="item-form">
            {isEdit ? "保存修改" : "添加物品"}
          </Button>
        </>
      }
    >
      <form id="item-form" onSubmit={handleSubmit} className="space-y-5">
        {/* 基本信息 */}
        <section>
          <SectionTitle icon={<FileText size={13} />}>基本信息</SectionTitle>
          <div className="space-y-4 mt-3">
            <Field label="物品名称" required error={errors.name}>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="如：冲锋衣、压缩饼干"
                className={inputCls(!!errors.name)}
                autoFocus
              />
            </Field>
            <Field label="描述">
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="物品的用途、规格、备注等"
                rows={2}
                className={inputCls(false) + " resize-none"}
              />
            </Field>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="主分类" required error={errors.categoryId}>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className={inputCls(!!errors.categoryId)}
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="子分类">
                <select
                  value={subcategoryId || ""}
                  onChange={(e) => setSubcategoryId(e.target.value || null)}
                  className={inputCls(false)}
                  disabled={currentSubs.length === 0}
                >
                  <option value="">— 不选 —</option>
                  {currentSubs.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
          </div>
        </section>

        <div className="dashed-divider" />

        {/* 状态 */}
        <section>
          <SectionTitle icon={<Tag size={13} />}>物品状态</SectionTitle>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-3">
            {STATUS_ORDER.map((s) => {
              const meta = STATUS_META[s];
              const active = status === s;
              return (
                <button
                  key={s}
                  type="button"
                  onClick={() => setStatus(s)}
                  className={cn(
                    "flex flex-col items-center gap-1.5 py-3 border-2 transition-all",
                    active
                      ? cn(meta.bg, meta.text, meta.border, "ring-2 ring-offset-1 ring-offset-paper-50")
                      : "bg-paper-100/50 text-ink-soft border-ink/10 hover:border-ink/25",
                  )}
                >
                  <span
                    className={cn(
                      "w-2 h-2 rounded-full",
                      active ? meta.dot : "bg-ink/30",
                    )}
                  />
                  <span className="text-xs font-medium">{meta.label}</span>
                </button>
              );
            })}
          </div>
        </section>

        <div className="dashed-divider" />

        {/* 时间 */}
        <section>
          <SectionTitle icon={<Calendar size={13} />}>时间信息</SectionTitle>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-3">
            <Field label="获取时间" required error={errors.acquiredDate}>
              <div className="relative">
                <Calendar
                  size={14}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-soft pointer-events-none"
                />
                <input
                  type="date"
                  value={acquiredDate}
                  onChange={(e) => setAcquiredDate(e.target.value)}
                  className={inputCls(!!errors.acquiredDate) + " pl-9"}
                />
              </div>
            </Field>
            <Field
              label="保质期 / 到期"
              hint={
                <span className="inline-flex items-center gap-1 text-tool-600">
                  <AlarmClock size={10} /> 选填，用于临期预警
                </span>
              }
            >
              <div className="relative">
                <AlarmClock
                  size={14}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-soft pointer-events-none"
                />
                <input
                  type="date"
                  value={expiryDate}
                  onChange={(e) => setExpiryDate(e.target.value)}
                  className={inputCls(false) + " pl-9"}
                />
              </div>
            </Field>
          </div>
        </section>

        <div className="dashed-divider" />

        {/* 图片 */}
        <section>
          <SectionTitle icon={<Package size={13} />}>物品照片</SectionTitle>
          <div className="mt-3">
            <ImageUploader images={images} onChange={setImages} />
          </div>
        </section>
      </form>
    </Modal>
  );
}

function inputCls(hasError: boolean): string {
  return cn(
    "w-full h-10 px-3 bg-paper-50 border text-sm text-ink placeholder:text-ink-soft/60",
    "focus:outline-none focus:ring-2 focus:ring-forest-700/30 focus:border-forest-700 transition-colors",
    hasError
      ? "border-ember-500 bg-ember-50/40"
      : "border-ink/15 hover:border-ink/30",
  );
}

function SectionTitle({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2 text-ink">
      <span className="w-6 h-6 inline-flex items-center justify-center bg-forest-700 text-paper-100">
        {icon}
      </span>
      <h3 className="font-display text-sm font-bold uppercase tracking-wider">
        {children}
      </h3>
    </div>
  );
}

function Field({
  label,
  required,
  error,
  hint,
  children,
}: {
  label: string;
  required?: boolean;
  error?: string;
  hint?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <div className="flex items-center justify-between mb-1.5">
        <span className="stamp text-ink-soft">
          {label}
          {required && <span className="text-ember-600 ml-1">*</span>}
        </span>
        {hint}
      </div>
      {children}
      {error && <p className="mt-1 text-xs text-ember-600">{error}</p>}
    </label>
  );
}
