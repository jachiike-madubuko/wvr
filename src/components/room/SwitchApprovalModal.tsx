"use client";

import { useEffect, useId, useRef } from "react";

export function SwitchApprovalModal({
  open,
  studentFirstName,
  currentLabel,
  requestedLabel,
  busy = false,
  onApprove,
  onDeny,
  onClose,
}: {
  open: boolean;
  studentFirstName: string;
  currentLabel: string;
  requestedLabel: string;
  busy?: boolean;
  onApprove: () => void;
  onDeny: () => void;
  onClose: () => void;
}) {
  const titleId = useId();
  const descId = useId();
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (open) {
      closeBtnRef.current?.focus();
    }
  }, [open]);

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
        data-testid="switch-approval-backdrop"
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
        data-testid="switch-approval-modal"
        className="relative z-10 w-full max-w-md rounded-3xl border border-white/15 bg-[#12151f] p-6 text-[#f6f1ea] shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#58b6fa]">
              Interest Switch Request
            </p>
            <h2
              id={titleId}
              className="mt-1 text-xl font-bold text-[#f6f1ea]"
              style={{ fontFamily: "var(--font-serif-display)" }}
            >
              Switch request from {studentFirstName}
            </h2>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            data-testid="switch-modal-close"
            onClick={onClose}
            className="min-h-[44px] rounded-full border border-white/15 px-3.5 py-1.5 text-xs font-semibold text-[#cbd5e1] hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#58b6fa]"
          >
            Close
          </button>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <div className="rounded-2xl border border-white/10 bg-[#0c0f18] p-4">
            <h3 className="text-[10px] font-bold uppercase tracking-wider text-[#8892b0]">
              Current
            </h3>
            <p className="mt-1 text-base font-bold text-[#f6f1ea]">
              {currentLabel}
            </p>
          </div>
          <div className="rounded-2xl border border-[#58b6fa]/35 bg-[#58b6fa]/10 p-4">
            <h3 className="text-[10px] font-bold uppercase tracking-wider text-[#93c5fd]">
              Requested
            </h3>
            <p className="mt-1 text-base font-bold text-[#f6f1ea]">
              {requestedLabel}
            </p>
          </div>
        </div>

        <p id={descId} className="mt-4 text-xs leading-relaxed text-[#cbd5e1]">
          If you approve, {studentFirstName} stays on {currentLabel} for now. The
          change does not apply immediately.
        </p>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <button
            type="button"
            data-testid="switch-modal-deny"
            disabled={busy}
            onClick={onDeny}
            className="min-h-[44px] rounded-2xl border border-[#f87171]/60 bg-[#f87171]/10 px-4 py-2.5 text-sm font-bold text-[#fca5a5] transition-colors hover:bg-[#f87171]/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#58b6fa] disabled:opacity-50"
          >
            Deny
          </button>
          <button
            type="button"
            data-testid="switch-modal-approve"
            disabled={busy}
            onClick={onApprove}
            className="min-h-[44px] rounded-2xl bg-[#48e29a] px-4 py-2.5 text-sm font-bold text-[#05070e] transition-opacity hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#58b6fa] disabled:opacity-50"
          >
            Approve
          </button>
        </div>
      </div>
    </div>
  );
}
