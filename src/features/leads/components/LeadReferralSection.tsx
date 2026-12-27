'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { UserCheck, UserPlus, Users } from 'lucide-react';
import { Input } from '@/components/common/Input';
import { SearchableSelect } from '@/components/common/SearchableSelect';
import { Select } from '@/components/common/Select';
import { cn } from '@/lib/utils';
import { useReferralPersons } from '../hooks/useLeads';
import { ReferralType } from '../types/lead.types';

export interface LeadReferralSectionProps {
  referralType: ReferralType | '';
  referralPersonId: string;
  referralPersonName: string;
  initialPersonLabel?: string | null;
  onChange: (next: {
    referralType: ReferralType | '';
    referralPersonId: string;
    referralPersonName: string;
  }) => void;
  error?: string;
}

const REFERRED_BY_OPTIONS: { label: string; value: ReferralType | '' }[] = [
  { label: 'Not Referred (None)', value: '' },
  { label: 'Agent', value: 'AGENT' },
  { label: 'Staff', value: 'STAFF' },
  { label: 'Other', value: 'OTHER' },
];

export function LeadReferralSection({
  referralType,
  referralPersonId,
  referralPersonName,
  initialPersonLabel,
  onChange,
  error,
}: LeadReferralSectionProps) {
  const { data: allReferralPersons = [], isLoading } = useReferralPersons(undefined, {
    enabled: Boolean(referralType),
  });

  // Track whether the user is picking an existing registered person or typing a new person's name
  const [entryMode, setEntryMode] = useState<'EXISTING' | 'NEW'>(() => {
    if (!referralType) return 'EXISTING';
    if (referralPersonId) return 'EXISTING';
    if (referralPersonName) return 'NEW';
    return referralType === 'OTHER' ? 'NEW' : 'EXISTING';
  });

  const matchingPersons = useMemo(
    () =>
      referralType
        ? allReferralPersons.filter((person) => person.referralType === referralType)
        : [],
    [allReferralPersons, referralType],
  );

  // Sync entry mode automatically when referralType switches
  useEffect(() => {
    if (!referralType) return;
    if (referralPersonId) {
      setEntryMode('EXISTING');
      return;
    }
    if (referralPersonName) {
      setEntryMode('NEW');
      return;
    }
    if (referralType === 'STAFF') {
      setEntryMode(matchingPersons.length > 0 ? 'EXISTING' : 'NEW');
    } else if (referralType === 'AGENT') {
      setEntryMode(matchingPersons.length > 0 ? 'EXISTING' : 'NEW');
    } else {
      setEntryMode('NEW');
    }
  }, [referralType, referralPersonId, referralPersonName, matchingPersons.length]);

  const personOptions = useMemo(() => {
    const list = matchingPersons.map((p) => ({
      label: p.name,
      value: p.id,
      subLabel: p.branch || undefined,
      badge: p.leadsCount ? `${p.leadsCount} leads` : undefined,
    }));

    if (
      referralPersonId &&
      initialPersonLabel &&
      !list.some((item) => item.value === referralPersonId)
    ) {
      list.unshift({
        label: initialPersonLabel,
        value: referralPersonId,
        subLabel: 'Selected person',
        badge: undefined,
      });
    }

    return list;
  }, [matchingPersons, referralPersonId, initialPersonLabel]);

  const handleTypeChange = (nextType: ReferralType | '') => {
    if (!nextType) {
      onChange({ referralType: '', referralPersonId: '', referralPersonName: '' });
      return;
    }
    const nextList = allReferralPersons.filter((p) => p.referralType === nextType);
    const defaultMode =
      nextType === 'OTHER' ? 'NEW' : nextList.length > 0 ? 'EXISTING' : 'NEW';
    setEntryMode(defaultMode);
    onChange({
      referralType: nextType,
      referralPersonId: '',
      referralPersonName: '',
    });
  };

  const handleModeSwitch = (mode: 'EXISTING' | 'NEW') => {
    setEntryMode(mode);
    if (mode === 'EXISTING') {
      onChange({
        referralType,
        referralPersonId,
        referralPersonName: '',
      });
    } else {
      onChange({
        referralType,
        referralPersonId: '',
        referralPersonName,
      });
    }
  };

  const getRoleNoun = () => {
    if (referralType === 'AGENT') return 'Agent';
    if (referralType === 'STAFF') return 'Staff';
    return 'Person';
  };

  return (
    <div className="bg-white p-4 sm:p-5 rounded-xl border border-slate-200/80 shadow-card space-y-4">
      <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <Users className="h-4 w-4 text-rose-600" />
          <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-800">
            Referral Information
          </h4>
        </div>
        <span className="text-[11px] text-slate-400">
          Linked directly to this enquiry
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-start">
        <Select
          label="Referred By"
          options={REFERRED_BY_OPTIONS}
          value={referralType}
          onChange={(e) => handleTypeChange(e.target.value as ReferralType | '')}
        />

        {referralType && (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-slate-700">
                Referred Person ({getRoleNoun()}) *
              </span>

              <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5">
                <button
                  type="button"
                  onClick={() => handleModeSwitch('EXISTING')}
                  className={cn(
                    'inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer',
                    entryMode === 'EXISTING'
                      ? 'bg-white text-rose-700 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900',
                  )}
                >
                  <UserCheck className="h-3 w-3" />
                  Existing {getRoleNoun()}
                </button>
                <button
                  type="button"
                  onClick={() => handleModeSwitch('NEW')}
                  className={cn(
                    'inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer',
                    entryMode === 'NEW'
                      ? 'bg-white text-rose-700 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900',
                  )}
                >
                  <UserPlus className="h-3 w-3" />
                  {referralType === 'STAFF'
                    ? 'New Staff'
                    : referralType === 'AGENT'
                      ? 'Register New Agent'
                      : 'New Person'}
                </button>
              </div>
            </div>

            {entryMode === 'EXISTING' ? (
              <SearchableSelect
                options={personOptions}
                value={referralPersonId}
                onChange={(selectedId) => {
                  const chosen = matchingPersons.find((p) => p.id === selectedId);
                  onChange({
                    referralType,
                    referralPersonId: selectedId,
                    referralPersonName: chosen?.name || '',
                  });
                }}
                allowUnassigned
                unassignedLabel={`Select existing ${getRoleNoun().toLowerCase()}...`}
                isLoading={isLoading}
                placeholder={`Choose registered ${getRoleNoun().toLowerCase()}...`}
                searchPlaceholder={`Search ${getRoleNoun().toLowerCase()} by name...`}
                error={error}
              />
            ) : (
              <Input
                placeholder={`Enter ${getRoleNoun().toLowerCase()} name...`}
                value={referralPersonName}
                onChange={(e) =>
                  onChange({
                    referralType,
                    referralPersonId: '',
                    referralPersonName: e.target.value,
                  })
                }
                error={error}
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
}
