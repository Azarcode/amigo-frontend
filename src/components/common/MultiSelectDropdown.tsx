'use client';

import React, { useState, useRef, useEffect, useId } from 'react';
import { Check, ChevronDown, Loader2, Search, X } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface MultiSelectOption {
  value: string;
  label: string;
  subLabel?: string;
  badge?: string;
  disabled?: boolean;
}

export interface MultiSelectDropdownProps {
  options: MultiSelectOption[];
  values?: string[];
  selectedValues?: string[];
  onChange: (values: string[]) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  disabled?: boolean;
  isLoading?: boolean;
  label?: string;
  error?: string;
  className?: string;
  maxDisplayChips?: number;
}

export function MultiSelectDropdown({
  options,
  values,
  selectedValues,
  onChange,
  placeholder = 'Select options...',
  searchPlaceholder = 'Search...',
  disabled = false,
  isLoading = false,
  label,
  error,
  className,
  maxDisplayChips = 4,
}: MultiSelectDropdownProps) {
  const currentValues = values ?? selectedValues ?? [];
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const id = useId();

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      inputRef.current?.focus();
    } else {
      setSearch('');
    }
  }, [isOpen]);

  const selectedOptions = options.filter((opt) => currentValues.includes(opt.value));

  const filteredOptions = options.filter((opt) => {
    const q = search.toLowerCase().trim();
    if (!q) return true;
    return (
      opt.label.toLowerCase().includes(q) ||
      (opt.subLabel && opt.subLabel.toLowerCase().includes(q)) ||
      (opt.badge && opt.badge.toLowerCase().includes(q))
    );
  });

  const toggleOption = (val: string) => {
    if (currentValues.includes(val)) {
      onChange(currentValues.filter((v) => v !== val));
    } else {
      onChange([...currentValues, val]);
    }
  };

  const removeValue = (val: string, e: React.MouseEvent) => {
    e.stopPropagation();
    onChange(currentValues.filter((v) => v !== val));
  };

  const clearAll = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange([]);
  };

  return (
    <div className={cn('w-full flex flex-col gap-1.5', className)} ref={containerRef}>
      {label && (
        <label htmlFor={id} className="text-sm font-medium text-slate-700">
          {label}
        </label>
      )}

      <div className="relative">
        <div
          id={id}
          role="button"
          tabIndex={0}
          onClick={() => !disabled && setIsOpen((prev) => !prev)}
          onKeyDown={(e) => {
            if ((e.key === 'Enter' || e.key === ' ') && !disabled) {
              e.preventDefault();
              setIsOpen((prev) => !prev);
            }
          }}
          className={cn(
            'flex min-h-10 w-full flex-wrap items-center justify-between gap-2 rounded-xl border bg-white px-3 py-1.5 text-left text-sm transition-colors cursor-pointer shadow-2xs',
            'border-slate-200 hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500',
            disabled && 'bg-slate-50 text-slate-400 cursor-not-allowed border-slate-200',
            error && 'border-rose-400 focus:border-rose-500',
          )}
        >
          <div className="flex flex-wrap items-center gap-1.5 flex-1 pr-1">
            {isLoading ? (
              <span className="flex items-center gap-1.5 text-slate-400 py-0.5 text-sm">
                <Loader2 className="h-4 w-4 animate-spin" />
                Loading...
              </span>
            ) : selectedOptions.length > 0 ? (
              <>
                {selectedOptions.slice(0, maxDisplayChips).map((opt) => (
                  <span
                    key={opt.value}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-50 text-indigo-800 border border-indigo-200/90 px-2.5 py-1 text-xs font-semibold"
                  >
                    <span>{opt.label}</span>
                    {!disabled && (
                      <span
                        role="button"
                        tabIndex={0}
                        onClick={(e) => removeValue(opt.value, e)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            onChange(currentValues.filter((v) => v !== opt.value));
                          }
                        }}
                        className="rounded hover:bg-indigo-200/70 p-0.5 text-indigo-600 hover:text-indigo-900"
                        title="Remove"
                      >
                        <X className="h-3 w-3" />
                      </span>
                    )}
                  </span>
                ))}
                {selectedOptions.length > maxDisplayChips && (
                  <span className="text-xs font-semibold text-slate-600 bg-slate-100 rounded-lg px-2 py-1 border border-slate-200">
                    +{selectedOptions.length - maxDisplayChips} more
                  </span>
                )}
              </>
            ) : (
              <span className="text-slate-400 py-0.5 text-sm">{placeholder}</span>
            )}
          </div>

          <div className="flex items-center gap-1.5 shrink-0 text-slate-400">
            {currentValues.length > 0 && !disabled && (
              <span
                role="button"
                tabIndex={0}
                onClick={clearAll}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onChange([]);
                  }
                }}
                className="rounded p-1 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
                title="Clear all"
              >
                <X className="h-3.5 w-3.5" />
              </span>
            )}
            <ChevronDown
              className={cn(
                'h-4 w-4 transition-transform duration-200',
                isOpen && 'rotate-180 text-slate-700',
              )}
            />
          </div>
        </div>

        {isOpen && (
          <div className="absolute left-0 top-full z-50 mt-1.5 max-h-64 w-full min-w-[260px] rounded-xl border border-slate-200 bg-white shadow-xl overflow-hidden animate-in fade-in-50 zoom-in-95 duration-100">
            {/* Search Input */}
            <div className="p-2.5 border-b border-slate-100 bg-slate-50/70">
              <div className="relative flex items-center">
                <Search className="absolute left-3 h-4 w-4 text-slate-400" />
                <input
                  ref={inputRef}
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={searchPlaceholder}
                  className="h-9 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/30"
                />
              </div>
            </div>

            {/* Options List */}
            <div className="max-h-52 overflow-y-auto p-1.5 text-sm">
              {filteredOptions.length === 0 ? (
                <div className="py-5 text-center text-sm text-slate-400">
                  No matching options found
                </div>
              ) : (
                filteredOptions.map((opt) => {
                  const isSelected = currentValues.includes(opt.value);
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      disabled={opt.disabled}
                      onClick={() => toggleOption(opt.value)}
                      className={cn(
                        'flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors',
                        isSelected
                          ? 'bg-indigo-50 text-indigo-900 font-semibold'
                          : 'text-slate-700 hover:bg-slate-100/80',
                        opt.disabled && 'opacity-40 cursor-not-allowed',
                      )}
                    >
                      <div className="flex flex-col truncate pr-2">
                        <div className="flex items-center gap-2 truncate">
                          <span className="truncate">{opt.label}</span>
                          {opt.badge && (
                            <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200 shrink-0">
                              {opt.badge}
                            </span>
                          )}
                        </div>
                        {opt.subLabel && (
                          <span className="text-xs text-slate-400 truncate">
                            {opt.subLabel}
                          </span>
                        )}
                      </div>

                      <div
                        className={cn(
                          'flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-md border transition-colors',
                          isSelected
                            ? 'border-indigo-600 bg-indigo-600 text-white'
                            : 'border-slate-300 bg-white',
                        )}
                      >
                        {isSelected && <Check className="h-3 w-3 stroke-[3]" />}
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        )}
      </div>

      {error && <p className="text-xs text-rose-500 font-medium">{error}</p>}
    </div>
  );
}
