import { useContext } from 'react';
import { AlertCircle, CheckCircle, Info } from 'lucide-react';
import { ToastContext } from '@/context/ToastContext';

const ICONS = { success: CheckCircle, error: AlertCircle, info: Info };

const TYPE_STYLE = {
  success: 'bg-emerald-900/90 border-emerald-500 text-emerald-100',
  error: 'bg-rose-900/90 border-rose-500 text-rose-100',
  info: 'bg-slate-800/90 border-slate-600 text-slate-200',
};

export function ToastProvider({ children }) {
  const { show, toasts } = useContext(ToastContext);
  return (
    <>
      {children}
      <div className="fixed top-5 right-5 z-[100] flex flex-col gap-2 pointer-events-none">
        {toasts.map((t) => {
          const Icon = ICONS[t.type];
          return (
            <div
              key={t.id}
              className={`pointer-events-auto px-4 py-3 rounded-xl border text-xs font-medium flex items-center gap-3 min-w-[250px] shadow-xl animate-in fade-in slide-in-from-top-4 duration-300 ${
                TYPE_STYLE[t.type]
              }`}
            >
              <Icon size={17} />
              <span>{t.msg}</span>
            </div>
          );
        })}
      </div>
    </>
  );
}

export const useToast = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
};
