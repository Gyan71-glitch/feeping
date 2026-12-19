'use client';

import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowRight,
  CalendarPlus,
  Check,
  CheckCircle2,
  Copy,
  Download,
  Edit3,
  ExternalLink,
  FileSpreadsheet,
  FileText,
  History,
  MessageCircle,
  Plus,
  QrCode,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  Users,
  X,
} from 'lucide-react';
import {
  AppState,
  BusinessVertical,
  Member,
  MemberStatus,
  PaymentMode,
  PaymentRecord,
} from '@/lib/types';
import {
  computeDashboardStats,
  exportMembersCsv,
  formatBillingMonthLabel,
  formatINR,
  generateReceiptNumber,
  getMemberStatus,
  getNextBillingMonth,
  normalizeIndianPhone,
  parseMembersCsv,
} from '@/lib/billing';
import { buildPaySlipUrl, buildUpiUri, getClientAppBaseUrl, isValidUpiId } from '@/lib/upi';
import { isBusinessVertical, VERTICALS } from '@/lib/verticals';
import {
  buildDemoState,
  buildEmptyState,
  canAddMember,
  FREE_MEMBER_LIMIT,
  loadAppState,
  saveAppState,
} from '@/lib/storage';
import { Navbar } from './Navbar';
import { UpiQrCanvas } from './UpiQrCanvas';
import { ReceiptModal } from './ReceiptModal';
import { WhatsAppReminderModal } from './WhatsAppReminderModal';
import { ProUpgradeModal } from './ProUpgradeModal';

type AppTab = 'members' | 'history' | 'import' | 'settings';
type StatusFilter = 'all' | MemberStatus;

export function FeePingApp() {
  const searchParams = useSearchParams();
  const demoParam = searchParams.get('demo') || '';
  const bizParam = searchParams.get('biz') || '';
  const typeParam = searchParams.get('type') || '';
  const upiParam = searchParams.get('upi') || '';

  const [state, setState] = useState<AppState | null>(null);
  const [isDemoOverlay, setIsDemoOverlay] = useState(false);
  const [activeTab, setActiveTab] = useState<AppTab>('members');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [toast, setToast] = useState<string | null>(null);

  // Modals
  const [memberFormOpen, setMemberFormOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<Member | null>(null);
  const [markPaidMember, setMarkPaidMember] = useState<Member | null>(null);
  const [qrMember, setQrMember] = useState<Member | null>(null);
  const [waMember, setWaMember] = useState<Member | null>(null);
  const [receiptPayment, setReceiptPayment] = useState<PaymentRecord | null>(null);
  const [upgradeOpen, setUpgradeOpen] = useState(false);

  // Add/Edit member form fields
  const [formName, setFormName] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formUnit, setFormUnit] = useState('');
  const [formFee, setFormFee] = useState('');
  const [formDueDay, setFormDueDay] = useState('5');
  const [formError, setFormError] = useState('');

  // Mark Paid modal fields
  const [payMode, setPayMode] = useState<PaymentMode>('UPI');
  const [payUtr, setPayUtr] = useState('');

  // Import CSV state
  const [csvText, setCsvText] = useState('');
  const [csvResult, setCsvResult] = useState<{ added: number; errors: string[] } | null>(null);

  // QR Slip copy feedback
  const [copiedSlip, setCopiedSlip] = useState(false);

  useEffect(() => {
    let parsedDemoBiz = '';
    let parsedDemoType = '';
    if (demoParam) {
      const tildeIdx = demoParam.indexOf('~');
      if (tildeIdx > 0) {
        parsedDemoType = demoParam.slice(0, tildeIdx).trim();
        parsedDemoBiz = demoParam.slice(tildeIdx + 1).trim();
      } else {
        parsedDemoBiz = demoParam.trim();
      }
    }

    const effectiveBiz = parsedDemoBiz || bizParam;
    const effectiveType = parsedDemoType || typeParam;
    const hasPersonalDemo = Boolean(effectiveBiz || isBusinessVertical(effectiveType) || upiParam);
    if (hasPersonalDemo) {
      const vertical: BusinessVertical = isBusinessVertical(effectiveType) ? effectiveType : 'pg';
      const demo = buildDemoState(effectiveBiz || undefined, vertical, upiParam || undefined);
      setState(demo);
      setIsDemoOverlay(true);
      return;
    }

    const existing = loadAppState();
    if (existing) {
      setState(existing);
    } else {
      const fresh = buildDemoState(undefined, 'pg');
      saveAppState(fresh);
      setState(fresh);
    }
  }, [demoParam, bizParam, typeParam, upiParam]);

  useEffect(() => {
    if (state && !isDemoOverlay) {
      saveAppState(state);
    }
  }, [state, isDemoOverlay]);

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 3000);
  }

  function updateState(updater: (prev: AppState) => AppState) {
    setState((prev) => {
      if (!prev) return prev;
      const next = updater(prev);
      if (isDemoOverlay) {
        setIsDemoOverlay(false);
        saveAppState(next);
      }
      return next;
    });
  }

  const todayDay = new Date().getDate();

  const stats = useMemo(() => {
    if (!state) return null;
    return computeDashboardStats(state.members, state.currentMonth, todayDay);
  }, [state, todayDay]);

  const filteredMembers = useMemo(() => {
    if (!state) return [];
    const q = searchQuery.trim().toLowerCase();
    return state.members.filter((m) => {
      const status = getMemberStatus(m, state.currentMonth, todayDay);
      if (statusFilter !== 'all' && status !== statusFilter) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.unit.toLowerCase().includes(q) ||
        m.phone.includes(q)
      );
    });
  }, [state, searchQuery, statusFilter, todayDay]);

  if (!state || !stats) {
    return (
      <div className="min-h-screen bg-canvas">
        <Navbar />
        <main className="mx-auto max-w-6xl px-4 py-12 text-center text-sm text-ink-muted">
          Loading FeePing Ledger...
        </main>
      </div>
    );
  }

  const verticalCfg = VERTICALS[state.profile.vertical] ?? VERTICALS.pg;
  const monthLabel = formatBillingMonthLabel(state.currentMonth);
  const validMerchantUpi = isValidUpiId(state.profile.upiId);

  function openAddMemberModal() {
    if (!state) return;
    if (!canAddMember(state)) {
      setUpgradeOpen(true);
      return;
    }
    setEditingMember(null);
    setFormName('');
    setFormPhone('');
    setFormUnit('');
    setFormFee(String(verticalCfg.typicalFee));
    setFormDueDay('5');
    setFormError('');
    setMemberFormOpen(true);
  }

  function openEditMemberModal(member: Member) {
    setEditingMember(member);
    setFormName(member.name);
    setFormPhone(member.phone);
    setFormUnit(member.unit);
    setFormFee(String(member.feeAmount));
    setFormDueDay(String(member.dueDay));
    setFormError('');
    setMemberFormOpen(true);
  }

  function handleSaveMember(e: React.FormEvent) {
    e.preventDefault();
    const cleanName = formName.trim();
    const cleanPhone = normalizeIndianPhone(formPhone);
    const cleanUnit = formUnit.trim() || 'General';
    const fee = Math.round(Number(formFee));
    const due = Math.min(28, Math.max(1, Math.round(Number(formDueDay) || 5)));

    if (!cleanName) {
      setFormError('Member name is required.');
      return;
    }
    if (!cleanPhone) {
      setFormError('Enter a valid 10-digit Indian mobile number.');
      return;
    }
    if (!Number.isFinite(fee) || fee <= 0 || fee > 100000) {
      setFormError('Fee amount must be between ₹1 and ₹1,00,000.');
      return;
    }

    if (editingMember) {
      updateState((prev) => ({
        ...prev,
        members: prev.members.map((m) =>
          m.id === editingMember.id
            ? { ...m, name: cleanName, phone: cleanPhone, unit: cleanUnit, feeAmount: fee, dueDay: due }
            : m
        ),
      }));
      showToast(`Updated ${cleanName}`);
    } else {
      const newMember: Member = {
        id: `m-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: cleanName,
        phone: cleanPhone,
        unit: cleanUnit,
        feeAmount: fee,
        dueDay: due,
        lastPaidMonth: null,
        lastPaymentId: null,
        createdAt: new Date().toISOString(),
      };
      updateState((prev) => ({
        ...prev,
        members: [newMember, ...prev.members],
      }));
      showToast(`Added ${cleanName}`);
    }

    setActiveTab('members');
    setMemberFormOpen(false);
  }

  function handleDeleteMember(member: Member) {
    updateState((prev) => ({
      ...prev,
      members: prev.members.filter((m) => m.id !== member.id),
    }));
    showToast(`Removed ${member.name}`);
  }

  function handleConfirmMarkPaid(e: React.FormEvent) {
    e.preventDefault();
    if (!markPaidMember || !state) return;
    const paymentId = `pay-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const newRecord: PaymentRecord = {
      id: paymentId,
      receiptNumber: generateReceiptNumber(state.payments.length),
      memberId: markPaidMember.id,
      memberName: markPaidMember.name,
      unit: markPaidMember.unit,
      month: state.currentMonth,
      amount: markPaidMember.feeAmount,
      mode: payMode,
      utrRef: payUtr.trim(),
      paidAt: new Date().toISOString(),
    };

    updateState((prev) => ({
      ...prev,
      payments: [newRecord, ...prev.payments],
      members: prev.members.map((m) =>
        m.id === markPaidMember.id
          ? { ...m, lastPaidMonth: prev.currentMonth, lastPaymentId: paymentId }
          : m
      ),
    }));

    setMarkPaidMember(null);
    setPayUtr('');
    setPayMode('UPI');
    setReceiptPayment(newRecord);
    showToast(`Payment recorded (${newRecord.receiptNumber})`);
  }

  function handleUndoPaid(member: Member) {
    updateState((prev) => ({
      ...prev,
      payments: prev.payments.filter((p) => p.id !== member.lastPaymentId),
      members: prev.members.map((m) =>
        m.id === member.id ? { ...m, lastPaidMonth: null, lastPaymentId: null } : m
      ),
    }));
    showToast(`Marked ${member.name} as unpaid for ${monthLabel}`);
  }

  function handleOpenReceiptForMember(member: Member) {
    if (!state) return;
    const found =
      state.payments.find((p) => p.id === member.lastPaymentId) ||
      state.payments.find(
        (p) => p.memberId === member.id && p.month === state.currentMonth
      );
    if (found) {
      setReceiptPayment(found);
    }
  }

  function handleRolloverMonth() {
    if (!state) return;
    const nextMonth = getNextBillingMonth(state.currentMonth);
    updateState((prev) => ({
      ...prev,
      currentMonth: nextMonth,
    }));
    showToast(`Switched billing cycle to ${formatBillingMonthLabel(nextMonth)}`);
  }

  function handleCsvImport() {
    if (!state) return;
    const { members: parsed, errors } = parseMembersCsv(csvText);
    if (parsed.length === 0) {
      setCsvResult({ added: 0, errors: errors.length ? errors : ['No valid rows found.'] });
      return;
    }

    const slotsLeft = state.isPro ? parsed.length : Math.max(0, FREE_MEMBER_LIMIT - state.members.length);
    if (!state.isPro && parsed.length > slotsLeft) {
      setCsvResult({
        added: 0,
        errors: [
          `Free plan allows up to ${FREE_MEMBER_LIMIT} members (${slotsLeft} slots remaining). Upgrade to Pro (₹499) for unlimited bulk import.`,
          ...errors,
        ],
      });
      setUpgradeOpen(true);
      return;
    }

    const nowIso = new Date().toISOString();
    const toAdd: Member[] = parsed.map((item, idx) => ({
      ...item,
      id: `csv-${Date.now()}-${idx}`,
      lastPaidMonth: null,
      lastPaymentId: null,
      createdAt: nowIso,
    }));

    updateState((prev) => ({
      ...prev,
      members: [...toAdd, ...prev.members],
    }));

    setCsvResult({ added: toAdd.length, errors });
    if (toAdd.length > 0) {
      showToast(`Imported ${toAdd.length} members`);
    }
  }

  function handleExportCsv() {
    if (!state) return;
    const csv = exportMembersCsv(state.members, state.currentMonth, todayDay);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `feeping-members-${state.currentMonth}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleDownloadJsonBackup() {
    if (!state) return;
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `feeping-backup-${state.currentMonth}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleRestoreJsonFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as AppState;
        if (!parsed.profile || !Array.isArray(parsed.members)) {
          showToast('Invalid FeePing backup JSON.');
          return;
        }
        updateState(() => parsed);
        showToast('Backup restored successfully');
      } catch {
        showToast('Could not read JSON backup file.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  }

  function handleCsvFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setCsvText(String(reader.result || ''));
    };
    reader.readAsText(file);
    e.target.value = '';
  }

  function getMemberPaySlipLink(member: Member): string {
    const origin = getClientAppBaseUrl();
    const safeUpi = validMerchantUpi ? state!.profile.upiId : 'demo.merchant@okicici';
    return buildPaySlipUrl(origin, {
      pa: safeUpi,
      pn: state!.profile.name,
      am: member.feeAmount,
      mn: member.name,
      u: member.unit,
      mo: monthLabel,
      ph: state!.profile.whatsappPhone,
    });
  }

  return (
    <div className="min-h-screen bg-canvas pb-16">
      <Navbar />

      {toast && (
        <div
          role="status"
          className="no-print fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-xl bg-ink px-4 py-3 text-sm font-semibold text-white shadow-lg"
        >
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          {toast}
        </div>
      )}

      <main className="no-print mx-auto max-w-6xl px-4 pt-6 sm:px-6">
        {isDemoOverlay && (
          <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-bold text-upi-hover">
                Live Preview for {state.profile.name} ({verticalCfg.shortName})
              </p>
              <p className="text-xs text-emerald-800">
                Sample members are preloaded so you can test QR slips, WhatsApp reminders &amp; PDF receipts right away.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setIsDemoOverlay(false);
                  saveAppState(state);
                  showToast('Saved this ledger to your device');
                }}
                className="rounded-lg bg-upi px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-upi-hover"
              >
                Keep &amp; Customize
              </button>
              <button
                type="button"
                onClick={() => {
                  const empty = buildEmptyState(state.profile.vertical);
                  empty.profile.name = state.profile.name;
                  setIsDemoOverlay(false);
                  setState(empty);
                  saveAppState(empty);
                  showToast('Started a clean empty ledger');
                }}
                className="rounded-lg border border-emerald-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-upi-hover hover:bg-emerald-100/50"
              >
                Start Empty Ledger
              </button>
            </div>
          </div>
        )}

        {/* Header Row */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
                {state.profile.name}
              </h1>
              {state.isPro ? (
                <span
                  data-testid="pro-badge"
                  className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-upi"
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  PRO ACTIVE
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => setUpgradeOpen(true)}
                  className="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800 hover:bg-amber-100"
                >
                  <Sparkles className="h-3 w-3" />
                  Free Plan ({state.members.length}/{FREE_MEMBER_LIMIT}) • Upgrade ₹499
                </button>
              )}
            </div>
            <p className="mt-1 text-sm text-ink-muted">
              {verticalCfg.name} • Billing Cycle:{' '}
              <strong className="text-ink" data-testid="billing-month-label">
                {monthLabel}
              </strong>
              {state.profile.upiId ? (
                <span className="ml-2 font-mono text-xs text-upi">({state.profile.upiId})</span>
              ) : (
                <button
                  type="button"
                  onClick={() => setActiveTab('settings')}
                  className="ml-2 text-xs font-semibold text-rose-600 underline"
                >
                  Set your UPI ID →
                </button>
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleRolloverMonth}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-ink hover:bg-slate-50"
            >
              <CalendarPlus className="h-4 w-4 text-ink-muted" />
              Next Month
            </button>
            <button
              type="button"
              onClick={openAddMemberModal}
              data-testid="add-member-btn"
              className="inline-flex items-center gap-1.5 rounded-lg bg-upi px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-upi-hover"
            >
              <Plus className="h-4 w-4" />
              Add Member
            </button>
          </div>
        </div>

        {/* KPI Strip */}
        <section className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4" aria-label="Collection Summary">
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xs font-semibold text-ink-subtle">Collected ({monthLabel})</p>
            <p
              data-testid="kpi-collected"
              className="mt-1 font-mono text-xl font-extrabold tabular-nums text-upi sm:text-2xl"
            >
              {formatINR(stats.collectedAmount)}
            </p>
            <p className="mt-1 text-xs text-ink-muted">{stats.paidCount} paid</p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xs font-semibold text-ink-subtle">Pending (Due Soon)</p>
            <p className="mt-1 font-mono text-xl font-extrabold tabular-nums text-amber-700 sm:text-2xl">
              {formatINR(stats.pendingAmount)}
            </p>
            <p className="mt-1 text-xs text-ink-muted">{stats.pendingCount} pending</p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xs font-semibold text-ink-subtle">Overdue</p>
            <p className="mt-1 font-mono text-xl font-extrabold tabular-nums text-rose-700 sm:text-2xl">
              {formatINR(stats.overdueAmount)}
            </p>
            <p className="mt-1 text-xs text-ink-muted">{stats.overdueCount} overdue</p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xs font-semibold text-ink-subtle">Collection Progress</p>
            <p className="mt-1 font-mono text-xl font-extrabold tabular-nums text-ink sm:text-2xl">
              {stats.collectionRate}%
            </p>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-upi transition-all"
                style={{ width: `${stats.collectionRate}%` }}
              />
            </div>
          </div>
        </section>

        {/* Navigation Tabs */}
        <div className="mt-6 flex gap-1 overflow-x-auto border-b border-slate-200">
          {(
            [
              { id: 'members', label: `Members (${state.members.length})`, icon: Users },
              { id: 'history', label: `Payments (${state.payments.length})`, icon: History },
              { id: 'import', label: 'Import / Backup', icon: FileSpreadsheet },
              { id: 'settings', label: 'Business Settings', icon: Settings },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex shrink-0 items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-semibold transition-colors ${
                  active
                    ? 'border-upi text-upi'
                    : 'border-transparent text-ink-muted hover:text-ink'
                }`}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* TAB 1: MEMBERS */}
        {activeTab === 'members' && (
          <section className="mt-5 space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="relative flex-1 sm:max-w-xs">
                <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-ink-subtle" />
                <input
                  type="text"
                  placeholder="Search name, room, or phone..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-ink focus:border-upi focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { id: 'all', label: 'All' },
                    { id: 'overdue', label: `Overdue (${stats.overdueCount})` },
                    { id: 'pending', label: `Pending (${stats.pendingCount})` },
                    { id: 'paid', label: `Paid (${stats.paidCount})` },
                  ] as const
                ).map((pill) => (
                  <button
                    key={pill.id}
                    type="button"
                    onClick={() => setStatusFilter(pill.id)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                      statusFilter === pill.id
                        ? 'bg-ink text-white'
                        : 'border border-slate-200 bg-white text-ink-muted hover:bg-slate-50'
                    }`}
                  >
                    {pill.label}
                  </button>
                ))}
              </div>
            </div>

            {filteredMembers.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
                <p className="text-base font-bold text-ink">No members match this view</p>
                <p className="mt-1 text-sm text-ink-muted">
                  Add your first student, tenant, or member — or import an existing CSV sheet.
                </p>
                <div className="mt-4 flex justify-center gap-2">
                  <button
                    type="button"
                    onClick={openAddMemberModal}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-upi px-4 py-2 text-sm font-semibold text-white hover:bg-upi-hover"
                  >
                    <Plus className="h-4 w-4" />
                    Add Member
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('import')}
                    className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-ink hover:bg-slate-50"
                  >
                    Import CSV
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredMembers.map((member) => {
                  const status = getMemberStatus(member, state.currentMonth, todayDay);
                  return (
                    <article
                      key={member.id}
                      data-testid={`member-card-${member.name}`}
                      className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="truncate text-base font-bold text-ink">{member.name}</h2>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                              status === 'paid'
                                ? 'bg-emerald-50 text-upi'
                                : status === 'overdue'
                                  ? 'bg-rose-50 text-rose-700'
                                  : 'bg-amber-50 text-amber-800'
                            }`}
                          >
                            {status === 'paid'
                              ? 'Paid'
                              : status === 'overdue'
                                ? 'Overdue'
                                : 'Pending'}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-ink-muted">
                          {member.unit} • +91 {member.phone} • Due day {member.dueDay}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end">
                        <span className="font-mono text-lg font-extrabold tabular-nums text-ink">
                          {formatINR(member.feeAmount)}
                        </span>

                        <div className="flex flex-wrap items-center gap-1.5">
                          {status === 'paid' ? (
                            <>
                              <button
                                type="button"
                                onClick={() => handleOpenReceiptForMember(member)}
                                className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-upi hover:bg-emerald-100"
                              >
                                <FileText className="h-3.5 w-3.5" />
                                Receipt
                              </button>
                              <button
                                type="button"
                                onClick={() => handleUndoPaid(member)}
                                className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-ink-muted hover:bg-slate-50"
                              >
                                Undo
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  setMarkPaidMember(member);
                                  setPayMode('UPI');
                                  setPayUtr('');
                                }}
                                className="inline-flex items-center gap-1 rounded-lg bg-upi px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-upi-hover"
                              >
                                <Check className="h-3.5 w-3.5" />
                                Mark Paid
                              </button>
                              <button
                                type="button"
                                onClick={() => setWaMember(member)}
                                className="inline-flex items-center gap-1 rounded-lg bg-green-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-green-700"
                              >
                                <MessageCircle className="h-3.5 w-3.5" />
                                WhatsApp
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setQrMember(member);
                                  setCopiedSlip(false);
                                }}
                                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-ink hover:bg-slate-50"
                              >
                                <QrCode className="h-3.5 w-3.5" />
                                QR Slip
                              </button>
                            </>
                          )}

                          <button
                            type="button"
                            onClick={() => openEditMemberModal(member)}
                            className="rounded-lg border border-slate-200 p-1.5 text-ink-muted hover:bg-slate-50"
                            aria-label={`Edit ${member.name}`}
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteMember(member)}
                            className="rounded-lg border border-slate-200 p-1.5 text-rose-600 hover:bg-rose-50"
                            aria-label={`Delete ${member.name}`}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* TAB 2: PAYMENT HISTORY */}
        {activeTab === 'history' && (
          <section className="mt-5">
            {state.payments.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
                <p className="text-base font-bold text-ink">No payments recorded yet</p>
                <p className="mt-1 text-sm text-ink-muted">
                  Click &quot;Mark Paid&quot; on any member to generate an official FeePing PDF receipt.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {state.payments.map((p) => (
                  <div
                    key={p.id}
                    className="flex flex-col gap-2 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold text-upi">{p.receiptNumber}</span>
                        <span className="font-bold text-ink">{p.memberName}</span>
                        <span className="text-xs text-ink-muted">({p.unit})</span>
                      </div>
                      <p className="mt-1 text-xs text-ink-subtle">
                        {formatBillingMonthLabel(p.month)} • {p.mode}
                        {p.utrRef ? ` • UTR ${p.utrRef}` : ''} •{' '}
                        {new Date(p.paidAt).toLocaleDateString('en-IN')}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-base font-extrabold tabular-nums text-ink">
                        {formatINR(p.amount)}
                      </span>
                      <button
                        type="button"
                        onClick={() => setReceiptPayment(p)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-ink hover:bg-slate-50"
                      >
                        <FileText className="h-3.5 w-3.5" />
                        Receipt
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* TAB 3: IMPORT & BACKUP */}
        {activeTab === 'import' && (
          <section className="mt-5 grid gap-5 lg:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <h2 className="text-base font-bold text-ink">Bulk Import from Excel / CSV</h2>
              <p className="mt-1 text-xs text-ink-muted">
                Columns: <code className="font-mono">Name, Phone, Room/Seat, FeeINR, DueDay</code>
              </p>

              <div className="mt-3 flex flex-wrap gap-2">
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-ink hover:bg-slate-50">
                  <Upload className="h-3.5 w-3.5" />
                  Upload .CSV File
                  <input type="file" accept=".csv,text/csv" onChange={handleCsvFileUpload} className="hidden" />
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setCsvText(
                      'Name,Phone,Room/Seat,FeeINR,DueDay\nRahul Nair,9876543210,Seat 31,1500,5\nKavya Joshi,9822113344,Seat 32,1800,7'
                    )
                  }
                  className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-ink-muted hover:bg-slate-50"
                >
                  Load Sample CSV
                </button>
              </div>

              <textarea
                rows={6}
                value={csvText}
                onChange={(e) => setCsvText(e.target.value)}
                placeholder={'Name,Phone,Room/Seat,FeeINR,DueDay\nRohan Verma,9876543210,Room 101,6500,5'}
                className="mt-3 w-full rounded-xl border border-slate-200 p-3 font-mono text-xs text-ink focus:border-upi focus:outline-none"
              />

              <button
                type="button"
                onClick={handleCsvImport}
                className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-upi px-4 py-2 text-sm font-semibold text-white hover:bg-upi-hover"
              >
                Import Rows
                <ArrowRight className="h-4 w-4" />
              </button>

              {csvResult && (
                <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs">
                  <p className="font-semibold text-upi">Added {csvResult.added} members.</p>
                  {csvResult.errors.length > 0 && (
                    <ul className="mt-1 list-disc pl-4 text-rose-700">
                      {csvResult.errors.map((err, i) => (
                        <li key={i}>{err}</li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>

            <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
              <div>
                <h2 className="text-base font-bold text-ink">Export &amp; Device Backup</h2>
                <p className="mt-1 text-xs text-ink-muted">
                  Your ledger is stored securely on your device browser (zero cloud leakage). Download a backup anytime.
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-semibold text-ink hover:bg-slate-50"
                >
                  <Download className="h-4 w-4" />
                  Export Members CSV
                </button>
                <button
                  type="button"
                  onClick={handleDownloadJsonBackup}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-semibold text-ink hover:bg-slate-50"
                >
                  <Download className="h-4 w-4" />
                  Download Full JSON Backup
                </button>
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-semibold text-ink hover:bg-slate-50">
                  <Upload className="h-4 w-4" />
                  Restore JSON Backup
                  <input type="file" accept=".json,application/json" onChange={handleRestoreJsonFile} className="hidden" />
                </label>
              </div>

              <div className="border-t border-slate-100 pt-4">
                <p className="text-xs font-semibold text-ink-muted">Reset Ledger</p>
                <button
                  type="button"
                  onClick={() => {
                    const empty = buildEmptyState(state.profile.vertical);
                    empty.profile = { ...state.profile };
                    updateState(() => empty);
                    showToast('Cleared all members and payments');
                  }}
                  className="mt-2 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                >
                  Clear All Members &amp; Start Fresh
                </button>
              </div>
            </div>
          </section>
        )}

        {/* TAB 4: SETTINGS */}
        {activeTab === 'settings' && (
          <section className="mt-5 grid gap-5 lg:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-2">
              <h2 className="text-base font-bold text-ink">Business &amp; UPI Settings</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="set-biz-name" className="block text-xs font-semibold text-ink-muted">
                    Business / PG / Library Name
                  </label>
                  <input
                    id="set-biz-name"
                    type="text"
                    value={state.profile.name}
                    onChange={(e) =>
                      updateState((prev) => ({
                        ...prev,
                        profile: { ...prev.profile, name: e.target.value },
                      }))
                    }
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-ink focus:border-upi focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="set-vertical" className="block text-xs font-semibold text-ink-muted">
                    Category
                  </label>
                  <select
                    id="set-vertical"
                    value={state.profile.vertical}
                    onChange={(e) =>
                      updateState((prev) => ({
                        ...prev,
                        profile: {
                          ...prev.profile,
                          vertical: e.target.value as BusinessVertical,
                        },
                      }))
                    }
                    className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-ink focus:border-upi focus:outline-none"
                  >
                    {Object.values(VERTICALS).map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="set-upi" className="block text-xs font-semibold text-ink-muted">
                    Merchant UPI ID (where fees are received)
                  </label>
                  <input
                    id="set-upi"
                    type="text"
                    placeholder="yourname@okicici"
                    value={state.profile.upiId}
                    onChange={(e) =>
                      updateState((prev) => ({
                        ...prev,
                        profile: { ...prev.profile, upiId: e.target.value },
                      }))
                    }
                    className={`mt-1 w-full rounded-lg border px-3 py-2 font-mono text-sm focus:outline-none ${
                      !state.profile.upiId || validMerchantUpi
                        ? 'border-slate-200 focus:border-upi'
                        : 'border-rose-400 focus:border-rose-500'
                    }`}
                  />
                  {state.profile.upiId && !validMerchantUpi && (
                    <p className="mt-1 text-xs text-rose-600">Enter a valid UPI ID (e.g. name@ybl)</p>
                  )}
                </div>

                <div>
                  <label htmlFor="set-wa" className="block text-xs font-semibold text-ink-muted">
                    Owner WhatsApp Number (for payment screenshots)
                  </label>
                  <input
                    id="set-wa"
                    type="tel"
                    placeholder="9876543210"
                    value={state.profile.whatsappPhone}
                    onChange={(e) =>
                      updateState((prev) => ({
                        ...prev,
                        profile: { ...prev.profile, whatsappPhone: e.target.value },
                      }))
                    }
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm text-ink focus:border-upi focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="set-city" className="block text-xs font-semibold text-ink-muted">
                    City / Locality (shown on PDF Receipt)
                  </label>
                  <input
                    id="set-city"
                    type="text"
                    placeholder="Kota, Rajasthan"
                    value={state.profile.city}
                    onChange={(e) =>
                      updateState((prev) => ({
                        ...prev,
                        profile: { ...prev.profile, city: e.target.value },
                      }))
                    }
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-ink focus:border-upi focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="set-note" className="block text-xs font-semibold text-ink-muted">
                    Receipt Footer Note
                  </label>
                  <input
                    id="set-note"
                    type="text"
                    value={state.profile.receiptNote}
                    onChange={(e) =>
                      updateState((prev) => ({
                        ...prev,
                        profile: { ...prev.profile, receiptNote: e.target.value },
                      }))
                    }
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-ink focus:border-upi focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <h2 className="text-base font-bold text-ink">License Status</h2>
              {state.isPro ? (
                <div className="mt-3 rounded-xl bg-emerald-50 p-4">
                  <p className="text-sm font-bold text-upi">FeePing Pro Active</p>
                  <p className="mt-1 font-mono text-xs text-upi-hover">{state.proKey}</p>
                  <p className="mt-2 text-xs text-ink-muted">
                    Unlimited members, bulk CSV import, and lifetime updates unlocked.
                  </p>
                </div>
              ) : (
                <div className="mt-3 space-y-3">
                  <p className="text-xs text-ink-muted">
                    You are on the <strong>Free Plan</strong> ({state.members.length}/{FREE_MEMBER_LIMIT} members). Upgrade once for ₹499 to unlock unlimited members forever.
                  </p>
                  <button
                    type="button"
                    onClick={() => setUpgradeOpen(true)}
                    className="w-full rounded-lg bg-upi px-4 py-2.5 text-sm font-semibold text-white hover:bg-upi-hover"
                  >
                    Upgrade or Enter Pro Key
                  </button>
                </div>
              )}

              <div className="mt-5 border-t border-slate-100 pt-4 text-xs text-ink-subtle">
                Selling FeePing to local PGs/Libraries?{' '}
                <Link href="/growth-kit" className="font-semibold text-upi hover:underline">
                  Open Founder Growth Kit →
                </Link>
              </div>
            </div>
          </section>
        )}
      </main>

      {/* MODAL: ADD / EDIT MEMBER */}
      {memberFormOpen && (
        <div
          className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={editingMember ? 'Edit Member' : 'Add Member'}
        >
          <form
            onSubmit={handleSaveMember}
            className="w-full max-w-md rounded-2xl border border-slate-200 bg-white shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
              <h3 className="text-base font-bold text-ink">
                {editingMember ? `Edit ${editingMember.name}` : 'Add New Member'}
              </h3>
              <button
                type="button"
                onClick={() => setMemberFormOpen(false)}
                className="rounded-lg p-1.5 text-ink-muted hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-3 p-5">
              <div>
                <label htmlFor="m-name" className="block text-xs font-semibold text-ink-muted">
                  Full Name
                </label>
                <input
                  id="m-name"
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="e.g. Rohan Sharma"
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-ink focus:border-upi focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="m-phone" className="block text-xs font-semibold text-ink-muted">
                  WhatsApp Mobile (10 digits)
                </label>
                <input
                  id="m-phone"
                  type="tel"
                  required
                  value={formPhone}
                  onChange={(e) => setFormPhone(e.target.value)}
                  placeholder="9876543210"
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm text-ink focus:border-upi focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="m-unit" className="block text-xs font-semibold text-ink-muted">
                  {verticalCfg.unitLabel}
                </label>
                <input
                  id="m-unit"
                  type="text"
                  value={formUnit}
                  onChange={(e) => setFormUnit(e.target.value)}
                  placeholder={verticalCfg.unitPlaceholder}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-ink focus:border-upi focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="m-fee" className="block text-xs font-semibold text-ink-muted">
                    Monthly Fee (₹)
                  </label>
                  <input
                    id="m-fee"
                    type="number"
                    min={1}
                    max={100000}
                    required
                    value={formFee}
                    onChange={(e) => setFormFee(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm text-ink focus:border-upi focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="m-due" className="block text-xs font-semibold text-ink-muted">
                    Due Day (1–28)
                  </label>
                  <input
                    id="m-due"
                    type="number"
                    min={1}
                    max={28}
                    required
                    value={formDueDay}
                    onChange={(e) => setFormDueDay(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm text-ink focus:border-upi focus:outline-none"
                  />
                </div>
              </div>

              {formError && <p className="text-xs font-medium text-rose-600">{formError}</p>}
            </div>

            <div className="flex justify-end gap-2 border-t border-slate-100 px-5 py-3.5">
              <button
                type="button"
                onClick={() => setMemberFormOpen(false)}
                className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-ink-muted hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-upi px-4 py-2 text-sm font-semibold text-white hover:bg-upi-hover"
              >
                {editingMember ? 'Save Changes' : 'Add Member'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL: MARK PAID */}
      {markPaidMember && (
        <div
          className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Record Payment"
        >
          <form
            onSubmit={handleConfirmMarkPaid}
            className="w-full max-w-md rounded-2xl border border-slate-200 bg-white shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
              <h3 className="text-base font-bold text-ink">
                Record Payment — {markPaidMember.name}
              </h3>
              <button
                type="button"
                onClick={() => setMarkPaidMember(null)}
                className="rounded-lg p-1.5 text-ink-muted hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4 p-5">
              <div className="flex items-center justify-between rounded-xl bg-emerald-50 px-4 py-3">
                <span className="text-xs font-semibold text-upi-hover">
                  {markPaidMember.unit} • {monthLabel}
                </span>
                <span className="font-mono text-xl font-extrabold text-upi">
                  {formatINR(markPaidMember.feeAmount)}
                </span>
              </div>

              <div>
                <span className="block text-xs font-semibold text-ink-muted">Payment Mode</span>
                <div className="mt-1.5 grid grid-cols-3 gap-2">
                  {(['UPI', 'Cash', 'Bank'] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setPayMode(mode)}
                      className={`rounded-lg border py-2 text-xs font-semibold ${
                        payMode === mode
                          ? 'border-upi bg-emerald-50 text-upi'
                          : 'border-slate-200 text-ink-muted'
                      }`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label htmlFor="pay-utr" className="block text-xs font-semibold text-ink-muted">
                  UTR / Transaction Ref (optional)
                </label>
                <input
                  id="pay-utr"
                  type="text"
                  value={payUtr}
                  onChange={(e) => setPayUtr(e.target.value)}
                  placeholder="e.g. 435210984112"
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm text-ink focus:border-upi focus:outline-none"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 border-t border-slate-100 px-5 py-3.5">
              <button
                type="button"
                onClick={() => setMarkPaidMember(null)}
                className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-ink-muted"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-upi px-4 py-2 text-sm font-semibold text-white hover:bg-upi-hover"
              >
                Confirm &amp; Generate Receipt
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL: DYNAMIC UPI QR SLIP */}
      {qrMember && (
        <div
          className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Dynamic UPI Payment Slip"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
              <h3 className="text-base font-bold text-ink">
                Amount-Locked UPI Slip — {qrMember.name}
              </h3>
              <button
                type="button"
                onClick={() => setQrMember(null)}
                className="rounded-lg p-1.5 text-ink-muted hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4 p-5 text-center">
              <div>
                <p className="text-xs font-semibold text-ink-subtle">
                  {qrMember.unit} • {monthLabel}
                </p>
                <p className="mt-1 font-mono text-2xl font-extrabold text-upi">
                  {formatINR(qrMember.feeAmount)}
                </p>
              </div>

              <UpiQrCanvas
                upiUri={buildUpiUri({
                  upiId: validMerchantUpi ? state.profile.upiId : 'demo.merchant@okicici',
                  payeeName: state.profile.name,
                  amount: qrMember.feeAmount,
                  note: `${qrMember.name} ${qrMember.unit} ${monthLabel}`,
                })}
                businessName={state.profile.name}
                upiId={validMerchantUpi ? state.profile.upiId : 'demo.merchant@okicici'}
                amount={qrMember.feeAmount}
                subtitle={`${qrMember.name} • ${qrMember.unit}`}
                size={196}
              />

              <div className="flex flex-wrap justify-center gap-2 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(getMemberPaySlipLink(qrMember));
                      setCopiedSlip(true);
                      setTimeout(() => setCopiedSlip(false), 2000);
                    } catch {
                      // Ignore
                    }
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-ink hover:bg-slate-50"
                >
                  {copiedSlip ? <Check className="h-3.5 w-3.5 text-upi" /> : <Copy className="h-3.5 w-3.5" />}
                  {copiedSlip ? 'Pay Link Copied' : 'Copy Public /pay Link'}
                </button>
                <a
                  href={getMemberPaySlipLink(qrMember)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-ink px-3 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                >
                  Open /pay Slip
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      <WhatsAppReminderModal
        member={waMember}
        profile={state.profile}
        currentMonth={state.currentMonth}
        onClose={() => setWaMember(null)}
      />

      <ReceiptModal
        payment={receiptPayment}
        profile={state.profile}
        onClose={() => setReceiptPayment(null)}
      />

      <ProUpgradeModal
        open={upgradeOpen}
        onClose={() => setUpgradeOpen(false)}
        onUnlockSuccess={(key) => {
          updateState((prev) => ({
            ...prev,
            proKey: key,
            isPro: true,
          }));
          setUpgradeOpen(false);
          showToast('FeePing Pro unlocked forever!');
        }}
      />
    </div>
  );
}
