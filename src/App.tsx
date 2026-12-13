import { useMemo, useState } from 'react';
import { ChartsSection } from './components/ChartsSection';
import { ControlPanel } from './components/ControlPanel';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { KpiCards } from './components/KpiCards';
import { TaxDragComparisonCard } from './components/TaxDragComparisonCard';
import { TrackerPromoCard } from './components/TrackerPromoCard';
import { YearByYearLedger } from './components/YearByYearLedger';
import { DEFAULT_INPUT } from './engine/presets';
import { runSimulation } from './engine/simulator';
import { SimulationInput } from './engine/types';

export function App() {
  const [input, setInput] = useState<SimulationInput>(DEFAULT_INPUT);

  const result = useMemo(() => runSimulation(input), [input]);

  // Run opposite tax mode in parallel (<0.2ms) for instant Roth vs Taxable drag delta
  const counterpartResult = useMemo(
    () =>
      runSimulation({
        ...input,
        taxMode: input.taxMode === 'taxable' ? 'roth' : 'taxable',
      }),
    [input],
  );

  const rothResult = input.taxMode === 'roth' ? result : counterpartResult;
  const taxableResult = input.taxMode === 'taxable' ? result : counterpartResult;

  return (
    <div className="min-h-screen bg-[#f6f7f9] text-slate-900">
      <Header />

      <main className="mx-auto max-w-7xl px-4 py-7 sm:px-6 lg:px-8">
        {/* Hero */}
        <section className="mx-auto max-w-3xl text-center">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1 text-xs font-medium text-slate-600 shadow-2xs">
            <span className="h-1.5 w-1.5 rounded-full bg-[#15803d]" />
            SCHD Dividend Snowball vs. VOO 4% Share-Selling vs. JEPI High Yield
          </div>
          <h1 className="mt-3.5 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Can <span className="text-[#15803d]">SCHD</span> Fund Retirement Without Selling Shares?
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-600 sm:text-base">
            Compare living off growing <strong className="font-semibold text-slate-800">SCHD</strong>{' '}
            dividends, selling <strong className="font-semibold text-slate-800">VOO</strong> shares
            (proportional cost-basis LTCG), and collecting{' '}
            <strong className="font-semibold text-slate-800">JEPI</strong> income — with real{' '}
            <strong className="font-semibold text-slate-800">Taxable vs. Roth IRA</strong> tax drag.
          </p>
        </section>

        {/* Main Two-Column Workspace */}
        <div className="mt-7 grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          {/* Left Sticky Control Panel */}
          <div className="lg:sticky lg:top-20 lg:col-span-4">
            <ControlPanel input={input} onChange={setInput} />
          </div>

          {/* Right Results & Charts Column */}
          <div className="space-y-6 lg:col-span-8">
            <KpiCards
              result={result}
              counterpartResult={counterpartResult}
              onSwitchTaxMode={(mode) => setInput((prev) => ({ ...prev, taxMode: mode }))}
            />

            <ChartsSection result={result} />

            <TaxDragComparisonCard
              rothResult={rothResult}
              taxableResult={taxableResult}
              activeTaxMode={input.taxMode}
              displayMode={input.displayMode}
            />

            <YearByYearLedger result={result} />

            <TrackerPromoCard />
          </div>
        </div>

        <Footer />
      </main>
    </div>
  );
}

export default App;
