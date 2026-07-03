import { useState, useEffect, type FormEvent } from "react";
import { Check } from "lucide-react";
import type { Category } from "@/types";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { ICON_OPTIONS, COLOR_OPTIONS } from "@/lib/icons";
import { cn } from "@/lib/utils";

interface CategoryFormProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: { name: string; icon: string; color: string }) => void;
  initial?: Category | null;
}

export function CategoryForm({ open, onClose, onSubmit, initial }: CategoryFormProps) {
  const [name, setName] = useState("");
  const [icon, setIcon] = useState("Shirt");
  const [color, setColor] = useState("#2d3a24");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    if (initial) {
      setName(initial.name);
      setIcon(initial.icon);
      setColor(initial.color);
    } else {
      setName("");
      setIcon(ICON_OPTIONS[0].name);
      setColor(COLOR_OPTIONS[0].value);
    }
    setError("");
  }, [open, initial]);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      setError("请输入分类名称");
      return;
    }
    onSubmit({ name: name.trim(), icon, color });
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="md"
      title={initial ? "编辑分类" : "新建分类"}
      subtitle={initial ? "EDIT CATEGORY" : "NEW CATEGORY"}
      footer={
        <>
          <Button variant="ghost" size="md" onClick={onClose} type="button">
            取消
          </Button>
          <Button variant="primary" size="md" type="submit" form="cat-form">
            {initial ? "保存" : "创建"}
          </Button>
        </>
      }
    >
      <form id="cat-form" onSubmit={handleSubmit} className="space-y-5">
        {/* 名称 */}
        <label className="block">
          <div className="stamp text-ink-soft mb-1.5">分类名称 *</div>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="如：衣、食、住、行"
            autoFocus
            className={cn(
              "w-full h-10 px-3 bg-paper-50 border text-sm text-ink placeholder:text-ink-soft/60",
              "focus:outline-none focus:ring-2 focus:ring-forest-700/30 focus:border-forest-700 transition-colors",
              error
                ? "border-ember-500 bg-ember-50/40"
                : "border-ink/15 hover:border-ink/30",
            )}
          />
          {error && <p className="mt-1 text-xs text-ember-600">{error}</p>}
        </label>

        {/* 图标选择 */}
        <div>
          <div className="stamp text-ink-soft mb-2">选择图标</div>
          <div className="grid grid-cols-6 sm:grid-cols-9 gap-1.5">
            {ICON_OPTIONS.map((opt) => {
              const active = icon === opt.name;
              return (
                <button
                  key={opt.name}
                  type="button"
                  onClick={() => setIcon(opt.name)}
                  title={opt.label}
                  className={cn(
                    "aspect-square inline-flex items-center justify-center border-2 transition-all",
                    active
                      ? "bg-forest-700 text-paper-100 border-forest-800"
                      : "bg-paper-100/50 text-ink-soft border-ink/10 hover:border-ink/30 hover:text-ink",
                  )}
                >
                  <opt.icon size={18} strokeWidth={2.2} />
                </button>
              );
            })}
          </div>
        </div>

        {/* 颜色选择 */}
        <div>
          <div className="stamp text-ink-soft mb-2">选择颜色</div>
          <div className="flex flex-wrap gap-2">
            {COLOR_OPTIONS.map((opt) => {
              const active = color === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setColor(opt.value)}
                  title={opt.name}
                  className={cn(
                    "w-10 h-10 border-2 inline-flex items-center justify-center transition-all",
                    active
                      ? "border-ink scale-110 shadow-stamp"
                      : "border-ink/10 hover:border-ink/40",
                  )}
                  style={{ backgroundColor: opt.value }}
                >
                  {active && (
                    <Check size={16} strokeWidth={3} className="text-paper-100" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* 预览 */}
        <div className="pt-3 border-t border-dashed border-ink/15">
          <div className="stamp text-ink-soft mb-2">预览</div>
          <div className="inline-flex items-center gap-3 px-4 py-3 bg-paper-100/60 border border-ink/10">
            <div
              className="w-10 h-10 inline-flex items-center justify-center border-2"
              style={{
                backgroundColor: color + "20",
                borderColor: color,
                color: color,
              }}
            >
              {(() => {
                const I = ICON_OPTIONS.find((o) => o.name === icon)?.icon;
                return I ? <I size={22} strokeWidth={2.2} /> : null;
              })()}
            </div>
            <span className="font-display text-2xl font-bold text-ink">
              {name || "分类名"}
            </span>
          </div>
        </div>
      </form>
    </Modal>
  );
}
