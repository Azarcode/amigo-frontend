'use client';

import React, { useState } from 'react';
import {
  Check,
  Clock,
  Copy,
  ExternalLink,
  Link as LinkIcon,
  MessageCircle,
  ShieldAlert,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { Modal } from '@/components/common/Modal';
import { useToast } from '@/components/common/Toast';
import { getErrorMessage } from '@/lib/api/errors';
import { formatDate, formatDateTime } from '@/lib/utils';
import {
  useGenerateDocumentLink,
  useRevokeDocumentLink,
  useStudentDocumentLinks,
} from '../hooks/useDocuments';

interface GenerateUploadLinkModalProps {
  isOpen: boolean;
  onClose: () => void;
  studentId: string;
  studentName: string;
  studentPhone?: string;
}

export function GenerateUploadLinkModal({
  isOpen,
  onClose,
  studentId,
  studentName,
  studentPhone,
}: GenerateUploadLinkModalProps) {
  const toast = useToast();
  const [expiryDays, setExpiryDays] = useState(7);
  const [showLogo, setShowLogo] = useState(true);
  const [copiedToken, setCopiedToken] = useState<string | null>(null);

  const { data: links = [], isLoading } = useStudentDocumentLinks(studentId);
  const generateMutation = useGenerateDocumentLink();
  const revokeMutation = useRevokeDocumentLink();

  const handleGenerate = async () => {
    try {
      const newLink = await generateMutation.mutateAsync({
        studentId,
        expiryDays,
        showLogo,
      });
      toast.success('Secure document upload link generated successfully');
      copyToClipboard(newLink.token);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleRevoke = async (linkId: string) => {
    try {
      await revokeMutation.mutateAsync({ studentId, linkId });
      toast.success('Upload link revoked. The student can no longer upload via this link.');
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const getFullShareUrl = (token: string) => {
    if (typeof window !== 'undefined') {
      return `${window.location.origin}/upload/${token}`;
    }
    return `/upload/${token}`;
  };

  const copyToClipboard = (token: string) => {
    const url = getFullShareUrl(token);
    if (navigator.clipboard) {
      navigator.clipboard.writeText(url);
      setCopiedToken(token);
      toast.success('Document upload link copied to clipboard!');
      setTimeout(() => setCopiedToken(null), 3000);
    }
  };

  const shareViaWhatsApp = (token: string) => {
    const url = getFullShareUrl(token);
    const text = encodeURIComponent(
      `Hello ${studentName},\n\nPlease submit your required documents for admission via our secure Amigos Document Portal:\n${url}\n\nNote: This link is encrypted and personalized for you.`,
    );
    const cleanPhone = studentPhone ? studentPhone.replace(/[^0-9]/g, '') : '';
    const waUrl = cleanPhone
      ? `https://wa.me/${cleanPhone.startsWith('91') ? cleanPhone : `91${cleanPhone}`}?text=${text}`
      : `https://wa.me/?text=${text}`;
    window.open(waUrl, '_blank');
  };

  const activeLinks = links.filter((l) => l.isActive);
  const inactiveLinks = links.filter((l) => !l.isActive);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Secure Student Document Upload Portal"
      size="lg"
    >
      <div className="space-y-5">
        {/* Header notice */}
        <div className="p-3.5 bg-indigo-50/70 border border-indigo-100 rounded-2xl flex items-start gap-3">
          <ShieldCheck className="h-5 w-5 text-indigo-600 shrink-0 mt-0.5" />
          <div className="text-xs">
            <span className="font-bold text-indigo-950 block">
              Direct Mobile-Friendly Student Portal for {studentName}
            </span>
            <p className="text-indigo-800/80 mt-0.5 text-[11px] leading-relaxed">
              Students do not need CRM credentials. The link displays only their name and required checklist, ensuring complete privacy from internal systems.
            </p>
          </div>
        </div>

        {/* Action to create new link */}
        <div className="p-4 bg-slate-50 border border-slate-200/80 rounded-2xl space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="text-xs font-bold text-slate-800 block">
                Generate Fresh Upload Link
              </span>
              <span className="text-[11px] text-slate-500">
                Choose link lifetime before automatic expiration
              </span>
            </div>

            <div className="flex items-center gap-2">
              <select
                value={expiryDays}
                onChange={(e) => setExpiryDays(Number(e.target.value))}
                className="rounded-xl border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 shadow-2xs focus:border-rose-500 focus:outline-hidden"
              >
                <option value={1}>Valid for 24 Hours</option>
                <option value={3}>Valid for 3 Days</option>
                <option value={7}>Valid for 7 Days (Default)</option>
                <option value={14}>Valid for 14 Days</option>
                <option value={30}>Valid for 30 Days</option>
              </select>

              <Button
                size="sm"
                onClick={handleGenerate}
                isLoading={generateMutation.isPending}
                className="bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs whitespace-nowrap"
              >
                <LinkIcon className="h-3.5 w-3.5 mr-1.5" />
                Generate Link
              </Button>
            </div>
          </div>

          {/* AMIGO Logo Toggle */}
          <div className="flex items-center justify-between pt-2 border-t border-slate-200/80">
            <div>
              <span className="text-xs font-semibold text-slate-800 block">
                Display AMIGO Logo on Upload Page
              </span>
              <span className="text-[11px] text-slate-500">
                Toggle whether students see the AMIGO branding header when opening this link
              </span>
            </div>
            <label className="relative inline-flex items-center cursor-pointer shrink-0">
              <input
                type="checkbox"
                checked={showLogo}
                onChange={(e) => setShowLogo(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-9 h-5 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-rose-600" />
              <span className="ml-2 text-[11px] font-semibold text-slate-700 w-10">
                {showLogo ? 'Show' : 'Hide'}
              </span>
            </label>
          </div>
        </div>

        {/* Existing Active Links */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-800">
              Active Shareable Links ({activeLinks.length})
            </span>
          </div>

          {isLoading ? (
            <div className="py-8 flex justify-center">
              <LoadingSpinner size="md" message="Loading security links..." />
            </div>
          ) : activeLinks.length === 0 ? (
            <div className="p-6 text-center bg-white border border-dashed border-slate-200 rounded-2xl">
              <LinkIcon className="h-6 w-6 text-slate-300 mx-auto mb-1.5" />
              <p className="text-xs text-slate-500 font-medium">
                No active links currently issued for this student.
              </p>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Click &quot;Generate Link&quot; above to create and send a secure upload link.
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {activeLinks.map((link) => {
                const fullUrl = getFullShareUrl(link.token);
                const isCopied = copiedToken === link.token;

                return (
                  <div
                    key={link.id}
                    className="p-3 bg-white border border-slate-200 rounded-xl shadow-2xs space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="h-2 w-2 rounded-full bg-emerald-500" />
                        <span className="text-xs font-bold text-slate-800">Active Link</span>
                        <Badge variant="success" size="sm">
                          Expires: {formatDate(link.expiresAt)}
                        </Badge>
                        <Badge variant={link.showLogo === false ? 'default' : 'info'} size="sm">
                          {link.showLogo === false ? 'Logo Hidden' : 'AMIGO Logo Shown'}
                        </Badge>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <Button
                          size="xs"
                          variant="outline"
                          onClick={() => copyToClipboard(link.token)}
                          className="h-7 text-xs font-semibold text-slate-700 hover:text-indigo-600"
                        >
                          {isCopied ? (
                            <>
                              <Check className="h-3 w-3 mr-1 text-emerald-600" />
                              Copied!
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3 mr-1" />
                              Copy Link
                            </>
                          )}
                        </Button>

                        <Button
                          size="xs"
                          onClick={() => shareViaWhatsApp(link.token)}
                          className="h-7 text-xs bg-emerald-600 hover:bg-emerald-700 text-white font-semibold"
                        >
                          <MessageCircle className="h-3 w-3 mr-1" />
                          WhatsApp
                        </Button>

                        <Button
                          size="xs"
                          variant="ghost"
                          onClick={() => window.open(fullUrl, '_blank')}
                          title="Preview Student Portal"
                          className="h-7 w-7 p-0 text-slate-400 hover:text-slate-700"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </Button>

                        <Button
                          size="xs"
                          variant="ghost"
                          onClick={() => handleRevoke(link.id)}
                          title="Revoke Link"
                          className="h-7 w-7 p-0 text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 p-1.5 bg-slate-50 border border-slate-200 rounded-lg">
                      <input
                        readOnly
                        value={fullUrl}
                        className="w-full bg-transparent text-[11px] font-mono text-slate-600 select-all focus:outline-hidden"
                      />
                    </div>

                    <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1">
                      <span>Created: {formatDateTime(link.createdAt)}</span>
                      <span>Accessed: {link.accessCount} time{link.accessCount === 1 ? '' : 's'}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* History of Expired / Revoked Links */}
        {inactiveLinks.length > 0 && (
          <div className="pt-2 border-t border-slate-100">
            <details className="text-xs group">
              <summary className="font-semibold text-slate-500 cursor-pointer hover:text-slate-700 select-none">
                Past Expired / Revoked Links ({inactiveLinks.length})
              </summary>
              <div className="mt-2 space-y-1.5">
                {inactiveLinks.map((link) => (
                  <div
                    key={link.id}
                    className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-between text-xs text-slate-500"
                  >
                    <div>
                      <span className="font-mono text-[10px] text-slate-400 block">
                        Token: {link.token.slice(0, 16)}...
                      </span>
                      <span className="text-[10px]">
                        Created: {formatDate(link.createdAt)} • Status:{' '}
                        {link.isRevoked ? (
                          <strong className="text-rose-600">Revoked</strong>
                        ) : (
                          <strong className="text-amber-600">Expired</strong>
                        )}
                      </span>
                    </div>
                    <span className="text-[10px] text-slate-400">
                      Accessed {link.accessCount}x
                    </span>
                  </div>
                ))}
              </div>
            </details>
          </div>
        )}

        {/* Footer */}
        <div className="flex justify-end pt-3 border-t border-slate-100">
          <Button variant="outline" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </Modal>
  );
}
