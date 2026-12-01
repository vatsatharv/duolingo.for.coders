import { createContext, ReactNode, useCallback, useContext, useRef, useState } from "react";

type Kind = "success" | "error" | "info";
interface ToastItem { id: number; message: string; kind: Kind }
type Notify = (message: string, kind?: Kind) => void;

const ToastContext = createContext<Notify>(() => {});

// Short messages that disappear by themselves, e.g. "Lesson marked as complete."
export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const nextId = useRef(1);

  const notify = useCallback<Notify>((message, kind = "info") => {
    const id = nextId.current++;
    setItems((list) => [...list, { id, message, kind }]);
    setTimeout(() => setItems((list) => list.filter((t) => t.id !== id)), 4000);
  }, []);

  return (
    <ToastContext.Provider value={notify}>
      {children}
      <div className="toast-region" role="status" aria-live="polite">
        {items.map((t) => (
          <div key={t.id} className={`toast toast-${t.kind}`}>{t.message}</div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
