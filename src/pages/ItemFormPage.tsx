import { useEffect, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useDataStore } from "@/store/useDataStore";
import { ItemForm, type ItemFormValues } from "@/components/item/ItemForm";

/**
 * /item/new          → 新建物品（可带 ?category= 预选）
 * /item/:id/edit     → 编辑物品
 */
export function ItemFormPage() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const items = useDataStore((s) => s.items);
  const addItem = useDataStore((s) => s.addItem);
  const updateItem = useDataStore((s) => s.updateItem);

  const isEdit = !!id;
  const initial = isEdit ? items.find((it) => it.id === id) || null : null;
  const defaultCategoryId = searchParams.get("category") || undefined;

  const [open, setOpen] = useState(false);

  // 进入页面立即打开弹窗
  useEffect(() => {
    setOpen(true);
  }, []);

  function handleSubmit(values: ItemFormValues) {
    if (isEdit && id) {
      updateItem(id, values);
      navigate(`/item/${id}`);
    } else {
      const newId = addItem(values);
      navigate(`/item/${newId}`);
    }
  }

  function handleClose() {
    setOpen(false);
    // 返回上一页
    navigate(-1);
  }

  // 如果编辑模式但物品不存在，直接返回
  if (isEdit && !initial) {
    return (
      <div className="text-center py-20">
        <p className="text-ink-soft">物品不存在或已被删除。</p>
        <button
          onClick={() => navigate(-1)}
          className="mt-4 text-forest-700 underline"
        >
          返回
        </button>
      </div>
    );
  }

  return (
    <ItemForm
      open={open}
      onClose={handleClose}
      onSubmit={handleSubmit}
      initial={initial}
      defaultCategoryId={defaultCategoryId}
    />
  );
}
