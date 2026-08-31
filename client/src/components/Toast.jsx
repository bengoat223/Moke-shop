import React from 'react';
import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import { useState } from 'react';

export const ToastContainer = () => {
  const [toasts, setToasts] = useState([]);

  const addToast = (toast) => {
    setToasts((prev) => [...prev, { id: Date.now(), ...toast }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== Date.now()));
    }, 4500);
  };

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3 max-w-md w-full pointer-events-none">
      {toasts.map((toast) => {
        let badgeBg = 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30';
        let Icon = CheckCircle2;

        if (toast.type === 'error') {
          badgeBg = 'bg-rose-500/20 text-rose-300 border-rose-500/30';
          Icon = AlertCircle;
        } else if (toast.type === 'warning') {
          badgeBg = 'bg-amber-500/20 text-amber-300 border-amber-500/30';
          Icon = AlertTriangle;
        } else if (toast.type === 'info') {
          badgeBg = 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30';
          Icon = Info;
        }

        return (
          <div
            key={toast.id}
            className="pointer-events-auto glass-panel rounded-2xl p-4 flex items-start gap-3.5 transition-all duration-200 transform translate-y-0 shadow-2xl border border-white/15"
          >
            <div className={`p-2 rounded-xl border ${badgeBg}`}>
              <Icon className="w-4 h-4 flex-shrink-0" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-xs font-semibold text-white tracking-wide mb-0.5 flex items-center justify-between">
                <span>{toast.title}</span>
                <span className="text-[10px] text-slate-400 font-mono">Notification</span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed break-words">
                {toast.message}
              </p>
            </div>
            <button
              onClick={() => removeToast(toast.id)}
              className="text-slate-400 hover:text-white hover:bg-white/10 p-1.5 rounded-lg transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};