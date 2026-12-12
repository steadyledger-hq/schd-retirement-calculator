import { ExternalLink, Lock } from 'lucide-react';

const VOO_TOOL_URL = 'https://voo-benchmark-checker.onrender.com';

export function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/90 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-3 sm:gap-3 sm:px-6 sm:py-3.5 lg:px-8">
        <div className="flex min-w-0 flex-1 items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-sm font-extrabold tracking-tight text-white shadow-xs">
            SL
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="truncate text-xs font-bold tracking-tight text-slate-900 sm:text-base">
                SCHD Retirement Cash Flow Comparator
              </span>
              <span className="hidden shrink-0 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-[#15803d] md:inline-flex">
                Tax-Aware · 0ms Client Math
              </span>
            </div>
            <p className="truncate text-[11px] text-slate-500">
              by SteadyLedger · US Equity Reality Check
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2 text-xs sm:gap-2.5">
          <span className="hidden items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5 font-medium text-slate-600 lg:inline-flex">
            <Lock className="h-3.5 w-3.5 text-[#15803d]" />
            100% browser-side · Zero login
          </span>
          <a
            href={VOO_TOOL_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 sm:gap-1.5 sm:px-3"
          >
            <span>More Tools</span>
            <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
          </a>
        </div>
      </div>
    </header>
  );
}
