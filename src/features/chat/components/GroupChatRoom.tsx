'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { io, type Socket } from 'socket.io-client';
import {
  AlertCircle,
  Building2,
  Calendar,
  ChevronLeft,
  ChevronRight,
  MessageSquare,
  RefreshCw,
  Send,
  ShieldAlert,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { Card, CardContent } from '@/components/common/Card';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { useToast } from '@/components/common/Toast';
import { useAuth } from '@/components/providers/AuthProvider';
import { UserRoleBadge } from '@/features/users/components/UserRoleBadge';
import { getErrorMessage } from '@/lib/api/errors';
import { tokenStorage } from '@/lib/auth/token';
import { HEAD_OFFICE_BRANCH, useBranchAccess } from '@/lib/constants/branches';
import { chatApi } from '../api/chat.api';
import type { ChatDateSummary, GroupChatMessage } from '../types/chat.types';
import {
  MAX_CHAT_MESSAGE_LENGTH,
  formatChatDateLabel,
  getLocalDateKey,
  shiftDateKey,
  validateGroupChatInput,
} from '../utils/chatValidation';
import { EmojiPickerPopover } from './EmojiPickerPopover';

function getSocketBaseOrigin(): string {
  const rawApi = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';
  return rawApi.replace(/\/api\/?$/i, '');
}

export function GroupChatRoom() {
  const toast = useToast();
  const { user, canAccessGroupChat, refreshProfile } = useAuth();
  const { isSuperAdmin, accessibleBranches } = useBranchAccess();

  const [branchOptions, setBranchOptions] = useState<string[]>(accessibleBranches);
  const [selectedBranch, setSelectedBranch] = useState<string>(
    accessibleBranches[0] || HEAD_OFFICE_BRANCH,
  );

  const todayKey = getLocalDateKey(new Date());
  const [selectedDate, setSelectedDate] = useState<string>(todayKey);
  const [messages, setMessages] = useState<GroupChatMessage[]>([]);
  const [activeDates, setActiveDates] = useState<ChatDateSummary[]>([]);
  const [isLoadingMessages, setIsLoadingMessages] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [draft, setDraft] = useState('');
  const [inputError, setInputError] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);

  const [socketConnected, setSocketConnected] = useState(false);
  const [socketStatusText, setSocketStatusText] = useState('Connecting...');
  const [hasNewInTodayBanner, setHasNewInTodayBanner] = useState(false);

  const socketRef = useRef<Socket | null>(null);
  const selectedDateRef = useRef<string>(selectedDate);
  const selectedBranchRef = useRef<string>(selectedBranch);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    if (!canAccessGroupChat) return;
    chatApi
      .getAccessibleBranches()
      .then((list) => {
        if (list.length > 0) {
          setBranchOptions(list);
          setSelectedBranch((prev) => (list.includes(prev) ? prev : list[0]));
        }
      })
      .catch(() => {
        setBranchOptions(accessibleBranches);
      });
  }, [canAccessGroupChat, accessibleBranches]);

  useEffect(() => {
    selectedDateRef.current = selectedDate;
    if (selectedDate === getLocalDateKey(new Date())) {
      setHasNewInTodayBanner(false);
    }
  }, [selectedDate]);

  useEffect(() => {
    selectedBranchRef.current = selectedBranch;
    setHasNewInTodayBanner(false);
  }, [selectedBranch]);

  const tzOffsetMinutes = useMemo(() => new Date().getTimezoneOffset(), []);

  const loadDates = useCallback(async () => {
    if (!canAccessGroupChat || !selectedBranch) return;
    try {
      const dates = await chatApi.getActiveDates(tzOffsetMinutes, selectedBranch);
      setActiveDates(dates);
    } catch {
      // Non-blocking secondary metadata
    }
  }, [canAccessGroupChat, tzOffsetMinutes, selectedBranch]);

  const loadMessagesForDate = useCallback(
    async (dateKey: string) => {
      if (!canAccessGroupChat || !selectedBranch) return;
      setIsLoadingMessages(true);
      setLoadError(null);
      try {
        const res = await chatApi.getMessages({
          branch: selectedBranch,
          date: dateKey,
          tzOffsetMinutes,
        });
        setMessages(res.messages || []);
      } catch (err) {
        setLoadError(getErrorMessage(err));
      } finally {
        setIsLoadingMessages(false);
      }
    },
    [canAccessGroupChat, tzOffsetMinutes, selectedBranch],
  );

  // Fetch selected date messages cleanly whenever selectedDate or selectedBranch changes
  useEffect(() => {
    if (!canAccessGroupChat || !selectedBranch) return;
    void loadMessagesForDate(selectedDate);
    void loadDates();
  }, [canAccessGroupChat, selectedDate, selectedBranch, loadMessagesForDate, loadDates]);

  // Smooth auto-scroll to latest message when viewing Today
  useEffect(() => {
    if (selectedDate === getLocalDateKey(new Date()) && messages.length > 0) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages.length, selectedDate]);

  // Setup real-time Socket.IO connection scoped strictly to the active branch room
  useEffect(() => {
    if (!canAccessGroupChat || !user || !selectedBranch) return;
    const token = tokenStorage.get();
    if (!token) return;

    const socket = io(`${getSocketBaseOrigin()}/chat`, {
      auth: { token, branch: selectedBranch },
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1500,
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      setSocketConnected(true);
      setSocketStatusText('Live');
      // Sync missed messages from DB when returning / reconnecting from offline
      void loadMessagesForDate(selectedDateRef.current);
      void loadDates();
    });

    socket.on('chat:ready', () => {
      setSocketConnected(true);
      setSocketStatusText('Live');
    });

    socket.on('disconnect', () => {
      setSocketConnected(false);
      setSocketStatusText('Reconnecting...');
    });

    socket.on('connect_error', () => {
      setSocketConnected(false);
      setSocketStatusText('Offline — reconnecting...');
    });

    socket.on('chat:error', (payload: { message?: string }) => {
      const msg = payload?.message || 'Group chat permission error';
      toast.error(msg);
      if (msg.toLowerCase().includes('revoked') || msg.toLowerCase().includes('permission')) {
        void refreshProfile();
      }
    });

    socket.on('chat:message', (incoming: GroupChatMessage) => {
      if (incoming.branch && incoming.branch !== selectedBranchRef.current) {
        return;
      }
      const msgDateKey = getLocalDateKey(incoming.createdAt);
      const currentViewingDate = selectedDateRef.current;

      setActiveDates((prev) => {
        const idx = prev.findIndex((d) => d.date === msgDateKey);
        if (idx >= 0) {
          const updated = [...prev];
          updated[idx] = { ...updated[idx], count: updated[idx].count + 1 };
          return updated;
        }
        return [{ date: msgDateKey, count: 1 }, ...prev];
      });

      if (msgDateKey === currentViewingDate) {
        setMessages((prev) => {
          if (prev.some((m) => m.id === incoming.id)) return prev;
          return [...prev, incoming];
        });
      } else if (msgDateKey === getLocalDateKey(new Date())) {
        setHasNewInTodayBanner(true);
      }
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [canAccessGroupChat, user, selectedBranch, loadMessagesForDate, loadDates, refreshProfile, toast]);

  if (!canAccessGroupChat) {
    return (
      <div className="py-20 flex flex-col items-center justify-center text-center px-4">
        <div className="h-14 w-14 rounded-full bg-rose-100 flex items-center justify-center text-rose-600 mb-3">
          <ShieldAlert className="h-7 w-7" />
        </div>
        <h2 className="text-lg font-bold text-slate-900">Group Chat Access Required</h2>
        <p className="text-xs text-slate-500 max-w-md mt-1">
          Only the Super Administrator and users granted Group Chat permission in the Permissions Panel can access the CRM Group Chat.
        </p>
      </div>
    );
  }

  const draftCheck = validateGroupChatInput(draft);
  const canSend = draftCheck.valid && !isSending;

  const insertEmoji = (emoji: string) => {
    const el = textareaRef.current;
    if (!el) {
      setDraft((prev) => `${prev}${emoji}`);
      return;
    }
    const start = el.selectionStart ?? draft.length;
    const end = el.selectionEnd ?? draft.length;
    const nextValue = draft.slice(0, start) + emoji + draft.slice(end);
    setDraft(nextValue);
    setInputError(null);

    requestAnimationFrame(() => {
      el.focus();
      const cursorPos = start + emoji.length;
      el.setSelectionRange(cursorPos, cursorPos);
    });
  };

  const handleSendMessage = async () => {
    const check = validateGroupChatInput(draft);
    if (!check.valid) {
      setInputError(check.error || 'Enter a valid message.');
      return;
    }

    setInputError(null);
    setIsSending(true);
    const contentToSend = check.normalized;

    try {
      const socket = socketRef.current;
      if (socket && socket.connected) {
        const ack = await new Promise<{
          ok: boolean;
          message?: GroupChatMessage;
          error?: string;
        }>((resolve) => {
          socket.emit(
            'chat:send',
            { content: contentToSend, branch: selectedBranchRef.current },
            (resp: { ok: boolean; message?: GroupChatMessage; error?: string }) => {
              resolve(resp || { ok: false, error: 'No response from server' });
            },
          );
        });

        if (!ack.ok) {
          throw new Error(ack.error || 'Failed to send message');
        }
        if (ack.message) {
          const msg = ack.message;
          const msgDateKey = getLocalDateKey(msg.createdAt);
          if (selectedDateRef.current !== msgDateKey) {
            setSelectedDate(msgDateKey);
          } else {
            setMessages((prev) =>
              prev.some((m) => m.id === msg.id) ? prev : [...prev, msg],
            );
          }
        }
      } else {
        const saved = await chatApi.sendMessage(contentToSend, selectedBranchRef.current);
        const msgDateKey = getLocalDateKey(saved.createdAt);
        if (selectedDateRef.current !== msgDateKey) {
          setSelectedDate(msgDateKey);
        } else {
          setMessages((prev) =>
            prev.some((m) => m.id === saved.id) ? prev : [...prev, saved],
          );
        }
        void loadDates();
      }

      setDraft('');
      setInputError(null);
    } catch (err) {
      const msg = getErrorMessage(err);
      setInputError(msg);
      toast.error(msg);
    } finally {
      setIsSending(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (canSend) {
        void handleSendMessage();
      }
    }
  };

  const isViewingToday = selectedDate === getLocalDateKey(new Date());

  return (
    <div className="space-y-3 max-w-5xl mx-auto">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <MessageSquare className="h-5 w-5 text-rose-600" />
            Branch Group Chat
            <span className="inline-flex items-center gap-1 rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
              <Building2 className="h-3 w-3" />
              {selectedBranch}
            </span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Branch team conversation for {selectedBranch} • Text &amp; Emojis only
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
              socketConnected
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : 'bg-amber-50 text-amber-700 border-amber-200'
            }`}
          >
            {socketConnected ? (
              <Wifi className="h-3 w-3" />
            ) : (
              <WifiOff className="h-3 w-3" />
            )}
            {socketStatusText}
          </span>

          <Button
            type="button"
            variant="outline"
            size="xs"
            onClick={() => {
              void loadMessagesForDate(selectedDate);
              void loadDates();
            }}
            disabled={isLoadingMessages}
            className="text-xs cursor-pointer"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 mr-1 ${isLoadingMessages ? 'animate-spin' : ''}`}
            />
            Sync
          </Button>
        </div>
      </div>

      {/* Branch Switcher (Super Admin or Multi-Branch Access) */}
      {(isSuperAdmin || branchOptions.length > 1) && (
        <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 shadow-2xs">
          <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-slate-500 mr-1">
            <Building2 className="h-3.5 w-3.5 text-indigo-600" />
            Branch Chat:
          </span>
          {branchOptions.map((b) => {
            const active = selectedBranch === b;
            return (
              <button
                key={b}
                type="button"
                onClick={() => setSelectedBranch(b)}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {b}
              </button>
            );
          })}
        </div>
      )}

      {/* Main Chat Container */}
      <Card className="border border-slate-200/90 shadow-xs overflow-hidden flex flex-col h-[calc(100vh-11.5rem)] min-h-[480px]">
        {/* Date-Wise History Navigation Bar */}
        <div className="px-3.5 py-2.5 border-b border-slate-100 bg-slate-50/70 space-y-2 shrink-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-rose-600" />
              <span className="text-xs font-bold text-slate-800">
                Date-Wise History:
              </span>
              <span className="text-xs font-semibold text-indigo-700">
                {formatChatDateLabel(selectedDate)}
              </span>
            </div>

            <div className="flex items-center gap-1.5 flex-wrap">
              <Button
                type="button"
                variant="outline"
                size="xs"
                onClick={() => setSelectedDate((d) => shiftDateKey(d, -1))}
                title="Previous Day"
                className="h-7 px-2 text-xs cursor-pointer"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </Button>

              <input
                type="date"
                aria-label="Select chat date"
                max={getLocalDateKey(new Date())}
                value={selectedDate}
                onChange={(e) => {
                  if (e.target.value) setSelectedDate(e.target.value);
                }}
                className="h-7 rounded-lg border border-slate-200 bg-white px-2 text-xs font-medium text-slate-800 focus:border-rose-500 focus:outline-none"
              />

              <Button
                type="button"
                variant="outline"
                size="xs"
                disabled={isViewingToday}
                onClick={() => setSelectedDate((d) => shiftDateKey(d, 1))}
                title="Next Day"
                className="h-7 px-2 text-xs cursor-pointer"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </Button>

              {!isViewingToday && (
                <Button
                  type="button"
                  size="xs"
                  onClick={() => setSelectedDate(getLocalDateKey(new Date()))}
                  className="h-7 px-2.5 text-xs bg-rose-600 hover:bg-rose-700 text-white cursor-pointer"
                >
                  Today
                </Button>
              )}
            </div>
          </div>

          {activeDates.length > 0 && (
            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 shrink-0">
                Active Dates:
              </span>
              {activeDates.slice(0, 12).map((d) => {
                const active = d.date === selectedDate;
                return (
                  <button
                    key={d.date}
                    type="button"
                    onClick={() => setSelectedDate(d.date)}
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
                      active
                        ? 'bg-rose-600 text-white font-semibold'
                        : 'bg-white border border-slate-200 text-slate-600 hover:border-slate-300 hover:text-slate-900'
                    }`}
                  >
                    <span>{formatChatDateLabel(d.date)}</span>
                    <span
                      className={`text-[10px] px-1 rounded ${
                        active
                          ? 'bg-rose-700 text-rose-100'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {d.count}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Jump to Today notification banner if live message arrives while browsing past date */}
        {hasNewInTodayBanner && !isViewingToday && (
          <div className="px-3.5 py-2 bg-indigo-50 border-b border-indigo-200 flex items-center justify-between text-xs text-indigo-800 shrink-0">
            <span className="font-medium">
              New group message received in Today&apos;s chat.
            </span>
            <button
              type="button"
              onClick={() => setSelectedDate(getLocalDateKey(new Date()))}
              className="font-bold underline hover:text-indigo-950 cursor-pointer"
            >
              Jump to Today
            </button>
          </div>
        )}

        {/* Messages Feed */}
        <CardContent className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50/30">
          {isLoadingMessages ? (
            <div className="h-full flex flex-col items-center justify-center gap-2 text-xs text-slate-500">
              <LoadingSpinner size="md" />
              <span>Loading messages for {formatChatDateLabel(selectedDate)}...</span>
            </div>
          ) : loadError ? (
            <div className="h-full flex flex-col items-center justify-center gap-2.5 text-center px-4">
              <AlertCircle className="h-6 w-6 text-rose-500" />
              <p className="text-xs font-medium text-rose-700">{loadError}</p>
              <Button
                type="button"
                variant="outline"
                size="xs"
                onClick={() => void loadMessagesForDate(selectedDate)}
              >
                Retry
              </Button>
            </div>
          ) : messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center px-4 space-y-1.5">
              <div className="h-10 w-10 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center">
                <MessageSquare className="h-5 w-5" />
              </div>
              <p className="text-xs font-semibold text-slate-600">
                No messages recorded on {formatChatDateLabel(selectedDate)}
              </p>
              <p className="text-[11px] text-slate-400 max-w-sm">
                {isViewingToday
                  ? 'Start the conversation with a text message or emoji below.'
                  : 'Select Today to send a new message, or pick another date from the history bar.'}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {messages.map((msg) => {
                const isOwn = msg.senderId === user?.id;
                const created = new Date(msg.createdAt);
                const dateDisplay = created.toLocaleDateString('en-IN', {
                  day: '2-digit',
                  month: 'short',
                  year: 'numeric',
                });
                const timeDisplay = created.toLocaleTimeString('en-IN', {
                  hour: '2-digit',
                  minute: '2-digit',
                });

                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${
                      isOwn ? 'items-end' : 'items-start'
                    }`}
                  >
                    <div
                      className={`max-w-[85%] sm:max-w-[72%] rounded-2xl px-3.5 py-2.5 shadow-2xs border ${
                        isOwn
                          ? 'bg-rose-600 text-white border-rose-600 rounded-br-sm'
                          : 'bg-white text-slate-900 border-slate-200/90 rounded-bl-sm'
                      }`}
                    >
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <span
                          className={`text-[11px] font-bold ${
                            isOwn ? 'text-rose-100' : 'text-slate-900'
                          }`}
                        >
                          {isOwn ? `${msg.sender.name} (You)` : msg.sender.name}
                        </span>
                        {!isOwn && (
                          <UserRoleBadge role={msg.sender.role as any} />
                        )}
                      </div>

                      <p
                        className={`text-xs sm:text-[13px] leading-relaxed whitespace-pre-wrap break-words ${
                          isOwn ? 'text-white' : 'text-slate-800'
                        }`}
                      >
                        {msg.content}
                      </p>

                      <div
                        className={`mt-1.5 text-[10px] flex items-center justify-end gap-1.5 ${
                          isOwn ? 'text-rose-100/90' : 'text-slate-400'
                        }`}
                      >
                        <span>{dateDisplay}</span>
                        <span>&bull;</span>
                        <span className="font-medium">{timeDisplay}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>
          )}
        </CardContent>

        {/* Simple Text & Emoji-Only Message Composer */}
        <div className="p-3 border-t border-slate-200 bg-white shrink-0 space-y-1.5">
          {inputError && (
            <div className="text-[11px] text-rose-600 font-medium flex items-center gap-1">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
              <span>{inputError}</span>
            </div>
          )}

          <div className="flex items-end gap-2">
            <EmojiPickerPopover
              onSelectEmoji={insertEmoji}
              disabled={isSending}
            />

            <div className="flex-1">
              <textarea
                ref={textareaRef}
                rows={1}
                value={draft}
                maxLength={MAX_CHAT_MESSAGE_LENGTH}
                onChange={(e) => {
                  setDraft(e.target.value);
                  if (inputError) setInputError(null);
                }}
                onKeyDown={handleKeyDown}
                placeholder="Type a text message or add emojis... (Enter to send, Shift+Enter for new line)"
                className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:border-rose-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-rose-500/20 max-h-28"
              />
            </div>

            <Button
              type="button"
              size="sm"
              disabled={!canSend}
              isLoading={isSending}
              onClick={() => void handleSendMessage()}
              className="h-9 px-3.5 bg-rose-600 hover:bg-rose-700 text-white font-semibold rounded-xl cursor-pointer shrink-0"
            >
              <Send className="h-3.5 w-3.5 mr-1.5" />
              Send
            </Button>
          </div>

          <div className="flex items-center justify-between text-[10px] text-slate-400 px-0.5">
            <span>
              Text &amp; Unicode emojis only • Media/file attachments are disabled
            </span>
            {draft.length > MAX_CHAT_MESSAGE_LENGTH - 300 && (
              <Badge
                variant={
                  draft.length >= MAX_CHAT_MESSAGE_LENGTH ? 'danger' : 'default'
                }
                size="sm"
              >
                {draft.length}/{MAX_CHAT_MESSAGE_LENGTH}
              </Badge>
            )}
          </div>
        </div>
      </Card>
    </div>
  );
}
