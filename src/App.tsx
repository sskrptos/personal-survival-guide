import { useState } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { ItemForm, type ItemFormValues } from "@/components/item/ItemForm";
import { useDataStore } from "@/store/useDataStore";
import { Dashboard } from "@/pages/Dashboard";
import { CategoriesOverview } from "@/pages/CategoriesOverview";
import { CategoryDetail } from "@/pages/CategoryDetail";
import { ItemDetail } from "@/pages/ItemDetail";
import { ItemFormPage } from "@/pages/ItemFormPage";
import { CategoryManage } from "@/pages/CategoryManage";

export default function App() {
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const addItem = useDataStore((s) => s.addItem);

  function handleQuickAdd(values: ItemFormValues) {
    addItem(values);
    setQuickAddOpen(false);
  }

  return (
    <Router>
      <Layout>
        <Routes>
          <Route
            path="/"
            element={
              <Dashboard onQuickAdd={() => setQuickAddOpen(true)} />
            }
          />
          <Route path="/categories" element={<CategoriesOverview />} />
          <Route path="/category/:id" element={<CategoryDetail />} />
          <Route path="/item/:id" element={<ItemDetail />} />
          <Route path="/item/new" element={<ItemFormPage />} />
          <Route path="/item/:id/edit" element={<ItemFormPage />} />
          <Route path="/manage" element={<CategoryManage />} />
          <Route
            path="*"
            element={
              <div className="py-20 text-center">
                <div className="font-display text-6xl font-bold text-ink mb-3">
                  404
                </div>
                <p className="text-ink-soft">页面未找到，请检查链接。</p>
              </div>
            }
          />
        </Routes>
      </Layout>

      {/* 全局快速添加物品弹窗 */}
      <ItemForm
        open={quickAddOpen}
        onClose={() => setQuickAddOpen(false)}
        onSubmit={handleQuickAdd}
      />
    </Router>
  );
}
