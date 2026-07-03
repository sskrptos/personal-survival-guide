import {
  Shirt,
  UtensilsCrossed,
  Home,
  Car,
  Backpack,
  Briefcase,
  HeartPulse,
  Hammer,
  Stethoscope,
  BookOpen,
  Lamp,
  Smartphone,
  Laptop,
  Wrench,
  Flame,
  Droplets,
  Umbrella,
  Tent,
  type LucideIcon,
} from "lucide-react";

/** 可用图标注册表 — 分类选择用 */
export const ICON_OPTIONS: { name: string; icon: LucideIcon; label: string }[] =
  [
    { name: "Shirt", icon: Shirt, label: "衣物" },
    { name: "UtensilsCrossed", icon: UtensilsCrossed, label: "饮食" },
    { name: "Home", icon: Home, label: "居住" },
    { name: "Car", icon: Car, label: "出行" },
    { name: "Backpack", icon: Backpack, label: "背包" },
    { name: "Briefcase", icon: Briefcase, label: "工作" },
    { name: "HeartPulse", icon: HeartPulse, label: "健康" },
    { name: "Stethoscope", icon: Stethoscope, label: "急救" },
    { name: "Hammer", icon: Hammer, label: "工具" },
    { name: "BookOpen", icon: BookOpen, label: "书籍" },
    { name: "Lamp", icon: Lamp, label: "照明" },
    { name: "Smartphone", icon: Smartphone, label: "数码" },
    { name: "Laptop", icon: Laptop, label: "电脑" },
    { name: "Wrench", icon: Wrench, label: "维修" },
    { name: "Flame", icon: Flame, label: "火源" },
    { name: "Droplets", icon: Droplets, label: "水源" },
    { name: "Umbrella", icon: Umbrella, label: "雨具" },
    { name: "Tent", icon: Tent, label: "露营" },
  ];

const ICON_MAP: Record<string, LucideIcon> = Object.fromEntries(
  ICON_OPTIONS.map(({ name, icon }) => [name, icon]),
);

export function getIcon(name: string): LucideIcon {
  return ICON_MAP[name] ?? BookOpen;
}

/** 可用颜色 — 分类选择用 */
export const COLOR_OPTIONS: { name: string; value: string }[] = [
  { name: "深森林绿", value: "#2d3a24" },
  { name: "苔藓绿", value: "#4d5d3a" },
  { name: "警戒橙", value: "#c2410c" },
  { name: "工具黄", value: "#a16207" },
  { name: "深炭灰", value: "#3f3f46" },
  { name: "陶土红", value: "#9f3a1a" },
  { name: "海蓝", value: "#1e3a5f" },
  { name: "紫褐", value: "#5b2c3e" },
];
