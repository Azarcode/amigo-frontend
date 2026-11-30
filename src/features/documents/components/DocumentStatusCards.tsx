'use client';

import React from 'react';
import {
  AlertCircle,
  Award,
  CreditCard,
  PhoneCall,
  Users,
} from 'lucide-react';
import { Card, CardContent } from '@/components/common/Card';

interface DocumentStatusCardsProps {
  kpis: {
    totalStudents: number;
    verifiedCount: number;
    submittedCount: number;
    pendingCount: number;
    overdueFollowUpsCount?: number;
    feePendingCount?: number;
    confirmedAdmissionsCount?: number;
  };
  selectedFilter?: string;
  onSelectFilter?: (status: string) => void;
}

export function DocumentStatusCards({
  kpis,
  selectedFilter = 'ALL',
  onSelectFilter,
}: DocumentStatusCardsProps) {
  const cards = [
    {
      id: 'ALL',
      title: 'Total Students',
      value: kpis.totalStudents,
      icon: Users,
      color: 'text-indigo-600 bg-indigo-50 border-indigo-100',
      description: 'Active cohort',
    },
    {
      id: 'OVERDUE_FOLLOWUPS',
      title: 'Overdue Follow-ups',
      value: kpis.overdueFollowUpsCount || 0,
      icon: PhoneCall,
      color: 'text-rose-600 bg-rose-50 border-rose-100',
      description: 'Needs follow-up',
    },
    {
      id: 'MISSING_DOCS',
      title: 'Missing Documents',
      value: kpis.pendingCount,
      icon: AlertCircle,
      color: 'text-amber-600 bg-amber-50 border-amber-100',
      description: 'Pending uploads',
    },
    {
      id: 'FEE_PENDING',
      title: 'Fee Payment Due',
      value: kpis.feePendingCount || 0,
      icon: CreditCard,
      color: 'text-purple-600 bg-purple-50 border-purple-100',
      description: 'Pending balance',
    },
    {
      id: 'CONFIRMED',
      title: 'Confirmed',
      value: kpis.confirmedAdmissionsCount || 0,
      icon: Award,
      color: 'text-emerald-600 bg-emerald-50 border-emerald-100',
      description: 'Enrolled & finalized',
    },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
      {cards.map((card) => {
        const Icon = card.icon;
        const isSelected = selectedFilter === card.id;

        return (
          <Card
            key={card.id}
            onClick={() =>
              onSelectFilter && onSelectFilter(isSelected && card.id !== 'ALL' ? 'ALL' : card.id)
            }
            className={`cursor-pointer transition-all border ${
              isSelected
                ? 'border-rose-500 ring-2 ring-rose-500/10 shadow-sm bg-rose-50/10'
                : 'border-slate-200/80 hover:border-slate-300 shadow-2xs'
            }`}
          >
            <CardContent className="p-3">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                    {card.title}
                  </span>
                  <div className="text-xl font-black text-slate-900 mt-0.5 tabular-nums">
                    {card.value.toLocaleString()}
                  </div>
                  <span className="text-[11px] text-slate-500 mt-0.5 block">
                    {card.description}
                  </span>
                </div>
                <div className={`p-2 rounded-xl border ${card.color} shrink-0`}>
                  <Icon className="h-4 w-4" />
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
