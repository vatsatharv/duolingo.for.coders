import { ReactNode, useEffect, useRef } from "react";
import { Button } from "./ui";

interface ModalProps {
  title: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
  closeLabel?: string;
}

// A simple dialog: closes with Esc, a click outside, or the Close button.
export function Modal({ title, onClose, children, footer, closeLabel = "Close" }: ModalProps) {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    box.current?.focus();
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        ref={box}
        className="modal card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
      >
        <h3 id="modal-title">{title}</h3>
        {children}
        <div className="button-row modal-footer">
          {footer}
          <Button variant="secondary" onClick={onClose}>{closeLabel}</Button>
        </div>
      </div>
    </div>
  );
}

interface ConfirmProps {
  title: string;
  message: string;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({ title, message, confirmLabel, onConfirm, onCancel }: ConfirmProps) {
  return (
    <Modal title={title} onClose={onCancel} closeLabel="Cancel" footer={<Button variant="danger" onClick={onConfirm}>{confirmLabel}</Button>}>
      <p>{message}</p>
    </Modal>
  );
}
