import { useState, useRef, useEffect, type ChangeEvent } from "react";
import {
  ZoomIn,
  X,
  ImageOff,
  RefreshCw,
  ImagePlus,
  Star,
  Trash2,
  MoreVertical,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import type { ItemImage } from "@/types";
import { cn, genId } from "@/lib/utils";
import { getMainImage, compressImage } from "@/lib/image";

interface ImageGalleryProps {
  images: ItemImage[];
  fallbackName: string;
  fallbackColor: string;
  /** 是否开启编辑模式：点击主图弹出替换/添加/删除菜单 */
  editable?: boolean;
  /** 编辑模式下，图片变化时回调 */
  onImagesChange?: (images: ItemImage[]) => void;
}

export function ImageGallery({
  images,
  fallbackName,
  fallbackColor,
  editable = false,
  onImagesChange,
}: ImageGalleryProps) {
  const [activeIdx, setActiveIdx] = useState(() => {
    const mainIdx = images.findIndex((i) => i.isMain);
    return mainIdx >= 0 ? mainIdx : 0;
  });
  const [zoomed, setZoomed] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const replaceInputRef = useRef<HTMLInputElement>(null);
  const addInputRef = useRef<HTMLInputElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  // 保持 activeIdx 在合法范围
  useEffect(() => {
    if (activeIdx >= images.length) {
      setActiveIdx(Math.max(0, images.length - 1));
    }
  }, [images.length, activeIdx]);

  // 点击外部关闭菜单
  useEffect(() => {
    if (!menuOpen) return;
    function onDown(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [menuOpen]);

  const hasImages = images.length > 0;
  const safeIdx = Math.min(activeIdx, Math.max(0, images.length - 1));
  const active = hasImages ? images[safeIdx] : null;
  const activeSrc = active
    ? active.data
    : getMainImage([], fallbackName, fallbackColor);

  function notify(next: ItemImage[]) {
    onImagesChange?.(next);
  }

  async function handleReplaceFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    setMenuOpen(false);
    if (!file || !file.type.startsWith("image/")) return;
    setLoading(true);
    try {
      const data = await compressImage(file);
      if (!hasImages) {
        // 没有图片时，直接添加一张作为主图
        notify([{ id: genId("img"), data, isMain: true }]);
      } else {
        const next = images.map((img, i) =>
          i === safeIdx ? { ...img, data } : img,
        );
        notify(next);
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleAddFiles(e: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || []).filter((f) =>
      f.type.startsWith("image/"),
    );
    e.target.value = "";
    setMenuOpen(false);
    if (files.length === 0) return;
    setLoading(true);
    try {
      const newImgs: ItemImage[] = [];
      for (const f of files) {
        const data = await compressImage(f);
        newImgs.push({ id: genId("img"), data, isMain: false });
      }
      // 若当前没有主图，把第一张设为主图
      const hasMain = images.some((i) => i.isMain);
      if (!hasMain && newImgs.length > 0) {
        newImgs[0].isMain = true;
      }
      notify([...images, ...newImgs]);
    } finally {
      setLoading(false);
    }
  }

  function handleSetMain() {
    setMenuOpen(false);
    if (!active) return;
    notify(images.map((img) => ({ ...img, isMain: img.id === active.id })));
  }

  function handleDeleteActive() {
    setMenuOpen(false);
    if (!active) return;
    const next = images.filter((img) => img.id !== active.id);
    // 如果删除的是主图，把第一张设为主图
    if (active.isMain && next.length > 0) {
      next[0] = { ...next[0], isMain: true };
    }
    notify(next);
  }

  function handleDeleteAt(idx: number) {
    const target = images[idx];
    if (!target) return;
    const next = images.filter((_, i) => i !== idx);
    if (target.isMain && next.length > 0) {
      next[0] = { ...next[0], isMain: true };
    }
    notify(next);
  }

  function handleSetMainAt(idx: number) {
    notify(images.map((img, i) => ({ ...img, isMain: i === idx })));
  }

  function handleMainClick() {
    if (editable) {
      setMenuOpen((v) => !v);
    } else if (hasImages) {
      setZoomed(true);
    }
  }

  return (
    <div>
      {/* 隐藏的文件输入 */}
      <input
        ref={replaceInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleReplaceFile}
      />
      <input
        ref={addInputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={handleAddFiles}
      />

      {/* 主图 */}
      <div className="relative aspect-square bg-paper-200 border border-ink/15 overflow-hidden group">
        <img
          src={activeSrc}
          alt={fallbackName}
          className={cn(
            "w-full h-full object-cover",
            editable && "cursor-pointer",
          )}
          onClick={handleMainClick}
        />

        {/* 编辑模式提示蒙层 */}
        {editable && (
          <div
            className="absolute inset-0 bg-ink/0 group-hover:bg-ink/25 transition-colors pointer-events-none flex items-end justify-center pb-4"
            aria-hidden
          >
            <span className="opacity-0 group-hover:opacity-100 transition-opacity stamp text-paper-100 bg-ink/65 px-2.5 py-1.5 inline-flex items-center gap-1.5">
              <RefreshCw size={11} strokeWidth={2.4} />
              点击管理照片
            </span>
          </div>
        )}

        {/* 放大按钮 */}
        {hasImages && (
          <button
            onClick={() => setZoomed(true)}
            className="absolute top-3 right-3 w-9 h-9 inline-flex items-center justify-center bg-ink/55 text-paper-100 hover:bg-ink/75 backdrop-blur-sm transition-colors"
            aria-label="放大查看"
          >
            <ZoomIn size={16} strokeWidth={2.4} />
          </button>
        )}

        {/* 编辑模式菜单按钮 */}
        {editable && (
          <button
            onClick={() => setMenuOpen((v) => !v)}
            className={cn(
              "absolute top-3 left-3 w-9 h-9 inline-flex items-center justify-center backdrop-blur-sm transition-colors",
              menuOpen
                ? "bg-forest-700 text-paper-100"
                : "bg-ink/55 text-paper-100 hover:bg-ink/75",
            )}
            aria-label="照片操作"
          >
            <MoreVertical size={16} strokeWidth={2.4} />
          </button>
        )}

        {/* 编号 */}
        <div className="absolute bottom-3 left-3 stamp text-paper-100 bg-ink/55 px-2 py-1 backdrop-blur-sm">
          {hasImages ? `${safeIdx + 1} / ${images.length}` : "NO IMAGE"}
        </div>

        {/* 处理中 */}
        {loading && (
          <div className="absolute inset-0 bg-ink/55 backdrop-blur-sm flex items-center justify-center">
            <div className="w-8 h-8 border-2 border-paper-100 border-t-transparent rounded-full animate-spin" />
          </div>
        )}

        {/* 无图片占位 */}
        {!hasImages && (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-ink-soft gap-2 pointer-events-none">
            <ImageOff size={32} strokeWidth={1.5} />
            <span className="stamp">暂无图片</span>
            {editable && (
              <button
                onClick={() => addInputRef.current?.click()}
                className="mt-2 pointer-events-auto stamp text-forest-700 hover:text-forest-800 inline-flex items-center gap-1 bg-paper-50/80 px-2 py-1 border border-forest-700/40"
              >
                <ImagePlus size={11} strokeWidth={2.4} />
                添加照片
              </button>
            )}
          </div>
        )}

        {/* 操作菜单 */}
        {editable && menuOpen && (
          <div
            ref={menuRef}
            className="absolute top-14 left-3 z-20 w-44 bg-paper-50 border border-ink/15 shadow-lift py-1"
          >
            <MenuItem
              icon={<RefreshCw size={14} strokeWidth={2.3} />}
              label={hasImages ? "替换当前照片" : "添加照片"}
              onClick={() => {
                if (hasImages) {
                  replaceInputRef.current?.click();
                } else {
                  addInputRef.current?.click();
                }
              }}
            />
            {hasImages && (
              <MenuItem
                icon={<ImagePlus size={14} strokeWidth={2.3} />}
                label="添加新照片"
                onClick={() => addInputRef.current?.click()}
              />
            )}
            {hasImages && !active?.isMain && images.length > 1 && (
              <MenuItem
                icon={<Star size={14} strokeWidth={2.3} />}
                label="设为主图"
                onClick={handleSetMain}
              />
            )}
            {hasImages && (
              <MenuItem
                icon={<ZoomIn size={14} strokeWidth={2.3} />}
                label="查看大图"
                onClick={() => {
                  setMenuOpen(false);
                  setZoomed(true);
                }}
              />
            )}
            {hasImages && (
              <MenuItem
                icon={<Trash2 size={14} strokeWidth={2.3} />}
                label="删除当前照片"
                onClick={handleDeleteActive}
                danger
              />
            )}
          </div>
        )}
      </div>

      {/* 缩略图条 */}
      {hasImages && images.length > 1 && (
        <div className="mt-3 grid grid-cols-5 sm:grid-cols-6 gap-2">
          {images.map((img, idx) => (
            <div
              key={img.id}
              className={cn(
                "relative aspect-square bg-paper-200 border overflow-hidden transition-all group/thumb",
                idx === safeIdx
                  ? "border-forest-700 ring-2 ring-forest-700/30"
                  : "border-ink/10 hover:border-ink/30",
              )}
            >
              <button
                onClick={() => setActiveIdx(idx)}
                className="w-full h-full block"
                aria-label={`查看第 ${idx + 1} 张`}
              >
                <img
                  src={img.data}
                  alt={`${fallbackName} ${idx + 1}`}
                  className="w-full h-full object-cover"
                />
              </button>
              {img.isMain && (
                <span className="absolute top-0.5 left-0.5 stamp text-[8px] bg-forest-700 text-paper-100 px-1">
                  <Star size={8} className="inline mr-0.5" fill="currentColor" />
                  MAIN
                </span>
              )}
              {/* 编辑模式下的缩略图操作 */}
              {editable && (
                <div className="absolute inset-0 bg-ink/55 opacity-0 group-hover/thumb:opacity-100 transition-opacity flex items-center justify-center gap-1.5">
                  {!img.isMain && (
                    <button
                      onClick={() => handleSetMainAt(idx)}
                      className="w-7 h-7 inline-flex items-center justify-center bg-paper-50 text-forest-700 hover:bg-paper-100 transition-colors"
                      aria-label="设为主图"
                      title="设为主图"
                    >
                      <Star size={12} strokeWidth={2.4} />
                    </button>
                  )}
                  <button
                    onClick={() => handleDeleteAt(idx)}
                    className="w-7 h-7 inline-flex items-center justify-center bg-ember-500 text-paper-50 hover:bg-ember-600 transition-colors"
                    aria-label="删除"
                    title="删除"
                  >
                    <Trash2 size={12} strokeWidth={2.4} />
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* 放大查看 */}
      <AnimatePresence>
        {zoomed && active && (
          <motion.div
            className="fixed inset-0 z-50 bg-forest-900/90 backdrop-blur-md flex items-center justify-center p-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setZoomed(false)}
          >
            <button
              className="absolute top-6 right-6 w-11 h-11 inline-flex items-center justify-center bg-paper-50/10 text-paper-100 hover:bg-paper-50/20 transition-colors"
              onClick={() => setZoomed(false)}
              aria-label="关闭"
            >
              <X size={20} strokeWidth={2.4} />
            </button>
            <motion.img
              src={active.data}
              alt={fallbackName}
              className="max-w-full max-h-full object-contain border-2 border-paper-50/20 shadow-2xl"
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function MenuItem({
  icon,
  label,
  onClick,
  danger,
}: {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  danger?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "w-full flex items-center gap-2.5 px-3 py-2 text-sm text-left transition-colors",
        danger
          ? "text-ember-700 hover:bg-ember-50"
          : "text-ink hover:bg-paper-200",
      )}
    >
      <span className={danger ? "text-ember-600" : "text-ink-soft"}>{icon}</span>
      {label}
    </button>
  );
}
