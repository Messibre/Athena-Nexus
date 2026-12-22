import React, { useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import Button from "./Button";
import Notice from "./Notice";

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

const Dialog = ({
  open,
  onClose,
  title,
  children,
  footer,
  wide = false,
  closable = true,
}) => {
  const panelRef = useRef(null);
  const closeRef = useRef(onClose);
  const titleId = useId();
  closeRef.current = closable ? onClose : undefined;

  useEffect(() => {
    if (!open) return undefined;

    const opener = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const panel = panelRef.current;
    (panel.querySelector("[data-autofocus]") || panel).focus();

    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        closeRef.current?.();
        return;
      }
      if (event.key !== "Tab") return;

      const items = [...panel.querySelectorAll(FOCUSABLE)];
      if (!items.length) {
        event.preventDefault();
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      const inside = panel.contains(document.activeElement);
      if (
        event.shiftKey &&
        (document.activeElement === first ||
          document.activeElement === panel ||
          !inside)
      ) {
        event.preventDefault();
        last.focus();
      } else if (
        !event.shiftKey &&
        (document.activeElement === last || !inside)
      ) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      opener?.focus?.({ preventScroll: true });
    };
  }, [open]);

  if (!open) return null;

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-end justify-center overflow-y-auto bg-[#151918]/60 p-3 sm:items-center sm:p-6">
      <div
        aria-hidden="true"
        className="fixed inset-0"
        onClick={() => closeRef.current?.()}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={`relative flex max-h-[calc(100dvh-1.5rem)] w-full flex-col rounded border border-line bg-page focus:outline-none ${wide ? "max-w-3xl" : "max-w-lg"}`}
      >
        <div className="flex items-start justify-between gap-4 px-5 pt-5 sm:px-6">
          <h2 id={titleId} className="min-w-0 pt-1.5 text-xl font-light">
            {title}
          </h2>
          {closable && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="-mr-2 flex h-11 w-11 shrink-0 items-center justify-center rounded text-muted transition-colors hover:text-strong"
            >
              <X size={20} strokeWidth={1.5} aria-hidden="true" />
            </button>
          )}
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-6 pt-3 sm:px-6">
          {children}
        </div>
        {footer && (
          <div className="flex flex-col-reverse gap-3 border-t border-line px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
};

// Use before every delete. Say in "children" exactly what goes away.
export const ConfirmDialog = ({
  open,
  title,
  children,
  confirmLabel,
  busyLabel = "Working",
  cancelLabel = "Keep it",
  busy = false,
  error,
  onConfirm,
  onClose,
}) => (
  <Dialog
    open={open}
    onClose={onClose}
    title={title}
    closable={!busy}
    footer={
      <>
        <Button
          variant="secondary"
          onClick={onClose}
          disabled={busy}
          data-autofocus
        >
          {cancelLabel}
        </Button>
        <Button
          variant="danger"
          onClick={onConfirm}
          busy={busy}
          busyLabel={busyLabel}
        >
          {confirmLabel}
        </Button>
      </>
    }
  >
    {children}
    {error && (
      <Notice tone="bad" className="mt-4">
        {error}
      </Notice>
    )}
  </Dialog>
);

export default Dialog;
