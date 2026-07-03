import { useRef, useState, type DragEvent, type ChangeEvent } from "react";
import { UploadCloud, X, Star, ImagePlus } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import type { ItemImage } from "@/types";
import { cn, genId } from "@/lib/utils";
import { compressImage } from "@/lib/image";

interface ImageUploaderProps {
  images: ItemImage[];
  onChange: (images: ItemImage[]) => void;
}

export function ImageUploader({ images, onChange }: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleFiles(files: FileList | File[]) {
    const arr = Array.from(files).filter((f) => f.type.startsWith("image/"));
    if (arr.length === 0) return;
    setLoading(true);
    try {
      const newImages: ItemImage[] = [];
      for (const file of arr) {
        const data = await compressImage(file);
        newImages.push({
          id: genId("img"),
          data,
          isMain: false,
        });
      }
      // 若当前没有主图，自动把第一张设为主图
      const hasMain = images.some((i) => i.isMain);
      if (!hasMain && newImages.length > 0) {
        newImages[0].isMain = true;
      }
      onChange([...images, ...newImages]);
    } finally {
      setLoading(false);
    }
  }

  function onInputChange(e: ChangeEvent<HTMLInputElement>) {
    if (e.target.files) handleFiles(e.target.files);
    e.target.value = "";
  }

  function onDrop(e: DragEvent) {
    e.preventDefault();
    setDragging(false);
    if (e.dataTransfer.files) handleFiles(e.dataTransfer.files);
  }

  function removeImage(id: string) {
    const target = images.find((i) => i.id === id);
    const remaining = images.filter((i) => i.id !== id);
    // 如果删除的是主图，把第一张设为主图
    if (target?.isMain && remaining.length > 0) {
      remaining[0] = { ...remaining[0], isMain: true };
    }
    onChange(remaining);
  }

  function setMain(id: string) {
    onChange(images.map((i) => ({ ...i, isMain: i.id === id })));
  }

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={onInputChange}
      />

      {/* 拖拽区 */}
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={cn(
          "w-full border-2 border-dashed py-8 px-4 flex flex-col items-center justify-center gap-2 transition-colors",
          dragging
            ? "border-forest-700 bg-forest-50"
            : "border-ink/25 bg-paper-100/50 hover:border-forest-500 hover:bg-paper-100",
        )}
      >
        <div className="w-12 h-12 inline-flex items-center justify-center bg-paper-200 text-forest-700 border border-ink/10">
          {loading ? (
            <div className="w-5 h-5 border-2 border-forest-700 border-t-transparent rounded-full animate-spin" />
          ) : (
            <UploadCloud size={22} strokeWidth={2} />
          )}
        </div>
        <div className="text-sm font-medium text-ink">
          {loading ? "处理中…" : "点击或拖拽上传图片"}
        </div>
        <div className="stamp text-ink-soft">
          支持多选 · JPG / PNG · 自动压缩
        </div>
      </button>

      {/* 预览网格 */}
      {images.length > 0 && (
        <div className="mt-3 grid grid-cols-3 sm:grid-cols-4 gap-2">
          <AnimatePresence>
            {images.map((img) => (
              <motion.div
                key={img.id}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.18 }}
                className={cn(
                  "relative aspect-square bg-paper-200 border overflow-hidden group",
                  img.isMain ? "border-forest-700" : "border-ink/10",
                )}
              >
                <img
                  src={img.data}
                  alt="预览"
                  className="w-full h-full object-cover"
                />
                {/* 操作按钮 */}
                <div className="absolute inset-0 bg-ink/55 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1.5">
                  {!img.isMain && (
                    <button
                      type="button"
                      onClick={() => setMain(img.id)}
                      className="w-8 h-8 inline-flex items-center justify-center bg-paper-50 text-forest-700 hover:bg-paper-100 transition-colors"
                      aria-label="设为主图"
                      title="设为主图"
                    >
                      <Star size={14} strokeWidth={2.4} />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => removeImage(img.id)}
                    className="w-8 h-8 inline-flex items-center justify-center bg-ember-500 text-paper-50 hover:bg-ember-600 transition-colors"
                    aria-label="删除"
                    title="删除"
                  >
                    <X size={14} strokeWidth={2.4} />
                  </button>
                </div>
                {/* 主图标 */}
                {img.isMain && (
                  <div className="absolute top-1 left-1 stamp text-[8px] bg-forest-700 text-paper-100 px-1 py-0.5">
                    <Star size={8} className="inline mr-0.5" fill="currentColor" />
                    MAIN
                  </div>
                )}
              </motion.div>
            ))}
          </AnimatePresence>
          {/* 添加更多 */}
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="aspect-square border-2 border-dashed border-ink/20 bg-paper-100/40 hover:border-forest-500 hover:bg-paper-100 flex flex-col items-center justify-center gap-1 text-ink-soft hover:text-forest-700 transition-colors"
          >
            <ImagePlus size={20} strokeWidth={2} />
            <span className="stamp">添加</span>
          </button>
        </div>
      )}
    </div>
  );
}
