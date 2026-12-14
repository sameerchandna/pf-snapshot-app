import React, { useEffect, useMemo, useState } from 'react';
import { Keyboard, StyleSheet, Text, View } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import ScreenHeader from '../components/ScreenHeader';
import GlassScreen from '../components/glass/GlassScreen';
import GlassCard from '../components/glass/GlassCard';
import SectionHeader from '../components/SectionHeader';
import ListRow from '../components/ListRow';
import FormField from '../components/FormField';
import ErrorBanner from '../components/ErrorBanner';
import Button from '../components/Button';
import { useSnapshot } from '../context/SnapshotContext';
import { initLoan, stepLoanMonth } from '../engines/loanEngine';
import type { LiabilityItem } from '../types';
import { parseItemName } from '../domain/domainValidation';
import { formatCurrencyFull, formatPercent } from '../ui/formatters';
import { deriveLoanStateAsOfToday } from '../engines/loanDerivation';
import { useTheme } from '../ui/theme/useTheme';

type RouteParams = {
  template: 'mortgage' | 'loan';
  groupId: string;
  liabilityId?: string;
};

function createId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 1_000_000)}`;
}

function parseDdMmmYyyy(input: string): Date | null {
  // Strict format: DD-MMM-YYYY (e.g. 05-Jan-2018)
  const s = input.trim();
  const m = /^(\d{2})-([A-Za-z]{3})-(\d{4})$/.exec(s);
  if (!m) return null;

  const day = Number(m[1]);
  const mon = m[2].toLowerCase();
  const year = Number(m[3]);
  if (!Number.isFinite(day) || !Number.isFinite(year)) return null;
  if (year < 1900 || year > 2200) return null;

  const monthMap: Record<string, number> = {
    jan: 0,
    feb: 1,
    mar: 2,
    apr: 3,
    may: 4,
    jun: 5,
    jul: 6,
    aug: 7,
    sep: 8,
    oct: 9,
    nov: 10,
    dec: 11,
  };
  const month = monthMap[mon];
  if (typeof month !== 'number') return null;
  if (day < 1 || day > 31) return null;

  // Construct local date at midnight and validate it round-trips.
  const d = new Date(year, month, day);
  if (d.getFullYear() !== year || d.getMonth() !== month || d.getDate() !== day) return null;
  return d;
}

export default function LoanDetailScreen() {
  const { theme } = useTheme();

  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { template, groupId, liabilityId } = (route.params ?? {}) as RouteParams;

  const title = template === 'mortgage' ? 'Mortgage' : 'Loan';

  const { state, setExpenses, setLiabilities, setLiabilityReductions } = useSnapshot();

  const [draftName, setDraftName] = useState<string>(title);
  const [draftBalance, setDraftBalance] = useState<string>('');
  const [draftRatePct, setDraftRatePct] = useState<string>('');
  const [draftTermYears, setDraftTermYears] = useState<string>('');
  const [draftStartDate, setDraftStartDate] = useState<string>(''); // DD-MMM-YYYY
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [savedLoanId, setSavedLoanId] = useState<string | null>(null);
  const [hasSaved, setHasSaved] = useState<boolean>(false);

  // Editing existing loan: prefill drafts from the liability item.
  useEffect(() => {
    if (!liabilityId) return;
    const existing = state.liabilities.find(l => l.id === liabilityId);
    if (!existing) return;
    if (existing.kind !== 'loan') return;
    // Only initialise once per screen open.
    if (savedLoanId === liabilityId) return;

    setDraftName(existing.name);
    setDraftBalance(existing.balance.toString());
    setDraftRatePct((existing.annualInterestRatePct ?? 0).toString());
    setDraftTermYears((existing.remainingTermYears ?? 0).toString());
    setSavedLoanId(liabilityId);
    setHasSaved(true); // already persisted; show derived section immediately
    setErrorMessage('');
  }, [liabilityId, savedLoanId, state.liabilities]);

  const parsed = useMemo(() => {
    const name = parseItemName(draftName) ?? title;
    const balance = Number(draftBalance);
    const ratePct = Number(draftRatePct);
    const termYears = Number(draftTermYears);

    return {
      name,
      balance: Number.isFinite(balance) ? balance : null,
      ratePct: Number.isFinite(ratePct) ? ratePct : null,
      termYears: Number.isFinite(termYears) ? termYears : null,
    };
  }, [draftBalance, draftName, draftRatePct, draftTermYears, title]);

  const derived = useMemo(() => {
    if (!hasSaved) return null;
    if (parsed.balance === null || parsed.ratePct === null || parsed.termYears === null) return null;
    if (parsed.balance < 0 || parsed.ratePct < 0 || parsed.termYears < 0) return null;

    const init = initLoan({
      balance: parsed.balance,
      annualInterestRatePct: parsed.ratePct,
      remainingTermYears: Math.floor(parsed.termYears),
    });
    const month1 = stepLoanMonth({ balance: parsed.balance, monthlyPayment: init.monthlyPayment, monthlyRate: init.monthlyRate });

    return {
      monthlyPayment: init.monthlyPayment,
      monthlyInterest: month1.interest,
      monthlyPrincipal: month1.principal,
    };
  }, [hasSaved, parsed.balance, parsed.ratePct, parsed.termYears]);

  const onChangeAny = (setter: (v: string) => void) => (v: string) => {
    setErrorMessage('');
    setHasSaved(false);
    setter(v);
  };

  const calculate = () => {
    Keyboard.dismiss();

    const balance = parsed.balance;
    const ratePct = parsed.ratePct;
    const termYearsRaw = parsed.termYears;

    if (balance === null || ratePct === null || termYearsRaw === null) {
      setErrorMessage('Please enter valid numbers for all fields.');
      return;
    }
    if (balance < 0) {
      setErrorMessage('Outstanding balance cannot be negative.');
      return;
    }
    if (ratePct < 0) {
      setErrorMessage('Interest rate cannot be negative.');
      return;
    }

    const termYears = Math.floor(termYearsRaw);
    if (termYears < 1) {
      setErrorMessage('Remaining term must be at least 1 year.');
      return;
    }

    const startDateText = draftStartDate.trim();
    const startDateParsed = startDateText.length > 0 ? parseDdMmmYyyy(startDateText) : null;
    if (startDateText.length > 0 && !startDateParsed) {
      setErrorMessage('Enter loan start date as DD-MMM-YYYY (e.g. 05-Jan-2018).');
      return;
    }

    // Optional A2.1 derivation: if a start date is provided, treat entered balance + term as original contract,
    // derive today's state once, then overwrite fields and forget history.
    if (startDateParsed) {
      const today = new Date();
      // Start date in the future -> ignore derivation (spec); proceed as "today state".
      if (startDateParsed.getTime() > today.getTime()) {
        // Continue to save below without derivation.
      } else {
      const derived = deriveLoanStateAsOfToday({
        originalBalance: balance,
        annualRatePct: ratePct,
        originalTermMonths: termYears * 12,
        startDate: startDateParsed,
        today,
      });

      // Replace editable fields with derived "today state"
      const roundedBalance = Math.round(derived.currentBalance);
      const remainingTermYears = Math.ceil(derived.remainingTermMonths / 12);

      setDraftBalance(roundedBalance.toString());
      setDraftTermYears(remainingTermYears.toString());
      setDraftStartDate(''); // forget history

      // After updating drafts, proceed with saving using derived values.
      const id = savedLoanId ?? createId('loan');
      const next: LiabilityItem = {
        id,
        name: parsed.name,
        balance: roundedBalance,
        groupId,
        kind: 'loan',
        loanTemplate: template,
        annualInterestRatePct: ratePct,
        remainingTermYears,
      };

      setLiabilities(
        state.liabilities.some(l => l.id === id)
          ? state.liabilities.map(l => (l.id === id ? next : l))
          : [...state.liabilities, next],
      );

      // Materialize derived flows into the editable flat lists (read-only derived rows).
      // These are pinned to the top so they are immediately visible.
      const init = initLoan({
        balance: next.balance,
        annualInterestRatePct: next.annualInterestRatePct ?? 0,
        remainingTermYears: next.remainingTermYears ?? 1,
      });
      const month = stepLoanMonth({ balance: next.balance, monthlyPayment: init.monthlyPayment, monthlyRate: init.monthlyRate });
      const interestId = `loan-interest:${id}`;
      const principalId = `loan-principal:${id}`;
      // Mortgage payments are treated as expenses; overpayments are discretionary liability reductions.
      // Both interest and scheduled principal belong in expenses (full scheduled payment).
      setExpenses([
        { id: interestId, name: `${next.name} - Interest (Derived)`, monthlyAmount: month.interest, groupId: 'general' },
        { id: principalId, name: `${next.name} - Principal (Derived)`, monthlyAmount: month.principal, groupId: 'general' },
        ...state.expenses.filter(e => e.id !== interestId && e.id !== principalId),
      ]);
      // Remove any legacy loan-principal items from liabilityReductions (scheduled principal is now in expenses)
      setLiabilityReductions(state.liabilityReductions.filter(r => r.id !== principalId));

      setSavedLoanId(id);
      setHasSaved(true);
      setErrorMessage('');
      return;
      }
    }

    const id = savedLoanId ?? createId('loan');
    const next: LiabilityItem = {
      id,
      name: parsed.name,
      balance,
      groupId,
      kind: 'loan',
      loanTemplate: template,
      annualInterestRatePct: ratePct,
      remainingTermYears: termYears,
    };

    setLiabilities(state.liabilities.some(l => l.id === id) ? state.liabilities.map(l => (l.id === id ? next : l)) : [...state.liabilities, next]);

    // Materialize derived flows into the editable flat lists (read-only derived rows).
    // These are pinned to the top so they are immediately visible.
    const init = initLoan({
      balance: next.balance,
      annualInterestRatePct: next.annualInterestRatePct ?? 0,
      remainingTermYears: next.remainingTermYears ?? 1,
    });
    const month = stepLoanMonth({ balance: next.balance, monthlyPayment: init.monthlyPayment, monthlyRate: init.monthlyRate });
    const interestId = `loan-interest:${id}`;
    const principalId = `loan-principal:${id}`;
    // Mortgage payments are treated as expenses; overpayments are discretionary liability reductions.
    // Both interest and scheduled principal belong in expenses (full scheduled payment).
    setExpenses([
      { id: interestId, name: `${next.name} - Interest (Derived)`, monthlyAmount: month.interest, groupId: 'general' },
      { id: principalId, name: `${next.name} - Principal (Derived)`, monthlyAmount: month.principal, groupId: 'general' },
      ...state.expenses.filter(e => e.id !== interestId && e.id !== principalId),
    ]);
    // Remove any legacy loan-principal items from liabilityReductions (scheduled principal is now in expenses)
    setLiabilityReductions(state.liabilityReductions.filter(r => r.id !== principalId));

    setSavedLoanId(id);
    setHasSaved(true);
    setErrorMessage('');
  };

  const canDone: boolean = hasSaved && errorMessage.length === 0;

  return (
    <GlassScreen
      header={
        <ScreenHeader
          title={title}
          rightAccessory={
            <Button variant="text" size="sm" disabled={!canDone} onPress={() => navigation.goBack()}>Save</Button>
          }
        />
      }
    >
      <View style={[styles.stack, { gap: theme.layout.cardGap }]}>
        {errorMessage.length > 0 ? <ErrorBanner title="Can’t save" message={errorMessage} /> : null}

        <GlassCard>
          <View style={{ gap: theme.layout.cardGap }}>
            <FormField
              label="Name (optional)"
              value={draftName}
              onChangeText={onChangeAny(setDraftName)}
              placeholder={title}
              autoCapitalize="sentences"
              autoCorrect={false}
            />
            <FormField
              label="Outstanding balance (£)"
              value={draftBalance}
              onChangeText={onChangeAny(setDraftBalance)}
              placeholder="e.g. 250000"
              keyboardType="numeric"
            />
            <FormField
              label="Interest rate (% per year)"
              value={draftRatePct}
              onChangeText={onChangeAny(setDraftRatePct)}
              placeholder="e.g. 4.25"
              keyboardType="numeric"
            />
            <FormField
              label="Remaining term (years)"
              value={draftTermYears}
              onChangeText={onChangeAny(setDraftTermYears)}
              placeholder="e.g. 25"
              keyboardType="numeric"
            />
            <FormField
              label="Loan start date (optional)"
              helper="If provided, the app estimates your loan’s current balance based on the original contract."
              value={draftStartDate}
              onChangeText={onChangeAny(setDraftStartDate)}
              placeholder="e.g. 05-Jan-2018"
              autoCapitalize="words"
              autoCorrect={false}
            />
            <View style={styles.actionsRow}>
              <Button variant="secondary" size="md" onPress={calculate}>Calculate</Button>
            </View>
          </View>
        </GlassCard>

        {derived ? (
          <GlassCard>
            <SectionHeader variant="card" title="Derived (monthly)" />
            <ListRow title="Monthly payment" value={formatCurrencyFull(derived.monthlyPayment)} />
            <ListRow title="Monthly interest" value={formatCurrencyFull(derived.monthlyInterest)} />
            <ListRow title="Monthly principal" value={formatCurrencyFull(derived.monthlyPrincipal)} divider={false} />

            <Text style={[theme.typography.caption, { color: theme.colors.text.muted, marginTop: theme.spacing.sm }]}>
              Based on {formatCurrencyFull(Number(parsed.balance ?? 0))} at {formatPercent(Number(parsed.ratePct ?? 0), { decimals: 2 })} over{' '}
              {Math.floor(Number(parsed.termYears ?? 0))} years.
            </Text>

            <View style={{ marginTop: theme.spacing.base, gap: theme.spacing.xs }}>
              <Text style={[theme.typography.cardLabel, { color: theme.colors.text.secondary }]}>How this is calculated</Text>
              <Text style={[theme.typography.body, { color: theme.colors.text.muted }]}>
                If a loan start date is provided, the app estimates your current balance by applying the original loan terms from the start date up to today. Past payments are not shown. Projections always start from today.
              </Text>
            </View>
          </GlassCard>
        ) : null}
      </View>
    </GlassScreen>
  );
}

const styles = StyleSheet.create({
  stack: { flexDirection: 'column' },
  actionsRow: { flexDirection: 'row', justifyContent: 'flex-end' },
});
