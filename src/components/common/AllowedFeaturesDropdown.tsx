'use client';

import React, { useEffect, useId, useRef, useState } from 'react';
import { Check, ChevronDown, Search, Shield, X } from 'lucide-react';
import {
  CRM_FEATURES,
  CRM_FEATURE_KEYS,
  CRM_FEATURE_LABEL_MAP,
  FeatureKey,
} from '@/lib/constants/features';
import { cn } from '@/lib/utils';

export interface AllowedFeaturesDropdownProps {
  selectedFeatures: FeatureKey[];
  onChange: (features: FeatureKey[]) => void;
  disabled?: boolean;
  label?: string;
  helperText?: string;
  error?: string;
}

const FEATURE_GROUPS: Array<'CRM Modules' | 'Office Activities' | 'Recruitment'> = [
  'CRM Modules',
  'Office Activities',
  'Recruitment',
];

export function AllowedFeaturesDropdown({
  selectedFeatures,
  onChange,
  disabled = false,
  label = 'Allowed Features',
  helperText,
  error,
}: AllowedFeaturesDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const id = useId();

  useEffect(() => {
    function handleOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleOutside);
    }
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      inputRef.current?.focus();
    } else {
      setSearch('');
    }
  }, [isOpen]);

  const toggleFeature = (key: FeatureKey) => {
    if (disabled) return;
    if (selectedFeatures.includes(key)) {
      onChange(selectedFeatures.filter((k) => k !== key));
    } else {
      onChange([...selectedFeatures, key]);
    }
  };

  const selectAll = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!disabled) onChange([...CRM_FEATURE_KEYS]);
  };

  const clearAll = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!disabled) onChange([]);
  };

  const removeFeature = (key: FeatureKey, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!disabled) {
      onChange(selectedFeatures.filter((k) => k !== key));
    }
  };

  const q = search.trim().toLowerCase();

  return (
    <div className="w-full flex flex-col gap-1.5" ref={containerRef}>
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-xs font-bold text-slate-700 uppercase tracking-wider">
          {label}
        </label>
        <span className="text-[11px] font-medium text-slate-500">
          {selectedFeatures.length} of {CRM_FEATURE_KEYS.length} selected
        </span>
      </div>

      <div className="relative">
        <div
          id={id}
          role="button"
          tabIndex={disabled ? -1 : 0}
          aria-expanded={isOpen}
          onClick={() => !disabled && setIsOpen((prev) => !prev)}
          onKeyDown={(e) => {
            if ((e.key === 'Enter' || e.key === ' ') && !disabled) {
              e.preventDefault();
              setIsOpen((prev) => !prev);
            }
          }}
          className={cn(
            'flex min-h-10 w-full items-center justify-between gap-2 rounded-xl border bg-white px-3 py-2 text-left text-xs transition-colors shadow-2xs',
            disabled
              ? 'bg-slate-50 text-slate-500 cursor-not-allowed border-slate-200'
              : 'border-slate-300 hover:border-slate-400 cursor-pointer focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500',
            error && 'border-rose-400',
          )}
        >
          <div className="flex flex-wrap items-center gap-1.5 flex-1 pr-1">
            {selectedFeatures.length === 0 ? (
              <span className="text-slate-400">Select allowed features...</span>
            ) : (
              <>
                {selectedFeatures.slice(0, 5).map((key) => (
                  <span
                    key={key}
                    className="inline-flex items-center gap-1 rounded-md bg-rose-50 text-rose-800 border border-rose-200/80 px-2 py-0.5 text-[11px] font-semibold"
                  >
                    <span>{CRM_FEATURE_LABEL_MAP[key] || key}</span>
                    {!disabled && (
                      <span
                        role="button"
                        tabIndex={0}
                        onClick={(e) => removeFeature(key, e)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            removeFeature(key, e as unknown as React.MouseEvent);
                          }
                        }}
                        className="hover:text-rose-950 cursor-pointer"
                        aria-label={`Remove ${CRM_FEATURE_LABEL_MAP[key] || key}`}
                      >
                        <X className="h-3 w-3" />
                      </span>
                    )}
                  </span>
                ))}
                {selectedFeatures.length > 5 && (
                  <span className="inline-flex items-center rounded-md bg-slate-100 text-slate-700 border border-slate-200 px-2 py-0.5 text-[11px] font-semibold">
                    +{selectedFeatures.length - 5} more
                  </span>
                )}
              </>
            )}
          </div>

          <ChevronDown
            className={cn(
              'h-4 w-4 text-slate-400 shrink-0 transition-transform',
              isOpen && 'rotate-180',
            )}
          />
        </div>

        {isOpen && !disabled && (
          <div className="absolute z-50 mt-1.5 w-full rounded-xl border border-slate-200 bg-white shadow-lg overflow-hidden">
            {/* Search & Select/Clear Controls */}
            <div className="p-2 border-b border-slate-100 bg-slate-50/80 space-y-2">
              <div className="relative">
                <Search className="h-3.5 w-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  ref={inputRef}
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Filter features..."
                  className="w-full h-8 pl-8 pr-2.5 text-xs rounded-lg border border-slate-200 bg-white text-slate-800 focus:outline-none focus:ring-1 focus:ring-rose-500"
                />
              </div>
              <div className="flex items-center justify-between px-1">
                <button
                  type="button"
                  onClick={selectAll}
                  className="text-[11px] font-semibold text-indigo-600 hover:underline cursor-pointer"
                >
                  Select All
                </button>
                <button
                  type="button"
                  onClick={clearAll}
                  className="text-[11px] font-semibold text-rose-600 hover:underline cursor-pointer"
                >
                  Clear All
                </button>
              </div>
            </div>

            {/* Grouped Feature Checkboxes */}
            <div className="max-h-60 overflow-y-auto p-2 space-y-2.5">
              {FEATURE_GROUPS.map((groupName) => {
                const items = CRM_FEATURES.filter(
                  (f) =>
                    f.group === groupName &&
                    (!q || f.label.toLowerCase().includes(q) || f.key.includes(q)),
                );
                if (items.length === 0) return null;

                return (
                  <div key={groupName} className="space-y-1">
                    <div className="px-2 text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                      <Shield className="h-3 w-3" />
                      {groupName}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
                      {items.map((item) => {
                        const checked = selectedFeatures.includes(item.key);
                        return (
                          <label
                            key={item.key}
                            className={cn(
                              'flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs cursor-pointer transition-colors border',
                              checked
                                ? 'bg-rose-50/70 border-rose-200 text-slate-900 font-semibold'
                                : 'bg-white border-transparent hover:bg-slate-50 text-slate-700',
                            )}
                          >
                            <span
                              className={cn(
                                'h-4 w-4 rounded border flex items-center justify-center shrink-0 transition-colors',
                                checked
                                  ? 'bg-rose-600 border-rose-600 text-white'
                                  : 'bg-white border-slate-300',
                              )}
                            >
                              {checked && <Check className="h-3 w-3" />}
                            </span>
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleFeature(item.key)}
                              className="sr-only"
                            />
                            <span className="truncate">{item.label}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {helperText && <p className="text-[11px] text-slate-500">{helperText}</p>}
      {error && <p className="text-[11px] font-medium text-rose-600">{error}</p>}
    </div>
  );
}
