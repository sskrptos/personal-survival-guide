import { AlertTriangle } from "lucide-react";
import { Modal } from "./Modal";
import { Button } from "./Button";

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
  destructive?: boolean;
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = "确认",
  cancelLabel = "取消",
  onConfirm,
  onCancel,
  destructive = true,
}: ConfirmDialogProps) {
  return (
    <Modal
      open={open}
      onClose={onCancel}
      size="sm"
      title={title}
      subtitle="操作确认"
      footer={
        <>
          <Button variant="ghost" size="md" onClick={onCancel}>
            {cancelLabel}
          </Button>
          <Button
            variant={destructive ? "danger" : "primary"}
            size="md"
            onClick={onConfirm}
          >
            {confirmLabel}
          </Button>
        </>
      }
    >
      <div className="flex gap-3 items-start">
        <div
          className={
            "shrink-0 w-10 h-10 inline-flex items-center justify-center border " +
            (destructive
              ? "bg-ember-100 text-ember-600 border-ember-300"
              : "bg-forest-100 text-forest-700 border-forest-300")
          }
        >
          <AlertTriangle size={20} strokeWidth={2.2} />
        </div>
        <p className="text-sm text-ink-soft leading-relaxed pt-1.5">{message}</p>
      </div>
    </Modal>
  );
}
