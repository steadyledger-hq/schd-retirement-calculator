export function Footer() {
  const yearNow = new Date().getFullYear();

  return (
    <section id="steadyledger-tools" className="mt-14 border-t border-slate-200 pt-10">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#15803d]">
            SteadyLedger Ecosystem
          </span>
          <h3 className="mt-1 text-lg font-bold tracking-tight text-slate-900">
            Built for Disciplined US Investors
          </h3>
        </div>
        <p className="text-xs text-slate-500">
          Zero brokerage passwords · Pure reality checks · No bloated subscriptions
        </p>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
        {/* Featured Cross-Link 1: VOO Benchmark Checker */}
        <a
          href="https://voo-benchmark-checker.onrender.com"
          target="_blank"
          rel="noopener noreferrer"
          className="group flex flex-col justify-between rounded-2xl border border-emerald-200/90 bg-gradient-to-br from-white to-emerald-50/40 p-5 shadow-2xs transition hover:border-[#15803d] hover:shadow-sm"
        >
          <div>
            <div className="flex items-center justify-between">
              <span className="rounded-full bg-[#15803d] px-2.5 py-0.5 text-[11px] font-semibold text-white">
                Popular Free Tool
              </span>
              <span className="text-xs font-semibold text-slate-400 transition group-hover:text-[#15803d]">
                Open Tool →
              </span>
            </div>
            <h4 className="mt-3 text-base font-bold text-slate-900 group-hover:text-[#15803d]">
              VOO Benchmark Checker
            </h4>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              Did your US stock picks or income ETFs actually beat VOO? Run a buy-date-matched DRIP
              backtest with true XIRR Alpha.
            </p>
          </div>
          <div className="mt-4 text-xs font-semibold text-[#15803d]">
            Benchmark your portfolio vs. VOO →
          </div>
        </a>

        {/* Cross-Link 2: ETF X-Ray */}
        <a
          href="https://etf-xray-lemon.vercel.app"
          target="_blank"
          rel="noopener noreferrer"
          className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs transition hover:border-emerald-300 hover:shadow-sm"
        >
          <div>
            <div className="flex items-center justify-between">
              <span className="rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700">
                Free Web Tool
              </span>
              <span className="text-xs font-semibold text-slate-400 transition group-hover:text-[#15803d]">
                Open Tool →
              </span>
            </div>
            <h4 className="mt-3 text-base font-bold text-slate-900 group-hover:text-[#15803d]">
              SteadyLedger ETF X-Ray
            </h4>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              Holding VOO, QQQ, and SCHD together? Uncover hidden stock overlap, true Mag-7 weight,
              and look-through sector exposure in seconds.
            </p>
          </div>
          <div className="mt-4 text-xs font-semibold text-[#15803d]">
            Scan ETF overlap for free →
          </div>
        </a>

        {/* Cross-Link 3: Complete US Investor Bundle */}
        <a
          href="https://steadyledgerhq.gumroad.com/l/us-investor-bundle"
          target="_blank"
          rel="noopener noreferrer"
          className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs transition hover:border-emerald-300 hover:shadow-sm"
        >
          <div>
            <div className="flex items-center justify-between">
              <span className="rounded-full bg-slate-900 px-2.5 py-0.5 text-[11px] font-semibold text-white">
                $39 One-Time · Own Forever
              </span>
              <span className="text-xs font-semibold text-slate-400 transition group-hover:text-[#15803d]">
                View Bundle →
              </span>
            </div>
            <h4 className="mt-3 text-base font-bold text-slate-900 group-hover:text-[#15803d]">
              The Complete US Investor Bundle
            </h4>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              Track dividends, 12-month cashflow calendar, DCA cost basis, and Options Wheel income
              privately in native Google Sheets.
            </p>
          </div>
          <div className="mt-4 text-xs font-semibold text-[#15803d]">
            Explore the Complete Bundle →
          </div>
        </a>
      </div>

      {/* SteadyLedger Brand Statement & Disclaimer */}
      <footer className="mt-8 rounded-2xl border border-slate-200/80 bg-white p-5 text-xs text-slate-500">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="max-w-xl">
            <div className="flex items-center gap-2">
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-slate-900 text-[10px] font-extrabold text-white">
                SL
              </span>
              <span className="font-bold text-slate-800">SteadyLedger</span>
              <span className="text-slate-400">·</span>
              <span className="text-slate-500">Practical US Equity &amp; Retirement Tools</span>
            </div>
            <p className="mt-2 leading-relaxed text-slate-500">
              SteadyLedger builds transparent, zero-login financial calculators and Google Sheets
              trackers for long-term US index and dividend investors. All projections run locally in
              your browser — your numbers never leave your device.
            </p>
          </div>
          <div className="text-[11px] text-slate-400 sm:text-right">
            <p>© {yearNow} SteadyLedger · SCHD Retirement Cash Flow Comparator</p>
            <p className="mt-1">
              Follow{' '}
              <a
                href="https://x.com/steadyledger_hq"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-slate-600 hover:text-[#15803d]"
              >
                @steadyledger_hq
              </a>
            </p>
          </div>
        </div>

        <p className="mt-4 border-t border-slate-100 pt-3 text-[11px] leading-relaxed text-slate-400">
          <strong className="font-semibold text-slate-500">Disclaimer:</strong> This calculator is
          for educational and illustrative comparison only and does not constitute personalized
          investment, financial, or tax advice. Future ETF yields, dividend growth rates, total
          returns, inflation, and IRS tax brackets are inherently uncertain and will vary from
          constant-rate assumptions. Sequence-of-returns risk, state taxes, NIIT (3.8%), and fund
          expense ratios are simplified in this deterministic model. Consult a qualified fiduciary
          advisor or CPA before making retirement distribution decisions.
        </p>
      </footer>
    </section>
  );
}
