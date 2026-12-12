import { useRef, useState } from 'react';
import { Download } from 'lucide-react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceArea,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { SimulationResult } from '../engine/types';
import { formatAxisDollar, formatCurrency, formatPct } from '../utils/format';
import { exportChartAsPng } from '../utils/pngExport';

interface ChartsSectionProps {
  result: SimulationResult;
}

interface CashflowPoint {
  year: number;
  phase: 'accumulation' | 'retirement';
  retirementYear: number | null;
  target: number;
  schd: number;
  voo: number;
  jepi: number;
  schdSold: number;
  vooSold: number;
  jepiSold: number;
  schdCov: number;
}

interface BalancePoint {
  year: number;
  phase: 'accumulation' | 'retirement';
  retirementYear: number | null;
  schd: number;
  voo: number;
  jepi: number;
  schdTax: number;
  vooTax: number;
  jepiTax: number;
}

function CashflowTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: Array<{ payload: CashflowPoint }>;
}) {
  if (!active || !payload || !payload.length) return null;
  const pt = payload[0].payload;
  const phaseLabel =
    pt.phase === 'accumulation'
      ? 'Accumulation (DRIP)'
      : `Retirement Yr ${pt.retirementYear}`;

  return (
    <div className="min-w-[220px] rounded-xl border border-slate-200 bg-white/98 p-3 text-xs shadow-lg">
      <div className="flex items-center justify-between border-b border-slate-100 pb-1.5">
        <span className="font-bold text-slate-900">Year {pt.year}</span>
        <span
          className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
            pt.phase === 'accumulation'
              ? 'bg-slate-100 text-slate-600'
              : 'bg-emerald-50 text-[#15803d]'
          }`}
        >
          {phaseLabel}
        </span>
      </div>

      <div className="mt-2 space-y-1.5 tabular-nums">
        <div className="flex items-center justify-between text-slate-600">
          <span className="font-semibold text-slate-900">Target Income</span>
          <span className="font-bold text-slate-900">{formatCurrency(pt.target)}/yr</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-1.5 font-semibold text-[#15803d]">
            <span className="h-2 w-2 rounded-full bg-[#15803d]" />
            SCHD Div
          </span>
          <span className="font-bold text-slate-900">
            {formatCurrency(pt.schd)}{' '}
            <span className="font-normal text-slate-400">({formatPct(pt.schdCov, 0)})</span>
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-1.5 font-semibold text-blue-700">
            <span className="h-2 w-2 rounded-full bg-blue-600" />
            VOO Div
          </span>
          <span className="font-bold text-slate-900">{formatCurrency(pt.voo)}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-1.5 font-semibold text-amber-700">
            <span className="h-2 w-2 rounded-full bg-amber-500" />
            JEPI Div
          </span>
          <span className="font-bold text-slate-900">{formatCurrency(pt.jepi)}</span>
        </div>
      </div>

      {pt.phase === 'retirement' && (
        <div className="mt-2 border-t border-slate-100 pt-1.5 text-[11px] tabular-nums text-slate-500">
          <div className="flex justify-between">
            <span>VOO shares sold:</span>
            <span className="font-semibold text-slate-700">{formatCurrency(pt.vooSold)}</span>
          </div>
          <div className="flex justify-between">
            <span>SCHD shares sold:</span>
            <span className="font-semibold text-slate-700">
              {pt.schdSold < 1 ? '$0 (Covered!)' : formatCurrency(pt.schdSold)}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

function BalanceTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: Array<{ payload: BalancePoint }>;
}) {
  if (!active || !payload || !payload.length) return null;
  const pt = payload[0].payload;
  const phaseLabel =
    pt.phase === 'accumulation'
      ? 'Accumulation (DRIP)'
      : `Retirement Yr ${pt.retirementYear}`;

  return (
    <div className="min-w-[220px] rounded-xl border border-slate-200 bg-white/98 p-3 text-xs shadow-lg">
      <div className="flex items-center justify-between border-b border-slate-100 pb-1.5">
        <span className="font-bold text-slate-900">Year {pt.year}</span>
        <span
          className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
            pt.phase === 'accumulation'
              ? 'bg-slate-100 text-slate-600'
              : 'bg-emerald-50 text-[#15803d]'
          }`}
        >
          {phaseLabel}
        </span>
      </div>

      <div className="mt-2 space-y-1.5 tabular-nums">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-1.5 font-semibold text-[#15803d]">
            <span className="h-2 w-2 rounded-full bg-[#15803d]" />
            SCHD Balance
          </span>
          <span className="font-bold text-slate-900">{formatCurrency(pt.schd)}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-1.5 font-semibold text-blue-700">
            <span className="h-2 w-2 rounded-full bg-blue-600" />
            VOO Balance
          </span>
          <span className="font-bold text-slate-900">{formatCurrency(pt.voo)}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-1.5 font-semibold text-amber-700">
            <span className="h-2 w-2 rounded-full bg-amber-500" />
            JEPI Balance
          </span>
          <span className="font-bold text-slate-900">{formatCurrency(pt.jepi)}</span>
        </div>
      </div>

      {(pt.jepiTax > 0 || pt.schdTax > 0 || pt.vooTax > 0) && (
        <div className="mt-2 border-t border-slate-100 pt-1.5 text-[11px] tabular-nums text-slate-500">
          <div className="flex justify-between">
            <span>Cumul. Tax (JEPI / SCHD / VOO):</span>
          </div>
          <div className="mt-0.5 font-semibold text-slate-700">
            {formatCurrency(pt.jepiTax, true)} / {formatCurrency(pt.schdTax, true)} /{' '}
            {formatCurrency(pt.vooTax, true)}
          </div>
        </div>
      )}
    </div>
  );
}

export function ChartsSection({ result }: ChartsSectionProps) {
  const cashflowRef = useRef<HTMLDivElement>(null);
  const balanceRef = useRef<HTMLDivElement>(null);
  const [exportingChart, setExportingChart] = useState<'cashflow' | 'balance' | null>(null);

  const isReal = result.input.displayMode === 'real';
  const isTaxable = result.input.taxMode === 'taxable';
  const accumEnd = result.input.yearsUntilRetirement;
  const totalYears = result.totalYears;
  const retStartYear = accumEnd > 0 ? accumEnd + 1 : 1;

  const cashflowData: CashflowPoint[] = result.rows.map((row) => {
    const d = isReal ? row.real : row.nominal;
    return {
      year: row.year,
      phase: row.phase,
      retirementYear: row.retirementYear,
      target: isReal ? row.targetAnnualIncomeReal : row.targetAnnualIncomeNominal,
      schd: Math.round(d.schd.afterTaxDividend),
      voo: Math.round(d.voo.afterTaxDividend),
      jepi: Math.round(d.jepi.afterTaxDividend),
      schdSold: Math.round(d.schd.sharesSoldGross),
      vooSold: Math.round(d.voo.sharesSoldGross),
      jepiSold: Math.round(d.jepi.sharesSoldGross),
      schdCov: d.schd.dividendCoveragePct,
    };
  });

  const balanceData: BalancePoint[] = result.rows.map((row) => {
    const d = isReal ? row.real : row.nominal;
    return {
      year: row.year,
      phase: row.phase,
      retirementYear: row.retirementYear,
      schd: Math.round(d.schd.endingBalance),
      voo: Math.round(d.voo.endingBalance),
      jepi: Math.round(d.jepi.endingBalance),
      schdTax: Math.round(d.schd.cumulativeTaxPaid),
      vooTax: Math.round(d.voo.cumulativeTaxPaid),
      jepiTax: Math.round(d.jepi.cumulativeTaxPaid),
    };
  });

  const scenarioSubtitle = `${formatCurrency(result.input.initialInvestment, true)} start · ${formatCurrency(result.input.monthlyContribution)}/mo (${accumEnd}yr accum. / ${result.input.yearsInRetirement}yr retire.) · Target ${formatCurrency(result.input.targetMonthlyIncome)}/mo · ${isTaxable ? 'Taxable' : 'Roth IRA'} · ${isReal ? "Today's $" : 'Nominal $'}`;

  const handleExportCashflow = async () => {
    setExportingChart('cashflow');
    try {
      const { schd, jepi } = result.summaries;
      const y1Schd = isReal
        ? schd.year1RetirementAfterTaxDividendReal
        : schd.year1RetirementAfterTaxDividendNominal;
      const y1Jepi = isReal
        ? jepi.year1RetirementAfterTaxDividendReal
        : jepi.year1RetirementAfterTaxDividendNominal;

      await exportChartAsPng({
        containerEl: cashflowRef.current,
        filename: `steadyledger-schd-cashflow-${result.input.taxMode}.png`,
        title: 'Annual After-Tax Dividend Cash Flow vs. Target Income',
        subtitle: scenarioSubtitle,
        legendItems: [
          { label: 'SCHD After-Tax Div', color: '#15803d' },
          { label: 'VOO After-Tax Div', color: '#2563eb' },
          { label: 'JEPI After-Tax Dist', color: '#d97706' },
          { label: 'Target Annual Income', color: '#0f172a', dashed: true },
        ],
        footerStats: [
          {
            label: 'SCHD Yr-1 Retire. Div',
            value: `${formatCurrency(y1Schd)} (${formatPct(schd.year1RetirementCoveragePct, 0)})`,
            accent: '#15803d',
          },
          {
            label: 'SCHD Crossover Year',
            value: schd.crossoverYear
              ? `Year ${schd.crossoverYear} (Ret. Yr ${schd.crossoverRetirementYear})`
              : 'Not Reached',
            accent: schd.crossoverYear ? '#0f172a' : '#b45309',
          },
          {
            label: 'JEPI Yr-1 Retire. Dist',
            value: formatCurrency(y1Jepi),
            accent: '#b45309',
          },
          {
            label: 'Account & Basis',
            value: `${isTaxable ? 'Taxable' : 'Roth IRA'} · ${isReal ? "Today's $" : 'Nominal'}`,
            accent: '#0f172a',
          },
        ],
      });
    } finally {
      setExportingChart(null);
    }
  };

  const handleExportBalance = async () => {
    setExportingChart('balance');
    try {
      const { schd, voo, jepi } = result.summaries;
      const fSchd = isReal ? schd.finalBalanceReal : schd.finalBalanceNominal;
      const fVoo = isReal ? voo.finalBalanceReal : voo.finalBalanceNominal;
      const fJepi = isReal ? jepi.finalBalanceReal : jepi.finalBalanceNominal;
      const jepiTax = isReal ? jepi.cumulativeTaxDragReal : jepi.cumulativeTaxDragNominal;

      await exportChartAsPng({
        containerEl: balanceRef.current,
        filename: `steadyledger-portfolio-balance-${result.input.taxMode}.png`,
        title: 'Portfolio Balance Trajectory (Accumulation & Retirement)',
        subtitle: scenarioSubtitle,
        legendItems: [
          { label: 'SCHD Balance', color: '#15803d' },
          { label: 'VOO Balance', color: '#2563eb' },
          { label: 'JEPI Balance', color: '#d97706' },
        ],
        footerStats: [
          { label: `SCHD Yr-${totalYears} Final`, value: formatCurrency(fSchd, true), accent: '#15803d' },
          { label: `VOO Yr-${totalYears} Final`, value: formatCurrency(fVoo, true), accent: '#2563eb' },
          {
            label: `JEPI Yr-${totalYears} Final`,
            value: jepi.depletedYear ? `Depleted Yr ${jepi.depletedYear}` : formatCurrency(fJepi, true),
            accent: jepi.depletedYear ? '#dc2626' : '#b45309',
          },
          {
            label: isTaxable ? 'JEPI Cumul. Tax Drag' : 'Tax Mode',
            value: isTaxable ? `-${formatCurrency(jepiTax, true)}` : 'Roth IRA ($0 Tax)',
            accent: isTaxable ? '#dc2626' : '#15803d',
          },
        ],
      });
    } finally {
      setExportingChart(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* CHART 1: Annual After-Tax Cash Flow vs Target Income */}
      <section
        id="chart-cashflow"
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs sm:p-6"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Annual After-Tax Cash Flow vs. Target Income
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              Pure after-tax dividends/distributions (excluding share sales) vs. your{' '}
              {formatCurrency(result.input.targetMonthlyIncome * 12)}/yr real spending goal.
            </p>
          </div>
          <button
            type="button"
            onClick={handleExportCashflow}
            disabled={exportingChart === 'cashflow'}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 self-start rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 disabled:opacity-60"
          >
            <Download className="h-3.5 w-3.5 text-slate-500" />
            {exportingChart === 'cashflow' ? 'Exporting...' : 'Export PNG'}
          </button>
        </div>

        {/* Custom Inline Legend */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-semibold text-slate-700">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-0.5 w-4 rounded bg-[#15803d]" />
              SCHD Dividend Snowball
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-0.5 w-4 rounded bg-blue-600" />
              VOO Dividends
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-0.5 w-4 rounded bg-amber-500" />
              JEPI Distributions
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-4 border-t-2 border-dashed border-slate-900" />
              Target Income
            </span>
          </div>
          {result.summaries.schd.crossoverYear !== null && (
            <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-[#15803d]">
              SCHD Crossover: Yr {result.summaries.schd.crossoverYear}
            </span>
          )}
        </div>

        <div ref={cashflowRef} className="mt-4 h-72 w-full sm:h-80">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={cashflowData} margin={{ top: 20, right: 16, left: 4, bottom: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
              {accumEnd > 0 && (
                <ReferenceArea x1={1} x2={accumEnd} fill="#f1f5f9" fillOpacity={0.75} />
              )}
              <ReferenceArea x1={retStartYear} x2={totalYears} fill="#ecfdf5" fillOpacity={0.45} />
              {accumEnd > 0 && (
                <ReferenceLine
                  x={retStartYear}
                  stroke="#94a3b8"
                  strokeDasharray="4 4"
                  label={{
                    value: 'Retire',
                    position: 'top',
                    fill: '#475569',
                    fontSize: 10,
                    fontWeight: 700,
                  }}
                />
              )}
              {result.summaries.schd.crossoverYear !== null && (
                <ReferenceLine
                  x={result.summaries.schd.crossoverYear}
                  stroke="#15803d"
                  strokeDasharray="3 3"
                  label={{
                    value: `Yr ${result.summaries.schd.crossoverYear}`,
                    position: 'top',
                    fill: '#15803d',
                    fontSize: 10,
                    fontWeight: 700,
                  }}
                />
              )}
              <XAxis
                dataKey="year"
                tickFormatter={(v) => `Yr ${v}`}
                tick={{ fontSize: 11, fill: '#64748b' }}
                axisLine={{ stroke: '#cbd5e1' }}
                tickLine={false}
                minTickGap={24}
              />
              <YAxis
                tickFormatter={formatAxisDollar}
                tick={{ fontSize: 11, fill: '#64748b' }}
                axisLine={false}
                tickLine={false}
                width={58}
              />
              <Tooltip content={<CashflowTooltip />} />
              <Line
                type="monotone"
                dataKey="target"
                name="Target Income"
                stroke="#0f172a"
                strokeWidth={2}
                strokeDasharray="6 4"
                dot={false}
                isAnimationActive={false}
              />
              <Line
                type="monotone"
                dataKey="schd"
                name="SCHD"
                stroke="#15803d"
                strokeWidth={2.75}
                dot={false}
                activeDot={{ r: 5 }}
                isAnimationActive={false}
              />
              <Line
                type="monotone"
                dataKey="voo"
                name="VOO"
                stroke="#2563eb"
                strokeWidth={2.25}
                dot={false}
                activeDot={{ r: 4 }}
                isAnimationActive={false}
              />
              <Line
                type="monotone"
                dataKey="jepi"
                name="JEPI"
                stroke="#d97706"
                strokeWidth={2.25}
                dot={false}
                activeDot={{ r: 4 }}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* CHART 2: Portfolio Balance Trajectory */}
      <section
        id="chart-balance"
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs sm:p-6"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Portfolio Balance Trajectory
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              Total ending market value across Accumulation (DRIP) and Retirement (dividend draw +
              share sales as needed).
            </p>
          </div>
          <button
            type="button"
            onClick={handleExportBalance}
            disabled={exportingChart === 'balance'}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 self-start rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 disabled:opacity-60"
          >
            <Download className="h-3.5 w-3.5 text-slate-500" />
            {exportingChart === 'balance' ? 'Exporting...' : 'Export PNG'}
          </button>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs font-semibold text-slate-700">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-0.5 w-4 rounded bg-[#15803d]" />
            SCHD Portfolio
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-0.5 w-4 rounded bg-blue-600" />
            VOO Portfolio
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-0.5 w-4 rounded bg-amber-500" />
            JEPI Portfolio
          </span>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
            <span className="inline-block h-2.5 w-2.5 rounded-xs border border-slate-300 bg-slate-100" />
            Accumulation
          </span>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
            <span className="inline-block h-2.5 w-2.5 rounded-xs border border-emerald-200 bg-emerald-50" />
            Retirement
          </span>
        </div>

        <div ref={balanceRef} className="mt-4 h-72 w-full sm:h-80">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={balanceData} margin={{ top: 20, right: 16, left: 4, bottom: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
              {accumEnd > 0 && (
                <ReferenceArea x1={1} x2={accumEnd} fill="#f1f5f9" fillOpacity={0.75} />
              )}
              <ReferenceArea x1={retStartYear} x2={totalYears} fill="#ecfdf5" fillOpacity={0.45} />
              {accumEnd > 0 && (
                <ReferenceLine
                  x={retStartYear}
                  stroke="#94a3b8"
                  strokeDasharray="4 4"
                  label={{
                    value: 'Retire',
                    position: 'top',
                    fill: '#475569',
                    fontSize: 10,
                    fontWeight: 700,
                  }}
                />
              )}
              <XAxis
                dataKey="year"
                tickFormatter={(v) => `Yr ${v}`}
                tick={{ fontSize: 11, fill: '#64748b' }}
                axisLine={{ stroke: '#cbd5e1' }}
                tickLine={false}
                minTickGap={24}
              />
              <YAxis
                tickFormatter={formatAxisDollar}
                tick={{ fontSize: 11, fill: '#64748b' }}
                axisLine={false}
                tickLine={false}
                width={58}
              />
              <Tooltip content={<BalanceTooltip />} />
              <Line
                type="monotone"
                dataKey="schd"
                name="SCHD"
                stroke="#15803d"
                strokeWidth={2.75}
                dot={false}
                activeDot={{ r: 5 }}
                isAnimationActive={false}
              />
              <Line
                type="monotone"
                dataKey="voo"
                name="VOO"
                stroke="#2563eb"
                strokeWidth={2.5}
                dot={false}
                activeDot={{ r: 5 }}
                isAnimationActive={false}
              />
              <Line
                type="monotone"
                dataKey="jepi"
                name="JEPI"
                stroke="#d97706"
                strokeWidth={2.25}
                dot={false}
                activeDot={{ r: 4 }}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
}
