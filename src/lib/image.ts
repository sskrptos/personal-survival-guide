import type { ItemImage } from "@/types";
import { genId } from "./utils";

/** 生成简单的 SVG 占位图 data URL，按分类色与首字母 */
export function generatePlaceholder(name: string, color: string): string {
  const initial = (name || "?").trim().charAt(0).toUpperCase();
  const bg = color || "#2d3a24";
  // 转义避免 XSS / 引号冲突
  const safeInitial = initial.replace(/[<>&"']/g, "");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400">
  <defs>
    <pattern id="p" width="20" height="20" patternUnits="userSpaceOnUse">
      <rect width="20" height="20" fill="${bg}"/>
      <path d="M0 20 L20 0" stroke="rgba(255,255,255,0.08)" stroke-width="1"/>
    </pattern>
  </defs>
  <rect width="400" height="400" fill="url(#p)"/>
  <rect width="400" height="400" fill="rgba(0,0,0,0.18)"/>
  <text x="50%" y="50%" dy=".35em" text-anchor="middle"
    font-family="'Bricolage Grotesque', serif" font-size="180" font-weight="700"
    fill="#f4ede0">${safeInitial}</text>
  <rect x="14" y="14" width="372" height="372" fill="none"
    stroke="rgba(244,237,224,0.35)" stroke-width="2" stroke-dasharray="6 6"/>
</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

/** 读取一个 File 为 base64 data URL */
export function fileToDataURL(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

/** 压缩图片到指定最大宽度，返回 data URL（jpeg） */
export async function compressImage(
  file: File,
  maxWidth = 900,
  quality = 0.82,
): Promise<string> {
  const dataUrl = await fileToDataURL(file);
  // 如果不是图片或小于阈值，直接返回原 data URL
  if (!file.type.startsWith("image/")) return dataUrl;

  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const ratio = Math.min(1, maxWidth / img.width);
      const w = Math.round(img.width * ratio);
      const h = Math.round(img.height * ratio);
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve(dataUrl);
        return;
      }
      ctx.drawImage(img, 0, 0, w, h);
      // png 保留透明度，其他用 jpeg 压缩
      const mime = file.type === "image/png" ? "image/png" : "image/jpeg";
      try {
        resolve(canvas.toDataURL(mime, quality));
      } catch {
        resolve(dataUrl);
      }
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

/** 从 File 数组批量生成 ItemImage */
export async function filesToImages(
  files: File[],
  isMain = false,
): Promise<ItemImage[]> {
  const images: ItemImage[] = [];
  for (let i = 0; i < files.length; i++) {
    const data = await compressImage(files[i]);
    images.push({
      id: genId("img"),
      data,
      isMain: isMain && i === 0,
    });
  }
  return images;
}

/** 获取物品的主图或首图或占位 */
export function getMainImage(
  images: ItemImage[],
  fallbackName: string,
  fallbackColor: string,
): string {
  const main =
    images.find((i) => i.isMain) || images[0];
  if (main) return main.data;
  return generatePlaceholder(fallbackName, fallbackColor);
}
