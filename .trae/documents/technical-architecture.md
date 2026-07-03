# 《个人生存指南》技术架构文档

## 1. 架构设计

```mermaid
flowchart TD
    "A[前端 React 应用]" --> "B[UI 层 页面组件]"
    "B" --> "C[状态管理 Context + useReducer]"
    "C" --> "D[数据访问层 storage service]"
    "D --> E[浏览器 localStorage]"
    "B --> F[图片处理 Base64 编码]"
    "F --> E"
    "B --> G[路由 react-router-dom]"
```

纯前端单页应用，所有数据通过 localStorage 持久化，无需后端服务。图片以 Base64 编码存储于 localStorage（个人工具，数据量可控）。

## 2. 技术说明
- **前端框架**：React@18 + tailwindcss@3 + vite
- **初始化工具**：vite-init（`npm create vite@latest`）
- **后端**：无
- **数据库**：浏览器 localStorage（JSON 序列化存储）
- **图片存储**：Base64 编码字符串，存入 localStorage
- **路由**：react-router-dom@6
- **动画**：framer-motion（页面切换、列表入场、模态过渡）
- **图标**：lucide-react
- **字体**：Google Fonts（Bricolage Grotesque、Sora、JetBrains Mono）

## 3. 路由定义

| 路由 | 用途 |
|------|------|
| `/` | 仪表盘首页（数据概览、临期预警、最近添加） |
| `/categories` | 分类总览（主分类网格、子分类展开） |
| `/category/:id` | 分类详情（物品列表、筛选、添加入口） |
| `/item/:id` | 物品详情（图片画廊、信息展示、编辑/删除） |
| `/item/new` | 新增物品表单（支持 `?category=` 查询参数预选） |
| `/item/:id/edit` | 编辑物品表单 |
| `/manage` | 分类管理（主分类与子分类的增删改查） |

## 4. API 定义
本项目无后端 API。所有数据操作通过本地 storage service 完成。

**Storage Service 接口（TypeScript）：**
```typescript
// 分类
getCategories(): Category[]
saveCategory(category: Category): void
deleteCategory(id: string): void
// 物品
getItems(): Item[]
getItemsByCategory(categoryId: string): Item[]
getItem(id: string): Item | undefined
saveItem(item: Item): void
deleteItem(id: string): void
// 系统数据
getStats(): { total: number; categoryCount: number; expiring: number; idle: number }
```

## 5. 服务端架构
不适用（纯前端应用）。

## 6. 数据模型

### 6.1 数据模型定义

```mermaid
erDiagram
    "Category 主分类" ||--o{ "Subcategory 子分类" : "包含"
    "Category 主分类" ||--o{ "Item 物品" : "归属"
    "Subcategory 子分类" ||--o{ "Item 物品" : "细分归属"
    "Item 物品" ||--o{ "ItemImage 物品图片" : "拥有"
```

### 6.2 数据定义

**TypeScript 类型定义：**

```typescript
// 主分类
interface Category {
  id: string;
  name: string;          // 衣 / 食 / 住 / 行 等
  icon: string;          // lucide 图标名
  color: string;         // hex 颜色
  order: number;
  createdAt: string;
}

// 子分类
interface Subcategory {
  id: string;
  name: string;          // 如「上衣」「主食」
  parentId: string;      // 关联主分类 id
  createdAt: string;
}

// 物品状态
type ItemStatus = 'new' | 'in_use' | 'idle' | 'replace';
// 全新 / 使用中 / 闲置 / 需更换

// 物品
interface Item {
  id: string;
  itemCode: string;       // 编号，如 ITM-0001
  name: string;
  description: string;
  categoryId: string;
  subcategoryId: string | null;
  acquiredDate: string;   // 获取时间 ISO
  expiryDate: string | null; // 保质期/到期 ISO
  status: ItemStatus;
  images: ItemImage[];
  createdAt: string;
  updatedAt: string;
}

// 物品图片
interface ItemImage {
  id: string;
  data: string;           // base64
  isMain: boolean;
}
```

**初始数据（默认主分类）：**

| id | name | icon | color |
|----|------|------|-------|
| cat-clothing | 衣 | Shirt | #4d5d3a |
| cat-food | 食 | UtensilsCrossed | #a16207 |
| cat-shelter | 住 | Home | #2d3a24 |
| cat-transport | 行 | Car | #c2410c |

**localStorage 键：**
- `survival_guide_categories` — Category[]
- `survival_guide_subcategories` — Subcategory[]
- `survival_guide_items` — Item[]
- `survival_guide_counter` — 编号计数器

## 7. 项目目录结构

```
个人生存指南/
├── src/
│   ├── main.tsx
│   ├── App.tsx
│   ├── index.css
│   ├── types/
│   │   └── index.ts
│   ├── lib/
│   │   ├── storage.ts          # localStorage 数据访问层
│   │   ├── seed.ts             # 初始分类与示例数据
│   │   └── utils.ts            # 工具函数（日期、状态映射、编号生成）
│   ├── context/
│   │   └── DataContext.tsx     # 全局数据状态管理
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Header.tsx
│   │   │   └── Layout.tsx
│   │   ├── ui/
│   │   │   ├── Button.tsx
│   │   │   ├── Badge.tsx
│   │   │   ├── Modal.tsx
│   │   │   └── Card.tsx
│   │   ├── item/
│   │   │   ├── ItemCard.tsx
│   │   │   ├── ItemForm.tsx
│   │   │   └── ImageGallery.tsx
│   │   └── category/
│   │       ├── CategoryCard.tsx
│   │       └── CategoryForm.tsx
│   └── pages/
│       ├── Dashboard.tsx
│       ├── CategoriesOverview.tsx
│       ├── CategoryDetail.tsx
│       ├── ItemDetail.tsx
│       ├── ItemFormPage.tsx
│       └── CategoryManage.tsx
├── index.html
├── package.json
├── tailwind.config.js
├── vite.config.ts
└── tsconfig.json
```
