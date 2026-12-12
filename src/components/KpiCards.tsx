import { AlertTriangle, CheckCircle2, Receipt, TrendingUp, Wallet } from 'lucide-react';
import { AssetKey, SimulationResult } from '../engine/types';
import { formatCurrency, formatPct } from '../utils/format';

interface KpiCardsProps {
  result: SimulationResult;
  counterpartResult: SimulationResult;
  onSwitchTaxMode: (mode: 'roth' | 'taxable') => void;
}

const ASSET_COLORS: Record<AssetKey, { dot: string; text: string; label: string }> = {
  schd: { dot: 'bg-[#15803d]', text: 'text-[#15803d]', label: 'SCHD' },
  voo: { dot: 'bg-blue-600', text: 'text-blue-700', label: 'VOO' },
  jepi: { dot: 'bg-amber-500', text: 'text-amber-700', label: 'JEPI' },
};

export function KpiCards({ result, counterpartResult, onSwitchTaxMode }: KpiCardsProps) {
  const isReal = result.input.displayMode === 'real';
  const isTaxable = result.input.taxMode === 'taxable';
  const { schd, voo, jepi } = result.summaries;

  const y1SchdDiv = isReal
    ? schd.year1RetirementAfterTaxDividendReal
    : schd.year1RetirementAfterTaxDividendNominal;
  const y1VooDiv = isReal
    ? voo.year1RetirementAfterTaxDividendReal
    : voo.year1RetirementAfterTaxDividendNominal;
  const y1JepiDiv = isReal
    ? jepi.year1RetirementAfterTaxDividendReal
    : jepi.year1RetirementAfterTaxDividendNominal;
  const y1SchdGap = isReal ? schd.year1RetirementGapReal : schd.year1RetirementGapNominal;

  const finalBalances: Record<AssetKey, number> = {
    schd: isReal ? schd.finalBalanceReal : schd.finalBalanceNominal,
    voo: isReal ? voo.finalBalanceReal : voo.finalBalanceNominal,
    jepi: isReal ? jepi.finalBalanceReal : jepi.finalBalanceNominal,
  };

  const taxDrags: Record<AssetKey, number> = {
    schd: isReal ? schd.cumulativeTaxDragReal : schd.cumulativeTaxDragNominal,
    voo: isReal ? voo.cumulativeTaxDragReal : voo.cumulativeTaxDragNominal,
    jepi: isReal ? jepi.cumulativeTaxDragReal : jepi.cumulativeTaxDragNominal,
  };

  // Counterpart taxable drag for Roth mode reference
  const taxableRefJepi = isReal
    ? counterpartResult.summaries.jepi.cumulativeTaxDragReal
    : counterpartResult.summaries.jepi.cumulativeTaxDragNominal;

  // Determine wealth winner
  const winnerKey = (['voo', 'schd', 'jepi'] as const).reduce((best, curr) =>
    finalBalances[curr] > finalBalances[best] ? curr : best,
  );

  // Build concise 1-line Reality Check Verdict
  const verdictHeadline = (() => {
    if (schd.crossoverYear !== null) {
      if (winnerKey === 'voo') {
        return `SCHD dividends cover 100% of spending by Year ${schd.crossoverYear} — but VOO still finishes ${formatCurrency(finalBalances.voo - finalBalances.schd, true)} ahead after selling shares.`;
      }
      return `SCHD hits 100% dividend coverage in Year ${schd.crossoverYear} (zero share sales) and leads ending wealth at ${formatCurrency(finalBalances.schd, true)}.`;
    }
    return `SCHD covers ${formatPct(schd.year1RetirementCoveragePct, 0)} of Year-1 spending (never reaches 100% purely on dividends) — ${ASSET_COLORS[winnerKey].label} finishes highest at ${formatCurrency(finalBalances[winnerKey], true)}.`;
  })();

  const lastRow = result.rows[result.rows.length - 1];
  const lastRowSchd = lastRow ? (isReal ? lastRow.real.schd : lastRow.nominal.schd) : null;
  const lastTarget = lastRow
    ? isReal
      ? lastRow.targetAnnualIncomeReal
      : lastRow.targetAnnualIncomeNominal
    : 0;
  const finalYearGap = lastRowSchd ? Math.max(0, lastTarget - lastRowSchd.afterTaxDividend) : 0;

  return (
    <div className="space-y-4">
      {/* Dynamic Reality Check Verdict Banner */}
      <div className="rounded-2xl border border-emerald-200/90 bg-gradient-to-r from-emerald-50/80 via-white to-white p-4 shadow-2xs sm:px-5 sm:py-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#15803d] text-white">
              <TrendingUp className="h-4 w-4" />
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#15803d]">
                Reality Check · {isTaxable ? 'Taxable Brokerage' : 'Roth IRA (Tax-Free)'} ·{' '}
                {isReal ? "Today's Dollars" : 'Nominal Dollars'}
              </p>
              <h2 className="mt-0.5 text-sm font-bold leading-snug text-slate-900 sm:text-base">
                {verdictHeadline}
              </h2>
            </div>
          </div>
          {isTaxable && taxDrags.jepi > taxDrags.voo && (
            <span className="shrink-0 self-start rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-[11px] font-semibold text-amber-800 sm:self-center">
              JEPI pays {formatCurrency(taxDrags.jepi - taxDrags.voo, true)} more tax than VOO
            </span>
          )}
        </div>
      </div>

      {/* 4 Core KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {/* Card 1: Year-1 Retirement Annual Cash Flow */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Year-1 Retirement Cash Flow
            </p>
            <span
              className={`rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums ${
                schd.year1RetirementCoveragePct >= 100
                  ? 'bg-emerald-50 text-[#15803d]'
                  : 'bg-slate-100 text-slate-700'
              }`}
            >
              {formatPct(schd.year1RetirementCoveragePct, 1)} of target
            </span>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-extrabold tracking-tight tabular-nums text-[#15803d]">
              {formatCurrency(y1SchdDiv)}
            </span>
            <span className="text-xs font-medium text-slate-500">/ yr SCHD pure div</span>
          </div>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            {y1SchdGap > 1 ? (
              <>
                Year-1 gap: <strong className="text-slate-700">{formatCurrency(y1SchdGap)}/yr</strong>{' '}
                covered via share sales
              </>
            ) : (
              <span className="font-medium text-[#15803d]">
                Covers 100% of Year-1 spending with zero shares sold
              </span>
            )}
          </p>
          <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-[11px] tabular-nums text-slate-500">
            <span>
              VOO div: <strong className="text-blue-700">{formatCurrency(y1VooDiv)}</strong>
            </span>
            <span>
              JEPI div: <strong className="text-amber-700">{formatCurrency(y1JepiDiv)}</strong>
            </span>
          </div>
        </div>

        {/* Card 2: Dividend Crossover Year */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
              SCHD Dividend Crossover
            </p>
            {schd.crossoverYear !== null ? (
              <CheckCircle2 className="h-4 w-4 text-[#15803d]" />
            ) : (
              <AlertTriangle className="h-4 w-4 text-amber-500" />
            )}
          </div>

          {schd.crossoverYear !== null ? (
            <>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-2xl font-extrabold tracking-tight tabular-nums text-slate-900">
                  Year {schd.crossoverYear}
                </span>
                <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-[#15803d]">
                  Retirement Yr {schd.crossoverRetirementYear}
                </span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                First year SCHD after-tax dividends fully fund target income —{' '}
                <strong className="text-slate-700">no further shares sold</strong>.
              </p>
            </>
          ) : (
            <>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-2xl font-extrabold tracking-tight text-amber-700">
                  Never Reached
                </span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-500 tabular-nums">
                SCHD still falls short by{' '}
                <strong className="text-slate-800">{formatCurrency(finalYearGap)}/yr</strong> at
                Year {result.totalYears} ({formatPct(lastRowSchd?.dividendCoveragePct ?? 0, 1)}{' '}
                covered).
              </p>
            </>
          )}

          <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-[11px] text-slate-500">
            <span>
              VOO crossover:{' '}
              <strong className="text-slate-700">
                {voo.crossoverYear ? `Yr ${voo.crossoverYear}` : 'Sells shares'}
              </strong>
            </span>
            <span>
              JEPI crossover:{' '}
              <strong className="text-slate-700">
                {jepi.crossoverYear ? `Yr ${jepi.crossoverYear}` : 'Shortfall'}
              </strong>
            </span>
          </div>
        </div>

        {/* Card 3: Final Portfolio Balance */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Final Balance (Year {result.totalYears})
            </p>
            <Wallet className="h-4 w-4 text-slate-400" />
          </div>

          <div className="mt-3 space-y-2">
            {(['schd', 'voo', 'jepi'] as const).map((key) => {
              const sum = result.summaries[key];
              const bal = finalBalances[key];
              const isWinner = key === winnerKey && bal > 0;
              return (
                <div key={key} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className={`h-2.5 w-2.5 rounded-full ${ASSET_COLORS[key].dot}`} />
                    <span className="font-bold text-slate-800">{ASSET_COLORS[key].label}</span>
                    {isWinner && (
                      <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold text-[#15803d]">
                        Highest
                      </span>
                    )}
                    {sum.depletedYear !== null && (
                      <span className="rounded bg-rose-50 px-1.5 py-0.5 text-[10px] font-bold text-rose-700">
                        Depleted Yr {sum.depletedYear}
                      </span>
                    )}
                  </div>
                  <span
                    className={`font-extrabold tabular-nums ${
                      sum.depletedYear !== null ? 'text-rose-600' : 'text-slate-900'
                    }`}
                  >
                    {formatCurrency(bal, true)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Card 4: Total Cumulative Tax Drag */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Cumulative Tax Drag
            </p>
            <Receipt className="h-4 w-4 text-slate-400" />
          </div>

          {isTaxable ? (
            <div className="mt-3 space-y-2">
              {(['jepi', 'schd', 'voo'] as const).map((key) => {
                const drag = taxDrags[key];
                const isHighestTax =
                  drag > 0 && drag >= taxDrags.schd && drag >= taxDrags.voo && drag >= taxDrags.jepi;
                return (
                  <div key={key} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className={`h-2.5 w-2.5 rounded-full ${ASSET_COLORS[key].dot}`} />
                      <span className="font-bold text-slate-800">{ASSET_COLORS[key].label}</span>
                      <span className="text-[10px] text-slate-400">
                        {key === 'jepi'
                          ? `${result.input.taxes.ordinaryIncomeRate}% Ord.`
                          : `${result.input.taxes.qualifiedDividendRate}% Qual.`}
                      </span>
                    </div>
                    <span
                      className={`font-extrabold tabular-nums ${
                        isHighestTax ? 'text-rose-600' : 'text-slate-900'
                      }`}
                    >
                      -{formatCurrency(drag, true)}
                    </span>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="mt-2">
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-extrabold tabular-nums text-[#15803d]">$0</span>
                <span className="text-xs font-semibold text-slate-500">Roth IRA Tax-Free</span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-500 tabular-nums">
                In a Taxable account, JEPI alone would lose{' '}
                <strong className="text-amber-700">{formatCurrency(taxableRefJepi, true)}</strong>{' '}
                to direct IRS tax drag.
              </p>
              <button
                type="button"
                onClick={() => onSwitchTaxMode('taxable')}
                className="mt-2 text-xs font-semibold text-[#15803d] underline-offset-2 hover:underline"
              >
                Switch to Taxable Brokerage to inspect →
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
