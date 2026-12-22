import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { useContext, useRef, type PointerEvent, type ReactNode } from "react";

import { useA11y } from "@/lib/rifq/a11y";
import { useT } from "@/lib/rifq/i18n";
import { cn } from "@/lib/utils";

import { PortalContext } from "./ui-context";

type Side = "bottom" | "end" | "center" | "full";
const POSITION: Record<Side, string> = {
  bottom: "absolute inset-x-0 bottom-0 max-h-[92%] rounded-t-3xl",
  end: "absolute inset-y-0 end-0 w-[min(23rem,92%)]",
  center: "relative max-h-full w-full max-w-md rounded-3xl",
  full: "absolute inset-0",
};
/** Accessible dialog: Radix handles focus and CSS keeps entrance motion lightweight. */
export function Modal({
  open,
  onClose,
  title,
  side = "bottom",
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  side?: Side;
  children: ReactNode;
}) {
  const container = useContext(PortalContext);
  const { t, dir } = useT();
  const a = useA11y();
  const motionDisabled = a.reduceMotion || a.reduceTransparency || a.hc;
  const sign = dir === "rtl" ? -1 : 1;
  const pointerStart = useRef<number | null>(null);
  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (side === "end" && event.button === 0) pointerStart.current = event.clientX;
  };
  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    if (side !== "end" || pointerStart.current === null) return;
    if ((event.clientX - pointerStart.current) * sign > 80) onClose();
    pointerStart.current = null;
  };
  return (
    <Dialog.Root open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <Dialog.Portal container={container}>
        <Dialog.Overlay className="absolute inset-0 z-50 bg-black/55" />
        <div
          className={cn(
            "pointer-events-none absolute inset-0 z-50",
            side === "center" && "flex items-center justify-center p-4",
          )}
        >
          <Dialog.Content asChild aria-describedby={undefined}>
            <div
              onPointerDown={onPointerDown}
              onPointerUp={onPointerUp}
              onPointerCancel={() => {
                pointerStart.current = null;
              }}
              className={cn(
                "sheet ambient pointer-events-auto overflow-y-auto p-4 text-ink",
                POSITION[side],
                side === "end" && "sheet-swipe",
                !motionDisabled && `sheet-enter-${side}`,
              )}
            >
              <div className="mb-3 flex items-start gap-2">
                <Dialog.Title className="h2 min-w-0 flex-1 pt-2">{title}</Dialog.Title>
                <Dialog.Close className="icon-btn" aria-label={t("close")}>
                  <X aria-hidden />
                </Dialog.Close>
              </div>
              {children}
            </div>
          </Dialog.Content>
        </div>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
