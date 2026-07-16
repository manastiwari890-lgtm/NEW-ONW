import { X } from 'lucide-react';

export default function Modal({ open, onClose, title, children, maxWidth = 'max-w-md' }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-ink-950/40" onClick={onClose} />
      <div className={`relative bg-white rounded-2xl shadow-card-hover w-full ${maxWidth} max-h-[85vh] overflow-y-auto scrollbar-thin`}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-ink-900/5 sticky top-0 bg-white z-10">
          <h2 className="font-display font-semibold text-lg">{title}</h2>
          <button onClick={onClose} className="text-ink-700/40 hover:text-ink-900 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}
