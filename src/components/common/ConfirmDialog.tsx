'use client';

import React from 'react';
import { AlertTriangle, Info, Trash2 } from 'lucide-react';
import { Button } from './Button';
import { Modal } from './Modal';

export interface ConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void | Promise<void>;
  title: string;
  message: React.ReactNode;
  confirmText?: string;
  cancelText?: string;
  variant?: 'danger' | 'warning' | 'primary';
  isLoading?: boolean;
}

export function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  variant = 'danger',
  isLoading = false,
}: ConfirmDialogProps) {
  const iconConfig = {
    danger: {
      icon: Trash2,
      bg: 'bg-rose-50 text-rose-600 border border-rose-200/80',
      btnVariant: 'danger' as const,
    },
    warning: {
      icon: AlertTriangle,
      bg: 'bg-amber-50 text-amber-600 border border-amber-200/80',
      btnVariant: 'primary' as const,
    },
    primary: {
      icon: Info,
      bg: 'bg-indigo-50 text-indigo-600 border border-indigo-200/80',
      btnVariant: 'primary' as const,
    },
  };

  const { icon: Icon, bg, btnVariant } = iconConfig[variant];

  return (
    <Modal isOpen={isOpen} onClose={() => (!isLoading ? onClose() : null)} maxWidth="sm">
      <div className="flex flex-col items-center text-center sm:text-left sm:flex-row sm:items-start gap-3.5 py-1">
        <div className={`p-2.5 rounded-xl shrink-0 ${bg}`}>
          <Icon className="h-5 w-5" />
        </div>

        <div className="flex-1">
          <h3 className="text-sm font-semibold text-slate-900 tracking-tight">{title}</h3>
          <div className="mt-1 text-xs text-slate-500 leading-relaxed">{message}</div>
        </div>
      </div>

      <div className="mt-4 flex flex-col-reverse sm:flex-row items-center justify-end gap-2 border-t border-slate-100 pt-3">
        <Button
          variant="outline"
          size="sm"
          type="button"
          onClick={onClose}
          disabled={isLoading}
          className="w-full sm:w-auto"
        >
          {cancelText}
        </Button>
        <Button
          variant={btnVariant}
          size="sm"
          type="button"
          onClick={onConfirm}
          isLoading={isLoading}
          className="w-full sm:w-auto"
        >
          {confirmText}
        </Button>
      </div>
    </Modal>
  );
}
