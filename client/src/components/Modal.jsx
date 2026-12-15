import { useEffect, useRef } from 'react';

export default function Modal({ children, onClose, label, className = '' }) {
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    const previous = document.activeElement;
    const overflow = document.body.style.overflow;
    dialog.showModal();
    document.body.style.overflow = 'hidden';
    return () => {
      dialog.close();
      document.body.style.overflow = overflow;
      if (previous?.isConnected) previous.focus();
    };
  }, []);

  return (
    <dialog
      ref={ref}
      className={`fixed inset-0 m-auto p-0 bg-paper text-ink rounded-2xl border border-ink/15 shadow-2xl max-w-[94vw] max-h-[90dvh] overflow-y-auto backdrop:bg-black/75 backdrop:backdrop-blur-sm ${className}`}
      aria-label={label}
      onCancel={(event) => {
        event.preventDefault();
        event.stopPropagation();
        onClose();
      }}
      onClick={(event) => {
        if (event.target !== ref.current) return;
        const bounds = ref.current.getBoundingClientRect();
        if (
          event.clientX < bounds.left ||
          event.clientX > bounds.right ||
          event.clientY < bounds.top ||
          event.clientY > bounds.bottom
        ) {
          onClose();
        }
      }}
    >
      <button
        type="button"
        className="absolute top-3.5 right-3.5 z-30 w-9 h-9 rounded-full bg-stone hover:bg-ink text-ink hover:text-bone border border-ink/10 flex items-center justify-center text-lg leading-none transition-colors cursor-pointer"
        aria-label={`Close ${label}`}
        onClick={onClose}
      >
        ×
      </button>
      {children}
    </dialog>
  );
}
