import { useT } from "@/lib/rifq/i18n";

import { Modal } from "./Modal";
import { Btn } from "./ui";

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel,
  onConfirm,
  onClose,
}: {
  open: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  onConfirm: () => void;
  onClose: () => void;
}) {
  const { t } = useT();
  return (
    <Modal open={open} onClose={onClose} title={title} side="center">
      <p>{message}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <Btn variant="danger" className="flex-1" onClick={onConfirm}>
          {confirmLabel}
        </Btn>
        <Btn className="flex-1" onClick={onClose}>
          {t("cancel")}
        </Btn>
      </div>
    </Modal>
  );
}
