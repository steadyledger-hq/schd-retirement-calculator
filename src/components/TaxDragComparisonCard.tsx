import { Scale } from 'lucide-react';
import { AssetKey, SimulationResult } from '../engine/types';
import { formatCurrency } from '../utils/format';

interface TaxDragComparisonCardProps {
  rothResult: SimulationResult;
  taxableResult: SimulationResult;
  activeTaxMode: 'roth' | 'taxable';
  displayMode: 'real' | 'nominal';
}

const META: Record<AssetKey, { ticker: string; bar: string; taxLabel: string }> = {
  schd: { ticker: 'SCHD', bar: 'bg-[#15803d]', taxLabel: 'Qualified Div + LTCG' },
  voo: { ticker: 'VOO', bar: 'bg-blue-600', taxLabel: 'Low Div + Basis LTCG' },
  jepi: { ticker: 'JEPI', bar: 'bg-amber-500', taxLabel: 'Ordinary Income Tax' },
};

export function TaxDragComparisonCard({
  rothResult,
  taxableResult,
  activeTaxMode,
  displayMode,
}: TaxDragComparisonCardProps) {
  const isReal = displayMode === 'real';

  const items = (['schd', 'voo', 'jepi'] as const).map((key) => {
    const rothSum = rothResult.summaries[key];
    const taxSum = taxableResult.summaries[key];

    const rothFinal = isReal ? rothSum.finalBalanceReal : rothSum.finalBalanceNominal;
    const taxFinal = isReal ? taxSum.finalBalanceReal : taxSum.finalBalanceNominal;
    const directTax = isReal ? taxSum.cumulativeTaxDragReal : taxSum.cumulativeTaxDragNominal;
    const wealthLost = Math.max(0, rothFinal - taxFinal);
    const pctLost = rothFinal > 0 ? (wealthLost / rothFinal) * 100 : 0;

    const bothDepleted = rothSum.depletedYear !== null && taxSum.depletedYear !== null;
    const yearsLost =
      bothDepleted && rothSum.depletedYear !== null && taxSum.depletedYear !== null
        ? Math.max(0, rothSum.depletedYear - taxSum.depletedYear)
        : 0;

    return {
      key,
      rothSum,
      taxSum,
      rothFinal,
      taxFinal,
      directTax,
      wealthLost,
      pctLost,
      bothDepleted,
      yearsLost,
      barMetric: Math.max(wealthLost, directTax),
    };
  });

  const maxBarMetric = Math.max(1, ...items.map((x) => x.barMetric));

  return (
    <section
      id="tax-drag-comparison"
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs sm:p-6"
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Scale className="h-4 w-4 text-[#15803d]" />
            <h3 className="text-base font-bold text-slate-900">
              Taxable vs. Roth IRA Reality Check
            </h3>
          </div>
          <p className="mt-0.5 text-xs text-slate-500">
            Side-by-side IRS taxes paid and compounding drag over {taxableResult.totalYears} years (
            {isReal ? "Today's $" : 'Nominal $'}).
          </p>
        </div>
        <span
          className={`self-start rounded-full border px-2.5 py-1 text-[11px] font-semibold sm:self-center ${
            activeTaxMode === 'taxable'
              ? 'border-amber-200 bg-amber-50 text-amber-800'
              : 'border-emerald-200 bg-emerald-50 text-[#15803d]'
          }`}
        >
          Viewing: {activeTaxMode === 'taxable' ? 'Taxable Brokerage' : 'Roth IRA (0% Tax)'}
        </span>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
        {items.map((item) => {
          const widthPct = Math.min(100, Math.max(8, (item.barMetric / maxBarMetric) * 100));
          return (
            <div
              key={item.key}
              className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-3.5"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <span className={`h-2.5 w-2.5 rounded-full ${META[item.key].bar}`} />
                  <span className="text-xs font-extrabold text-slate-900">
                    {META[item.key].ticker}
                  </span>
                </div>
                <span className="text-[10px] font-medium text-slate-500">
                  {META[item.key].taxLabel}
                </span>
              </div>

              <div className="mt-2.5 space-y-1 text-xs tabular-nums">
                <div className="flex justify-between">
                  <span className="text-slate-500">Roth IRA Final</span>
                  <span
                    className={`font-bold ${
                      item.rothSum.depletedYear !== null ? 'text-rose-600' : 'text-slate-900'
                    }`}
                  >
                    {item.rothSum.depletedYear !== null
                      ? `Depleted Yr ${item.rothSum.depletedYear}`
                      : formatCurrency(item.rothFinal, true)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Taxable Final</span>
                  <span
                    className={`font-bold ${
                      item.taxSum.depletedYear !== null ? 'text-rose-600' : 'text-slate-800'
                    }`}
                  >
                    {item.taxSum.depletedYear !== null
                      ? `Depleted Yr ${item.taxSum.depletedYear}`
                      : formatCurrency(item.taxFinal, true)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Direct Taxes Paid</span>
                  <span className="font-bold text-rose-600">
                    -{formatCurrency(item.directTax, true)}
                  </span>
                </div>
              </div>

              <div className="mt-3 border-t border-slate-200/70 pt-2.5">
                <div className="flex items-center justify-between text-[11px] tabular-nums">
                  {item.bothDepleted ? (
                    <>
                      <span className="font-semibold text-slate-600">Tax Impact on Runway</span>
                      <span className="font-extrabold text-rose-700">
                        {item.yearsLost > 0
                          ? `Runs out ${item.yearsLost} yr${item.yearsLost === 1 ? '' : 's'} earlier`
                          : 'Depletes same yr'}
                      </span>
                    </>
                  ) : (
                    <>
                      <span className="font-semibold text-slate-600">Total Wealth Lost</span>
                      <span className="font-extrabold text-rose-700">
                        -{formatCurrency(item.wealthLost, true)} ({item.pctLost.toFixed(1)}%)
                      </span>
                    </>
                  )}
                </div>
                <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-200">
                  <div
                    className={`h-full rounded-full ${
                      item.key === 'jepi'
                        ? 'bg-amber-500'
                        : item.key === 'schd'
                          ? 'bg-[#15803d]'
                          : 'bg-blue-600'
                    }`}
                    style={{ width: `${widthPct}%` }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
