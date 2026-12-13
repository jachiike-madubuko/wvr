"use client";

import { useEffect, useRef, type ReactNode, type RefObject } from "react";

export function ModalDialog({
  open,
  onClose,
  titleId,
  descId,
  modalTestId,
  backdropTestId,
  panelClassName,
  initialFocusRef,
  children,
}: {
  open: boolean;
  onClose: () => void;
  titleId: string;
  descId?: string;
  modalTestId: string;
  backdropTestId: string;
  panelClassName: string;
  initialFocusRef?: RefObject<HTMLElement | null>;
  children: ReactNode;
}) {
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (open) {
      initialFocusRef?.current?.focus();
    }
  }, [open, initialFocusRef]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onCloseRef.current();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        aria-hidden="true"
        data-testid={backdropTestId}
        onClick={onClose}
        style={{
          background: "rgba(0, 0, 0, 0.72)",
          backdropFilter: "blur(4px)",
        }}
        className="fixed inset-0"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descId}
        data-testid={modalTestId}
        className={panelClassName}
      >
        {children}
      </div>
    </div>
  );
}
