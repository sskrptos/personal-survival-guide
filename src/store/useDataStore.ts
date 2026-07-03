import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  Category,
  Subcategory,
  Item,
  ItemImage,
  ItemStatus,
} from "@/types";
import { genId, formatItemCode } from "@/lib/utils";
import { generatePlaceholder } from "@/lib/image";

// ========== 种子数据 ==========

const now = new Date();
function daysFromNow(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(0, 0, 0, 0);
  return d.toISOString();
}
function daysAgo(days: number): string {
  return daysFromNow(-days);
}

const seedCategories: Category[] = [
  {
    id: "cat-daily",
    name: "生活用品类",
    icon: "Home",
    color: "#2d3a24",
    order: 1,
    createdAt: now.toISOString(),
  },
  {
    id: "cat-apparel",
    name: "服装鞋帽类",
    icon: "Shirt",
    color: "#4d5d3a",
    order: 2,
    createdAt: now.toISOString(),
  },
  {
    id: "cat-digital",
    name: "数码家电类",
    icon: "Smartphone",
    color: "#1e3a5f",
    order: 3,
    createdAt: now.toISOString(),
  },
  {
    id: "cat-skincare",
    name: "护肤类",
    icon: "Droplets",
    color: "#5b2c3e",
    order: 4,
    createdAt: now.toISOString(),
  },
  {
    id: "cat-baby",
    name: "母婴用品类",
    icon: "Backpack",
    color: "#a16207",
    order: 5,
    createdAt: now.toISOString(),
  },
  {
    id: "cat-food",
    name: "食品饮料类",
    icon: "UtensilsCrossed",
    color: "#9f3a1a",
    order: 6,
    createdAt: now.toISOString(),
  },
  {
    id: "cat-sports",
    name: "运动户外类",
    icon: "Tent",
    color: "#475a30",
    order: 7,
    createdAt: now.toISOString(),
  },
  {
    id: "cat-medical",
    name: "医疗健康",
    icon: "HeartPulse",
    color: "#c2410c",
    order: 8,
    createdAt: now.toISOString(),
  },
  {
    id: "cat-other",
    name: "其他类目",
    icon: "BookOpen",
    color: "#3f3f46",
    order: 9,
    createdAt: now.toISOString(),
  },
];

const seedSubcategories: Subcategory[] = [
  // 生活用品类：洗护用品、厨房用具、家居用品
  { id: "sub-daily-care", name: "洗护用品", parentId: "cat-daily", createdAt: now.toISOString() },
  { id: "sub-daily-kitchen", name: "厨房用具", parentId: "cat-daily", createdAt: now.toISOString() },
  { id: "sub-daily-home", name: "家居用品", parentId: "cat-daily", createdAt: now.toISOString() },
  // 服装鞋帽类：服装、鞋子、帽子
  { id: "sub-apparel-clothing", name: "服装", parentId: "cat-apparel", createdAt: now.toISOString() },
  { id: "sub-apparel-shoes", name: "鞋子", parentId: "cat-apparel", createdAt: now.toISOString() },
  { id: "sub-apparel-hat", name: "帽子", parentId: "cat-apparel", createdAt: now.toISOString() },
  // 数码家电类：手机、电脑、相机、大家电
  { id: "sub-digital-phone", name: "手机", parentId: "cat-digital", createdAt: now.toISOString() },
  { id: "sub-digital-computer", name: "电脑", parentId: "cat-digital", createdAt: now.toISOString() },
  { id: "sub-digital-camera", name: "相机", parentId: "cat-digital", createdAt: now.toISOString() },
  { id: "sub-digital-appliance", name: "大家电", parentId: "cat-digital", createdAt: now.toISOString() },
  // 护肤类：化妆品、护肤品、美发用品
  { id: "sub-skincare-makeup", name: "化妆品", parentId: "cat-skincare", createdAt: now.toISOString() },
  { id: "sub-skincare-skin", name: "护肤品", parentId: "cat-skincare", createdAt: now.toISOString() },
  { id: "sub-skincare-hair", name: "美发用品", parentId: "cat-skincare", createdAt: now.toISOString() },
  // 母婴用品类：婴儿用品、孕妇用品、儿童玩具
  { id: "sub-baby-infant", name: "婴儿用品", parentId: "cat-baby", createdAt: now.toISOString() },
  { id: "sub-baby-maternal", name: "孕妇用品", parentId: "cat-baby", createdAt: now.toISOString() },
  { id: "sub-baby-toys", name: "儿童玩具", parentId: "cat-baby", createdAt: now.toISOString() },
  // 食品饮料类：零食、饮料、茶叶
  { id: "sub-food-snack", name: "零食", parentId: "cat-food", createdAt: now.toISOString() },
  { id: "sub-food-drink", name: "饮料", parentId: "cat-food", createdAt: now.toISOString() },
  { id: "sub-food-tea", name: "茶叶", parentId: "cat-food", createdAt: now.toISOString() },
  // 运动户外类：运动装备、户外用品、健身器材
  { id: "sub-sports-gear", name: "运动装备", parentId: "cat-sports", createdAt: now.toISOString() },
  { id: "sub-sports-outdoor", name: "户外用品", parentId: "cat-sports", createdAt: now.toISOString() },
  { id: "sub-sports-fitness", name: "健身器材", parentId: "cat-sports", createdAt: now.toISOString() },
  // 医疗健康：常备药、急救用品
  { id: "sub-medical-meds", name: "常备药", parentId: "cat-medical", createdAt: now.toISOString() },
  { id: "sub-medical-firstaid", name: "急救用品", parentId: "cat-medical", createdAt: now.toISOString() },
];

function makeItem(
  n: number,
  name: string,
  description: string,
  categoryId: string,
  subcategoryId: string | null,
  acquiredDaysAgo: number,
  expiryDaysFromNow: number | null,
  status: ItemStatus,
  color: string,
): Item {
  return {
    id: genId("itm"),
    itemCode: formatItemCode(n),
    name,
    description,
    categoryId,
    subcategoryId,
    acquiredDate: daysAgo(acquiredDaysAgo),
    expiryDate: expiryDaysFromNow === null ? null : daysFromNow(expiryDaysFromNow),
    status,
    images: [
      {
        id: genId("img"),
        data: generatePlaceholder(name, color),
        isMain: true,
      },
    ],
    createdAt: daysAgo(acquiredDaysAgo),
    updatedAt: daysAgo(acquiredDaysAgo),
  };
}

const seedItems: Item[] = [
  // 生活用品类
  makeItem(1, "牙刷牙膏套装", "软毛牙刷配薄荷牙膏，旅行装组合。", "cat-daily", "sub-daily-care", 15, null, "new", "#2d3a24"),
  makeItem(2, "不粘锅", "28cm 麦饭石不粘锅，日常烹饪使用。", "cat-daily", "sub-daily-kitchen", 90, null, "in_use", "#2d3a24"),
  // 服装鞋帽类
  makeItem(3, "冲锋衣", "三合一防水防风外套，适用于多变天气。", "cat-apparel", "sub-apparel-clothing", 120, null, "in_use", "#4d5d3a"),
  makeItem(4, "登山鞋", "中帮防水登山鞋，已使用两个季节。", "cat-apparel", "sub-apparel-shoes", 220, null, "replace", "#4d5d3a"),
  // 数码家电类
  makeItem(5, "智能手机", "主力机型，128GB 存储，日常通讯与拍摄。", "cat-digital", "sub-digital-phone", 365, null, "in_use", "#1e3a5f"),
  // 护肤类
  makeItem(6, "保湿面霜", "50ml 保湿面霜，开瓶后 12 个月内使用。", "cat-skincare", "sub-skincare-skin", 30, 60, "in_use", "#5b2c3e"),
  // 母婴用品类
  makeItem(7, "婴儿纸尿裤", "NB 码整箱装，囤货备用。", "cat-baby", "sub-baby-infant", 15, 90, "idle", "#a16207"),
  // 食品饮料类
  makeItem(8, "压缩饼干", "应急口粮，整箱 24 块装。", "cat-food", "sub-food-snack", 30, 60, "in_use", "#9f3a1a"),
  makeItem(9, "矿泉水", "550ml × 12 瓶，应急储水。", "cat-food", "sub-food-drink", 10, 180, "in_use", "#9f3a1a"),
  // 运动户外类
  makeItem(10, "露营帐篷", "双层防水帐篷，4 人帐，野外过夜必备。", "cat-sports", "sub-sports-outdoor", 90, null, "new", "#475a30"),
  // 医疗健康
  makeItem(11, "感冒灵颗粒", "常备感冒药，已开封需尽快使用。", "cat-medical", "sub-medical-meds", 200, -3, "replace", "#c2410c"),
  makeItem(12, "家庭急救包", "含绷带、消毒液、创可贴等急救用品。", "cat-medical", "sub-medical-firstaid", 200, 5, "idle", "#c2410c"),
];

// ========== Store 定义 ==========

interface DataState {
  categories: Category[];
  subcategories: Subcategory[];
  items: Item[];
  itemCounter: number;

  // 主分类操作
  addCategory: (data: {
    name: string;
    icon: string;
    color: string;
  }) => string;
  updateCategory: (id: string, data: Partial<Category>) => void;
  deleteCategory: (id: string) => void;

  // 子分类操作
  addSubcategory: (name: string, parentId: string) => string;
  updateSubcategory: (id: string, name: string) => void;
  deleteSubcategory: (id: string) => void;

  // 物品操作
  addItem: (data: {
    name: string;
    description: string;
    categoryId: string;
    subcategoryId: string | null;
    acquiredDate: string;
    expiryDate: string | null;
    status: ItemStatus;
    images: ItemImage[];
  }) => string;
  updateItem: (id: string, data: Partial<Item>) => void;
  deleteItem: (id: string) => void;
}

export const useDataStore = create<DataState>()(
  persist(
    (set, get) => ({
      categories: seedCategories,
      subcategories: seedSubcategories,
      items: seedItems,
      itemCounter: 13,

      // ---- 主分类 ----
      addCategory: ({ name, icon, color }) => {
        const id = genId("cat");
        const order = get().categories.length + 1;
        const category: Category = {
          id,
          name,
          icon,
          color,
          order,
          createdAt: new Date().toISOString(),
        };
        set((s) => ({ categories: [...s.categories, category] }));
        return id;
      },
      updateCategory: (id, data) => {
        set((s) => ({
          categories: s.categories.map((c) =>
            c.id === id ? { ...c, ...data } : c,
          ),
        }));
      },
      deleteCategory: (id) => {
        set((s) => {
          const subIds = s.subcategories
            .filter((sub) => sub.parentId === id)
            .map((sub) => sub.id);
          return {
            categories: s.categories.filter((c) => c.id !== id),
            subcategories: s.subcategories.filter((sub) => sub.parentId !== id),
            items: s.items.filter(
              (it) =>
                it.categoryId !== id && !subIds.includes(it.subcategoryId || ""),
            ),
          };
        });
      },

      // ---- 子分类 ----
      addSubcategory: (name, parentId) => {
        const id = genId("sub");
        const sub: Subcategory = {
          id,
          name,
          parentId,
          createdAt: new Date().toISOString(),
        };
        set((s) => ({ subcategories: [...s.subcategories, sub] }));
        return id;
      },
      updateSubcategory: (id, name) => {
        set((s) => ({
          subcategories: s.subcategories.map((sub) =>
            sub.id === id ? { ...sub, name } : sub,
          ),
        }));
      },
      deleteSubcategory: (id) => {
        set((s) => ({
          subcategories: s.subcategories.filter((sub) => sub.id !== id),
          // 将该子分类下的物品 subcategoryId 置空
          items: s.items.map((it) =>
            it.subcategoryId === id ? { ...it, subcategoryId: null } : it,
          ),
        }));
      },

      // ---- 物品 ----
      addItem: (data) => {
        const id = genId("itm");
        const counter = get().itemCounter + 1;
        const ts = new Date().toISOString();
        const item: Item = {
          id,
          itemCode: formatItemCode(counter),
          ...data,
          createdAt: ts,
          updatedAt: ts,
        };
        set((s) => ({ items: [item, ...s.items], itemCounter: counter }));
        return id;
      },
      updateItem: (id, data) => {
        set((s) => ({
          items: s.items.map((it) =>
            it.id === id
              ? { ...it, ...data, updatedAt: new Date().toISOString() }
              : it,
          ),
        }));
      },
      deleteItem: (id) => {
        set((s) => ({ items: s.items.filter((it) => it.id !== id) }));
      },
    }),
    {
      name: "survival_guide_store_v2",
      version: 2,
    },
  ),
);
