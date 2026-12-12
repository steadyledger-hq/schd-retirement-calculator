import { useState } from 'react';
import { ChevronDown, ChevronUp, FileSpreadsheet } from 'lucide-react';
import { SimulationResult } from '../engine/types';
import { downloadLedgerCsv } from '../utils/csvExport';
import { formatCurrency } from '../utils/format';

interface YearByYearLedgerProps {
  result: SimulationResult;
}

export function YearByYearLedger({ result }: YearByYearLedgerProps) {
  const [expanded, setExpanded] = useState(false);
  const [filterPhase, setFilterPhase] = useState<'all' | 'retirement' | 'accumulation'>('all');

  const isReal = result.input.displayMode === 'real';
  const filteredRows = result.rows.filter((row) =>
    filterPhase === 'all' ? true : row.phase === filterPhase,
  );

  return (
    <section className="rounded-2xl border border-slate-200 bg-white shadow-2xs">
      <div className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="flex items-center gap-3 text-left"
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
            {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-bold text-slate-900">Year-by-Year Ledger</h3>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 tabular-nums">
                {result.totalYears} Years ({result.input.yearsUntilRetirement} Accum. /{' '}
                {result.input.yearsInRetirement} Retire.)
              </span>
            </div>
            <p className="mt-0.5 text-xs text-slate-500">
              {expanded
                ? 'Inspect annual after-tax dividends, VOO share sales, JEPI tax drag, and ending balances.'
                : 'Click to expand full annual breakdown for SCHD, VOO, and JEPI.'}
            </p>
          </div>
        </button>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => downloadLedgerCsv(result)}
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white shadow-2xs transition hover:bg-slate-800"
          >
            <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-400" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="shrink-0 whitespace-nowrap rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            {expanded ? 'Collapse' : 'Expand'}
          </button>
        </div>
      </div>

      {expanded && (
        <div className="border-t border-slate-100 px-5 pb-5 pt-4 sm:px-6">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex rounded-xl bg-slate-100 p-1 text-xs">
              {(
                [
                  { id: 'all', label: 'All Years' },
                  { id: 'retirement', label: 'Retirement Only' },
                  { id: 'accumulation', label: 'Accumulation' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilterPhase(tab.id)}
                  className={`rounded-lg px-3 py-1 font-semibold transition ${
                    filterPhase === tab.id
                      ? 'bg-white text-slate-900 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <span className="text-[11px] text-slate-400">
              All values in {isReal ? "Today's Real $" : 'Nominal $'} ·{' '}
              {result.input.taxMode === 'taxable' ? 'After-Tax (Taxable)' : 'Roth IRA (0% Tax)'}
            </span>
          </div>

          <div className="max-h-[480px] overflow-auto rounded-xl border border-slate-200">
            <table className="min-w-full divide-y divide-slate-200 text-right text-xs tabular-nums">
              <thead className="sticky top-0 z-10 bg-slate-50 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="sticky left-0 z-20 bg-slate-50 px-3 py-2.5 text-left">Year</th>
                  <th className="px-3 py-2.5 text-left">Phase</th>
                  <th className="px-3 py-2.5">Target</th>
                  <th className="px-3 py-2.5 text-[#15803d]">SCHD Div</th>
                  <th className="px-3 py-2.5 text-[#15803d]">SCHD Bal</th>
                  <th className="px-3 py-2.5 text-blue-700">VOO Sold</th>
                  <th className="px-3 py-2.5 text-blue-700">VOO Bal</th>
                  <th className="px-3 py-2.5 text-amber-700">JEPI Div</th>
                  <th className="px-3 py-2.5 text-rose-600">JEPI Cum. Tax</th>
                  <th className="px-3 py-2.5 text-amber-700">JEPI Bal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {filteredRows.map((row) => {
                  const d = isReal ? row.real : row.nominal;
                  const target = isReal
                    ? row.targetAnnualIncomeReal
                    : row.targetAnnualIncomeNominal;
                  const isCrossover = result.summaries.schd.crossoverYear === row.year;

                  return (
                    <tr
                      key={row.year}
                      className={
                        isCrossover
                          ? 'bg-emerald-50/70'
                          : row.phase === 'retirement'
                            ? 'hover:bg-slate-50/80'
                            : 'bg-slate-50/30 hover:bg-slate-50'
                      }
                    >
                      <td className="sticky left-0 whitespace-nowrap bg-inherit px-3 py-2 text-left font-bold text-slate-900">
                        Yr {row.year}
                        {isCrossover && (
                          <span className="ml-1.5 rounded bg-[#15803d] px-1 py-0.5 text-[9px] font-bold text-white">
                            CROSS
                          </span>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2 text-left">
                        <span
                          className={`inline-block whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                            row.phase === 'accumulation'
                              ? 'bg-slate-100 text-slate-600'
                              : 'bg-emerald-50 text-[#15803d]'
                          }`}
                        >
                          {row.phase === 'accumulation'
                            ? 'DRIP'
                            : `Ret. ${row.retirementYear}`}
                        </span>
                      </td>
                      <td className="px-3 py-2 font-medium text-slate-600">
                        {row.phase === 'retirement' ? formatCurrency(target) : '—'}
                      </td>
                      <td className="px-3 py-2 font-semibold text-[#15803d]">
                        {formatCurrency(d.schd.afterTaxDividend)}
                      </td>
                      <td className="px-3 py-2 font-bold text-slate-900">
                        {formatCurrency(d.schd.endingBalance, true)}
                      </td>
                      <td className="px-3 py-2 text-slate-600">
                        {row.phase === 'retirement'
                          ? formatCurrency(d.voo.sharesSoldGross)
                          : '—'}
                      </td>
                      <td className="px-3 py-2 font-bold text-slate-900">
                        {formatCurrency(d.voo.endingBalance, true)}
                      </td>
                      <td className="px-3 py-2 font-semibold text-amber-700">
                        {formatCurrency(d.jepi.afterTaxDividend)}
                      </td>
                      <td className="px-3 py-2 font-medium text-rose-600">
                        {d.jepi.cumulativeTaxPaid > 0
                          ? `-${formatCurrency(d.jepi.cumulativeTaxPaid, true)}`
                          : '$0'}
                      </td>
                      <td
                        className={`px-3 py-2 font-bold ${
                          d.jepi.isDepleted ? 'text-rose-600' : 'text-slate-900'
                        }`}
                      >
                        {d.jepi.isDepleted ? '$0' : formatCurrency(d.jepi.endingBalance, true)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
