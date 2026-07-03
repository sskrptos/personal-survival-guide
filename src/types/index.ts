// 主分类
export interface Category {
  id: string;
  name: string; // 衣 / 食 / 住 / 行 等
  icon: string; // lucide 图标名
  color: string; // hex 颜色
  order: number;
  createdAt: string;
}

// 子分类
export interface Subcategory {
  id: string;
  name: string; // 如「上衣」「主食」
  parentId: string; // 关联主分类 id
  createdAt: string;
}

// 物品状态：全新 / 使用中 / 闲置 / 需更换
export type ItemStatus = "new" | "in_use" | "idle" | "replace";

// 物品
export interface Item {
  id: string;
  itemCode: string; // 编号，如 ITM-0001
  name: string;
  description: string;
  categoryId: string;
  subcategoryId: string | null;
  acquiredDate: string; // 获取时间 ISO
  expiryDate: string | null; // 保质期/到期 ISO
  status: ItemStatus;
  images: ItemImage[];
  createdAt: string;
  updatedAt: string;
}

// 物品图片
export interface ItemImage {
  id: string;
  data: string; // base64 或 data url
  isMain: boolean;
}

// 临期状态
export type ExpiryStatus = "expired" | "soon" | "ok" | "none";

// 统计数据
export interface Stats {
  total: number;
  categoryCount: number;
  expiring: number;
  idle: number;
}
