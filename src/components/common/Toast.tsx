'use client';

import React, { createContext, useCallback, useContext, useState } from 'react';
import { AlertCircle, AlertTriangle, CheckCircle, Info, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { getErrorMessage } from '@/lib/api/errors';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface ToastItem {
  id: string;
  type: ToastType;
  title?: string;
  message: string;
  timestamp: number;
}

interface ToastContextType {
  toast: {
    success: (message: string, title?: string) => void;
    error: (message: unknown, title?: string) => void;
    warning: (message: string, title?: string) => void;
    info: (message: string, title?: string) => void;
  };
  removeToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const addToast = useCallback((type: ToastType, message: string, title?: string) => {
    const now = Date.now();

    setToasts((prev) => {
      // Prevent duplicate toasts with the identical message within 3 seconds
      const isDuplicate = prev.some(
        (t) => t.message === message && now - t.timestamp < 3000,
      );
      if (isDuplicate) {
        return prev;
      }

      const id = `${now}-${Math.random().toString(36).substring(2, 9)}`;
      const newToast: ToastItem = { id, type, title, message, timestamp: now };

      // Auto-dismiss after 4.5 seconds for short messages, or 7 seconds for longer descriptive messages
      const autoDismissDelay = message.length > 70 ? 7500 : 4500;
      setTimeout(() => {
        setToasts((current) => current.filter((t) => t.id !== id));
      }, autoDismissDelay);

      // Keep at most 4 active toasts
      return [...prev.slice(-3), newToast];
    });
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toast = {
    success: (message: string, title?: string) => addToast('success', message, title),
    error: (message: unknown, title?: string) => addToast('error', getErrorMessage(message), title),
    warning: (message: string, title?: string) => addToast('warning', message, title),
    info: (message: string, title?: string) => addToast('info', message, title),
  };

  return (
    <ToastContext.Provider value={{ toast, removeToast }}>
      {children}
      <div
        className="fixed top-4 right-4 z-50 flex flex-col gap-2 max-w-md w-full pointer-events-none p-2 sm:p-0"
        aria-live="polite"
      >
        {toasts.map((item) => (
          <ToastCard key={item.id} item={item} onDismiss={() => removeToast(item.id)} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

function ToastCard({ item, onDismiss }: { item: ToastItem; onDismiss: () => void }) {
  const configs = {
    success: {
      icon: CheckCircle,
      wrapperClass: 'bg-emerald-50 border-emerald-200 text-emerald-900',
      iconClass: 'text-emerald-600',
    },
    error: {
      icon: AlertCircle,
      wrapperClass: 'bg-rose-50 border-rose-200 text-rose-900',
      iconClass: 'text-rose-600',
    },
    warning: {
      icon: AlertTriangle,
      wrapperClass: 'bg-amber-50 border-amber-200 text-amber-900',
      iconClass: 'text-amber-600',
    },
    info: {
      icon: Info,
      wrapperClass: 'bg-teal-50 border-teal-200 text-teal-900',
      iconClass: 'text-teal-600',
    },
  };

  const config = configs[item.type];
  const Icon = config.icon;

  return (
    <div
      className={cn(
        'pointer-events-auto flex items-start gap-3 rounded-xl border p-3.5 shadow-lg transition-all animate-in slide-in-from-top-2 duration-200',
        config.wrapperClass,
      )}
      role="alert"
    >
      <Icon className={cn('h-5 w-5 shrink-0 mt-0.5', config.iconClass)} />

      <div className="flex-1 text-xs">
        {item.title && <div className="font-semibold text-slate-900 mb-0.5">{item.title}</div>}
        <div className="leading-relaxed font-medium">{item.message}</div>
      </div>

      <button
        onClick={onDismiss}
        className="text-slate-400 hover:text-slate-700 transition-colors rounded p-0.5"
        aria-label="Dismiss notification"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context.toast;
}
