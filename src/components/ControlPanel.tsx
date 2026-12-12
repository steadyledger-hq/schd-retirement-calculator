import { useState } from 'react';
import { ChevronDown, ChevronUp, RotateCcw, SlidersHorizontal } from 'lucide-react';
import { DEFAULT_INPUT, SCENARIO_PRESETS, ScenarioPreset } from '../engine/presets';
import { AssetKey, SimulationInput } from '../engine/types';
import { formatCurrency } from '../utils/format';

interface ControlPanelProps {
  input: SimulationInput;
  onChange: (next: SimulationInput) => void;
}

export function ControlPanel({ input, onChange }: ControlPanelProps) {
  const [showAdvanced, setShowAdvanced] = useState(false);

  const isPresetActive = (preset: ScenarioPreset) =>
    input.initialInvestment === preset.patch.initialInvestment &&
    input.monthlyContribution === preset.patch.monthlyContribution &&
    input.yearsUntilRetirement === preset.patch.yearsUntilRetirement &&
    input.yearsInRetirement === preset.patch.yearsInRetirement &&
    input.targetMonthlyIncome === preset.patch.targetMonthlyIncome;

  const applyPreset = (preset: ScenarioPreset) => {
    onChange({
      ...input,
      ...preset.patch,
    });
  };

  const updateField = <K extends keyof SimulationInput>(key: K, value: SimulationInput[K]) => {
    onChange({ ...input, [key]: value });
  };

  const updateAssetField = (
    assetKey: AssetKey,
    field: 'initialYield' | 'dividendGrowthRate' | 'priceGrowthRate',
    value: number,
  ) => {
    onChange({
      ...input,
      assets: {
        ...input.assets,
        [assetKey]: {
          ...input.assets[assetKey],
          [field]: value,
        },
      },
    });
  };

  const updateTaxField = (
    field: 'qualifiedDividendRate' | 'ltcgRate' | 'ordinaryIncomeRate',
    value: number,
  ) => {
    onChange({
      ...input,
      taxes: {
        ...input.taxes,
        [field]: value,
      },
    });
  };

  const handleReset = () => {
    onChange({
      ...DEFAULT_INPUT,
      taxes: { ...DEFAULT_INPUT.taxes },
      assets: {
        schd: { ...DEFAULT_INPUT.assets.schd },
        voo: { ...DEFAULT_INPUT.assets.voo },
        jepi: { ...DEFAULT_INPUT.assets.jepi },
      },
    });
  };

  return (
    <aside className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
      {/* Quick Presets */}
      <div>
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Quick Scenarios
          </h2>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1 text-xs font-medium text-slate-400 transition hover:text-slate-700"
            title="Reset all parameters to defaults"
          >
            <RotateCcw className="h-3 w-3" />
            Reset
          </button>
        </div>

        <div className="mt-2.5 flex flex-col gap-2">
          {SCENARIO_PRESETS.map((preset) => {
            const active = isPresetActive(preset);
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyPreset(preset)}
                className={`w-full rounded-xl border px-3.5 py-2.5 text-left text-xs font-semibold transition ${
                  active
                    ? 'border-slate-900 bg-slate-900 text-white shadow-xs'
                    : 'border-slate-200 bg-slate-50/60 text-slate-700 hover:border-slate-300 hover:bg-slate-100/80'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Key Toggles: Tax Mode & Inflation */}
      <div className="mt-6 space-y-4 border-t border-slate-100 pt-5">
        <div>
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Account Tax Mode
            </span>
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                input.taxMode === 'roth'
                  ? 'bg-emerald-50 text-[#15803d]'
                  : 'bg-amber-50 text-amber-800'
              }`}
            >
              {input.taxMode === 'roth' ? '0% Tax Drag' : 'IRS Tax Drag On'}
            </span>
          </div>
          <div className="mt-2 grid grid-cols-2 rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              data-testid="toggle-tax-roth"
              onClick={() => updateField('taxMode', 'roth')}
              className={`rounded-lg px-2.5 py-2 text-xs font-semibold transition ${
                input.taxMode === 'roth'
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Roth IRA (0%)
            </button>
            <button
              type="button"
              data-testid="toggle-tax-taxable"
              onClick={() => updateField('taxMode', 'taxable')}
              className={`rounded-lg px-2.5 py-2 text-xs font-semibold transition ${
                input.taxMode === 'taxable'
                  ? 'bg-slate-900 text-white shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Taxable Brokerage
            </button>
          </div>
          <p className="mt-1.5 text-[11px] leading-snug text-slate-500">
            {input.taxMode === 'taxable' ? (
              <>
                SCHD/VOO div <strong className="text-slate-700">{input.taxes.qualifiedDividendRate}%</strong> ·
                VOO LTCG <strong className="text-slate-700">{input.taxes.ltcgRate}%</strong> (gain only) ·
                JEPI ord. <strong className="text-amber-700">{input.taxes.ordinaryIncomeRate}%</strong>
              </>
            ) : (
              'Tax-free DRIP compounding and 0% tax on dividends or share sales.'
            )}
          </p>
        </div>

        <div>
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Inflation Adjustment
            </span>
            <span className="text-[11px] font-medium tabular-nums text-slate-400">
              {input.inflationRate.toFixed(1)}% / yr CPI
            </span>
          </div>
          <div className="mt-2 grid grid-cols-2 rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              data-testid="toggle-display-real"
              onClick={() => updateField('displayMode', 'real')}
              className={`rounded-lg px-2.5 py-2 text-xs font-semibold transition ${
                input.displayMode === 'real'
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Real (Today&apos;s $)
            </button>
            <button
              type="button"
              data-testid="toggle-display-nominal"
              onClick={() => updateField('displayMode', 'nominal')}
              className={`rounded-lg px-2.5 py-2 text-xs font-semibold transition ${
                input.displayMode === 'nominal'
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Nominal ($)
            </button>
          </div>
        </div>
      </div>

      {/* Core Parameters */}
      <div className="mt-6 space-y-4 border-t border-slate-100 pt-5">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
          Portfolio &amp; Timeline
        </h3>

        {/* Initial Investment */}
        <div>
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="initialInvestment" className="text-xs font-semibold text-slate-700">
              Initial Investment
            </label>
            <div className="relative w-32">
              <span className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-xs font-medium text-slate-400">
                $
              </span>
              <input
                id="initialInvestment"
                type="number"
                min={0}
                max={20000000}
                step={5000}
                value={input.initialInvestment}
                onChange={(e) => updateField('initialInvestment', Math.max(0, Number(e.target.value) || 0))}
                className="w-full rounded-lg border border-slate-200 bg-white py-1.5 pl-6 pr-2 text-right text-xs font-bold tabular-nums text-slate-900 outline-none focus:border-slate-900"
              />
            </div>
          </div>
          <input
            type="range"
            aria-label="Initial Investment slider"
            min={0}
            max={2000000}
            step={10000}
            value={Math.min(2000000, input.initialInvestment)}
            onChange={(e) => updateField('initialInvestment', Number(e.target.value))}
            className="mt-2 w-full"
          />
        </div>

        {/* Monthly Contribution */}
        <div className={input.yearsUntilRetirement === 0 ? 'opacity-50' : ''}>
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="monthlyContribution" className="text-xs font-semibold text-slate-700">
              Monthly Contribution
            </label>
            <div className="relative w-32">
              <span className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-xs font-medium text-slate-400">
                $
              </span>
              <input
                id="monthlyContribution"
                type="number"
                min={0}
                max={100000}
                step={100}
                disabled={input.yearsUntilRetirement === 0}
                value={input.monthlyContribution}
                onChange={(e) =>
                  updateField('monthlyContribution', Math.max(0, Number(e.target.value) || 0))
                }
                className="w-full rounded-lg border border-slate-200 bg-white py-1.5 pl-6 pr-2 text-right text-xs font-bold tabular-nums text-slate-900 outline-none focus:border-slate-900 disabled:bg-slate-50"
              />
            </div>
          </div>
          <input
            type="range"
            aria-label="Monthly Contribution slider"
            min={0}
            max={5000}
            step={100}
            disabled={input.yearsUntilRetirement === 0}
            value={Math.min(5000, input.monthlyContribution)}
            onChange={(e) => updateField('monthlyContribution', Number(e.target.value))}
            className="mt-2 w-full"
          />
          {input.yearsUntilRetirement === 0 && (
            <p className="mt-1 text-[11px] text-slate-400">
              Immediate retirement (0yr accumulation) — no pre-retirement deposits.
            </p>
          )}
        </div>

        {/* Years Until Retirement */}
        <div>
          <div className="flex items-center justify-between">
            <label htmlFor="yearsUntilRetirement" className="text-xs font-semibold text-slate-700">
              Years Until Retirement
            </label>
            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-bold tabular-nums text-slate-900">
              {input.yearsUntilRetirement} {input.yearsUntilRetirement === 1 ? 'yr' : 'yrs'}
            </span>
          </div>
          <input
            id="yearsUntilRetirement"
            type="range"
            min={0}
            max={35}
            step={1}
            value={input.yearsUntilRetirement}
            onChange={(e) => updateField('yearsUntilRetirement', Number(e.target.value))}
            className="mt-2 w-full"
          />
          <div className="mt-0.5 flex justify-between text-[10px] text-slate-400">
            <span>0 yr (Now)</span>
            <span>35 yrs</span>
          </div>
        </div>

        {/* Years in Retirement */}
        <div>
          <div className="flex items-center justify-between">
            <label htmlFor="yearsInRetirement" className="text-xs font-semibold text-slate-700">
              Years in Retirement
            </label>
            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-bold tabular-nums text-slate-900">
              {input.yearsInRetirement} yrs
            </span>
          </div>
          <input
            id="yearsInRetirement"
            type="range"
            min={10}
            max={40}
            step={1}
            value={input.yearsInRetirement}
            onChange={(e) => updateField('yearsInRetirement', Number(e.target.value))}
            className="mt-2 w-full"
          />
          <div className="mt-0.5 flex justify-between text-[10px] text-slate-400">
            <span>10 yrs</span>
            <span>40 yrs</span>
          </div>
        </div>

        {/* Target Monthly Retirement Income */}
        <div>
          <div className="flex items-center justify-between gap-2">
            <div>
              <label htmlFor="targetMonthlyIncome" className="block text-xs font-semibold text-slate-700">
                Target Monthly Income
              </label>
              <span className="text-[10px] text-slate-400">In today&apos;s purchasing power</span>
            </div>
            <div className="relative w-32">
              <span className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-xs font-medium text-slate-400">
                $
              </span>
              <input
                id="targetMonthlyIncome"
                type="number"
                min={0}
                max={50000}
                step={250}
                value={input.targetMonthlyIncome}
                onChange={(e) =>
                  updateField('targetMonthlyIncome', Math.max(0, Number(e.target.value) || 0))
                }
                className="w-full rounded-lg border border-slate-200 bg-white py-1.5 pl-6 pr-2 text-right text-xs font-bold tabular-nums text-slate-900 outline-none focus:border-slate-900"
              />
            </div>
          </div>
          <input
            type="range"
            aria-label="Target Monthly Income slider"
            min={1000}
            max={15000}
            step={250}
            value={Math.min(15000, input.targetMonthlyIncome)}
            onChange={(e) => updateField('targetMonthlyIncome', Number(e.target.value))}
            className="mt-2 w-full"
          />
          <div className="mt-1 flex items-center justify-between text-[11px] text-slate-500 tabular-nums">
            <span>Annual target (real):</span>
            <span className="font-semibold text-slate-800">
              {formatCurrency(input.targetMonthlyIncome * 12)} / yr
            </span>
          </div>
        </div>
      </div>

      {/* Collapsible Advanced Assumptions */}
      <div className="mt-6 border-t border-slate-100 pt-4">
        <button
          type="button"
          onClick={() => setShowAdvanced((v) => !v)}
          className="flex w-full items-center justify-between rounded-xl px-2 py-1.5 text-left text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          <span className="inline-flex items-center gap-1.5">
            <SlidersHorizontal className="h-3.5 w-3.5 text-slate-400" />
            Advanced Assumptions (Yields &amp; Taxes)
          </span>
          {showAdvanced ? (
            <ChevronUp className="h-4 w-4 text-slate-400" />
          ) : (
            <ChevronDown className="h-4 w-4 text-slate-400" />
          )}
        </button>

        {showAdvanced && (
          <div className="mt-3 space-y-4 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5">
            {/* Asset Growth Matrix */}
            <div>
              <div className="grid grid-cols-4 gap-1.5 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                <div>ETF</div>
                <div className="text-right">Yield %</div>
                <div className="text-right">Div Gr %</div>
                <div className="text-right">Price %</div>
              </div>
              {(['schd', 'voo', 'jepi'] as const).map((key) => {
                const asset = input.assets[key];
                const dotColor =
                  key === 'schd'
                    ? 'bg-[#15803d]'
                    : key === 'voo'
                      ? 'bg-blue-600'
                      : 'bg-amber-500';
                return (
                  <div key={key} className="mt-1.5 grid grid-cols-4 items-center gap-1.5">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                      <span className={`h-2 w-2 rounded-full ${dotColor}`} />
                      {asset.ticker}
                    </div>
                    <input
                      type="number"
                      step={0.1}
                      min={0}
                      max={20}
                      aria-label={`${asset.ticker} Initial Yield`}
                      value={asset.initialYield}
                      onChange={(e) =>
                        updateAssetField(key, 'initialYield', Number(e.target.value) || 0)
                      }
                      className="w-full rounded-md border border-slate-200 bg-white px-1.5 py-1 text-right text-xs font-semibold tabular-nums text-slate-900"
                    />
                    <input
                      type="number"
                      step={0.5}
                      min={-10}
                      max={25}
                      aria-label={`${asset.ticker} Dividend Growth`}
                      value={asset.dividendGrowthRate}
                      onChange={(e) =>
                        updateAssetField(key, 'dividendGrowthRate', Number(e.target.value) || 0)
                      }
                      className="w-full rounded-md border border-slate-200 bg-white px-1.5 py-1 text-right text-xs font-semibold tabular-nums text-slate-900"
                    />
                    <input
                      type="number"
                      step={0.5}
                      min={-10}
                      max={25}
                      aria-label={`${asset.ticker} Price Growth`}
                      value={asset.priceGrowthRate}
                      onChange={(e) =>
                        updateAssetField(key, 'priceGrowthRate', Number(e.target.value) || 0)
                      }
                      className="w-full rounded-md border border-slate-200 bg-white px-1.5 py-1 text-right text-xs font-semibold tabular-nums text-slate-900"
                    />
                  </div>
                );
              })}
            </div>

            {/* Tax & Inflation Rates */}
            <div className="grid grid-cols-2 gap-2.5 border-t border-slate-200/80 pt-3">
              <div>
                <label htmlFor="taxQualifiedDiv" className="block text-[10px] font-semibold text-slate-500">
                  Qual. Div Tax (%)
                </label>
                <input
                  id="taxQualifiedDiv"
                  type="number"
                  step={1}
                  min={0}
                  max={40}
                  value={input.taxes.qualifiedDividendRate}
                  onChange={(e) =>
                    updateTaxField('qualifiedDividendRate', Math.max(0, Number(e.target.value) || 0))
                  }
                  className="mt-1 w-full rounded-md border border-slate-200 bg-white px-2 py-1 text-right text-xs font-semibold tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="taxLtcg" className="block text-[10px] font-semibold text-slate-500">
                  LTCG Tax (%)
                </label>
                <input
                  id="taxLtcg"
                  type="number"
                  step={1}
                  min={0}
                  max={40}
                  value={input.taxes.ltcgRate}
                  onChange={(e) =>
                    updateTaxField('ltcgRate', Math.max(0, Number(e.target.value) || 0))
                  }
                  className="mt-1 w-full rounded-md border border-slate-200 bg-white px-2 py-1 text-right text-xs font-semibold tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="taxJepiOrd" className="block text-[10px] font-semibold text-amber-700">
                  JEPI Ordinary Tax (%)
                </label>
                <input
                  id="taxJepiOrd"
                  type="number"
                  step={1}
                  min={0}
                  max={50}
                  value={input.taxes.ordinaryIncomeRate}
                  onChange={(e) =>
                    updateTaxField('ordinaryIncomeRate', Math.max(0, Number(e.target.value) || 0))
                  }
                  className="mt-1 w-full rounded-md border border-amber-200 bg-white px-2 py-1 text-right text-xs font-semibold tabular-nums text-amber-900"
                />
              </div>
              <div>
                <label htmlFor="inflationCpi" className="block text-[10px] font-semibold text-slate-500">
                  Inflation CPI (%)
                </label>
                <input
                  id="inflationCpi"
                  type="number"
                  step={0.1}
                  min={0}
                  max={10}
                  value={input.inflationRate}
                  onChange={(e) =>
                    updateField('inflationRate', Math.max(0, Number(e.target.value) || 0))
                  }
                  className="mt-1 w-full rounded-md border border-slate-200 bg-white px-2 py-1 text-right text-xs font-semibold tabular-nums"
                />
              </div>
            </div>

            <p className="text-[11px] leading-relaxed text-slate-500">
              <strong className="font-semibold text-slate-700">Mechanics:</strong> Accumulation
              reinvests 100% of after-tax dividends (DRIP, stepping up cost basis). In retirement,
              any shortfall below target spending sells shares grossed-up for proportional LTCG;
              surplus dividends are reinvested.
            </p>
          </div>
        )}
      </div>
    </aside>
  );
}
