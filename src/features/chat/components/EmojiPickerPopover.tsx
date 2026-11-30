'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Smile } from 'lucide-react';
import { Button } from '@/components/common/Button';

const EMOJI_CATEGORIES: { label: string; emojis: string[] }[] = [
  {
    label: 'Smileys',
    emojis: [
      '😀', '😁', '😂', '🤣', '😊', '😇', '🙂', '😉',
      '😍', '🥰', '🤩', '🥳', '🤔', '🤗', '🤝', '🙏',
      '😎', '😮', '😅', '😢', '😭', '😤', '😴', '🤯',
    ],
  },
  {
    label: 'Gestures & People',
    emojis: [
      '👍', '👍🏽', '👎', '👏', '🙌', '👌', '✌️', '🤞',
      '💪', '👀', '🙋‍♂️', '🙋‍♀️', '👨‍💻', '👩‍💻', '👨‍🎓', '👩‍🎓',
    ],
  },
  {
    label: 'CRM & Office',
    emojis: [
      '✅', '✔️', '❌', '⚠️', '📌', '📍', '📅', '⏰',
      '📞', '💬', '📝', '📋', '📄', '🎓', '🏫', '💼',
      '💰', '🧾', '📈', '🏆', '🚀', '⚡', '🔥', '❤️',
    ],
  },
  {
    label: 'Celebration',
    emojis: [
      '🎉', '🎊', '✨', '🌟', '💯', '👏🏽', '🥇', '🇮🇳',
    ],
  },
];

export interface EmojiPickerPopoverProps {
  onSelectEmoji: (emoji: string) => void;
  disabled?: boolean;
}

export function EmojiPickerPopover({
  onSelectEmoji,
  disabled = false,
}: EmojiPickerPopoverProps) {
  const [open, setOpen] = useState(false);
  const [activeCatIndex, setActiveCatIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [open]);

  const activeCategory = EMOJI_CATEGORIES[activeCatIndex] ?? EMOJI_CATEGORIES[0];

  return (
    <div ref={containerRef} className="relative">
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={disabled}
        onClick={() => setOpen((prev) => !prev)}
        title="Insert Emoji"
        aria-label="Insert Emoji"
        className="h-9 w-9 p-0 rounded-lg border-slate-200 text-slate-600 hover:text-rose-600 hover:border-rose-200 cursor-pointer"
      >
        <Smile className="h-4 w-4" />
      </Button>

      {open && (
        <div className="absolute bottom-11 left-0 z-40 w-72 rounded-xl border border-slate-200 bg-white shadow-lg p-2.5 space-y-2">
          <div className="flex items-center gap-1 overflow-x-auto pb-1 border-b border-slate-100">
            {EMOJI_CATEGORIES.map((cat, idx) => (
              <button
                key={cat.label}
                type="button"
                onClick={() => setActiveCatIndex(idx)}
                className={`px-2 py-1 rounded-md text-[10px] font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                  idx === activeCatIndex
                    ? 'bg-rose-50 text-rose-700 border border-rose-200'
                    : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-8 gap-1 max-h-44 overflow-y-auto">
            {activeCategory.emojis.map((emoji) => (
              <button
                key={emoji}
                type="button"
                onClick={() => {
                  onSelectEmoji(emoji);
                }}
                className="h-8 w-8 flex items-center justify-center rounded-md text-lg hover:bg-slate-100 active:scale-95 transition cursor-pointer"
                title={`Insert ${emoji}`}
              >
                {emoji}
              </button>
            ))}
          </div>

          <div className="text-[10px] text-slate-400 border-t border-slate-100 pt-1.5 flex items-center justify-between">
            <span>Unicode emojis supported</span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="text-slate-500 hover:text-slate-800 font-semibold cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
