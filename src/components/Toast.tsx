import { useEffect } from 'react';

interface ToastProps {
  message: string;
  isError?: boolean;
  onClose: () => void;
}

export function Toast({ message, isError = false, onClose }: ToastProps) {
  useEffect(() => {
    const timer = setTimeout(onClose, 3500);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div
      className={`fixed bottom-8 left-1/2 -translate-x-1/2 px-6 py-3 rounded-full text-sm font-semibold shadow-xl z-50 animate-slideUp ${
        isError ? 'bg-[var(--accent)] text-white' : 'bg-[var(--green)] text-white'
      }`}
    >
      {message}
    </div>
  );
}
