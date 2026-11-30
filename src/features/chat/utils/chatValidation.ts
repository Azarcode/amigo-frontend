export const MAX_CHAT_MESSAGE_LENGTH = 2000;

const DISALLOWED_PATTERNS: { pattern: RegExp; message: string }[] = [
  {
    pattern: /data:(image|video|audio|application)\//i,
    message: 'Images, audio, video, or file data URLs are not permitted.',
  },
  {
    pattern: /blob:/i,
    message: 'Media blob links are not permitted.',
  },
  {
    pattern: /<\s*(img|video|audio|source|iframe|object|embed|svg|script)\b/i,
    message: 'Embedded media or HTML tags are not permitted.',
  },
];

export function validateGroupChatInput(raw: string): {
  valid: boolean;
  normalized: string;
  error?: string;
} {
  if (typeof raw !== 'string') {
    return { valid: false, normalized: '', error: 'Message must be text or emojis.' };
  }

  const normalized = raw.replace(/\r\n/g, '\n').trim();
  if (!normalized) {
    return {
      valid: false,
      normalized: '',
      error: 'Message cannot be empty or whitespace only.',
    };
  }

  if (normalized.length > MAX_CHAT_MESSAGE_LENGTH) {
    return {
      valid: false,
      normalized,
      error: `Message cannot exceed ${MAX_CHAT_MESSAGE_LENGTH} characters.`,
    };
  }

  for (const check of DISALLOWED_PATTERNS) {
    if (check.pattern.test(normalized)) {
      return { valid: false, normalized, error: check.message };
    }
  }

  return { valid: true, normalized };
}

export function getLocalDateKey(dateInput: Date | string = new Date()): string {
  const d = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function shiftDateKey(dateKey: string, deltaDays: number): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, (d || 1) + deltaDays);
  return getLocalDateKey(dt);
}

export function formatChatDateLabel(dateKey: string): string {
  const today = getLocalDateKey(new Date());
  const yesterday = shiftDateKey(today, -1);
  if (dateKey === today) return 'Today';
  if (dateKey === yesterday) return 'Yesterday';
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  return dt.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}
