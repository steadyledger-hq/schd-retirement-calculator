import { ArrowRight, FileSpreadsheet } from 'lucide-react';

const TRACKER_CHECKOUT_URL =
  import.meta.env.VITE_TRACKER_CHECKOUT_URL ||
  'https://steadyledgerhq.gumroad.com/l/us-investor-bundle';

export function TrackerPromoCard() {
  return (
    <section
      aria-label="SteadyLedger ETF X-Ray Google Sheets Tracker"
      className="rounded-2xl border border-emerald-200/90 bg-[#f6f7f9] p-4 shadow-2xs sm:p-5"
    >
      <div className="flex flex-col gap-4 rounded-xl border border-slate-200/90 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3.5">
          <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-200/80 bg-emerald-50 text-[#15803d]">
            <FileSpreadsheet className="h-5 w-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#15803d]">
                SteadyLedger Google Sheets Tracker
              </span>
              <span className="text-[11px] font-medium text-slate-400">
                One-time purchase · Zero brokerage login
              </span>
            </div>
            <h3 className="mt-1.5 text-base font-bold tracking-tight text-slate-900">
              Want to track your real SCHD / VOO holdings &amp; dividend calendar?
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-600 sm:text-sm">
              Get the SteadyLedger ETF X-Ray Google Sheets Tracker — instant portfolio overlap,
              12-month dividend calendar &amp; true benchmark tracking in one private sheet.
            </p>
          </div>
        </div>

        <a
          href={TRACKER_CHECKOUT_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-[#15803d] px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-emerald-800 sm:text-sm"
        >
          <span>Get ETF X-Ray Tracker</span>
          <ArrowRight className="h-4 w-4" />
        </a>
      </div>
    </section>
  );
}
