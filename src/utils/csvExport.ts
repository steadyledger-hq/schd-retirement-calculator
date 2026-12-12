import { SimulationResult } from '../engine/types';

export function buildLedgerCsv(result: SimulationResult): string {
  const mode = result.input.displayMode;
  const headers = [
    'Year',
    'Phase',
    'Retirement Year',
    `Target Annual Income (${mode === 'real' ? 'Real' : 'Nominal'})`,
    'SCHD After-Tax Dividend',
    'SCHD Shares Sold (Gross)',
    'SCHD Annual Tax',
    'SCHD Cumulative Tax',
    'SCHD Ending Balance',
    'VOO After-Tax Dividend',
    'VOO Shares Sold (Gross)',
    'VOO Annual Tax',
    'VOO Cumulative Tax',
    'VOO Ending Balance',
    'JEPI After-Tax Dividend',
    'JEPI Shares Sold (Gross)',
    'JEPI Annual Tax',
    'JEPI Cumulative Tax',
    'JEPI Ending Balance',
  ];

  const lines = [headers.join(',')];

  for (const row of result.rows) {
    const d = mode === 'real' ? row.real : row.nominal;
    const target = mode === 'real' ? row.targetAnnualIncomeReal : row.targetAnnualIncomeNominal;
    const values = [
      row.year,
      row.phase === 'accumulation' ? 'Accumulation' : 'Retirement',
      row.retirementYear ?? '',
      target.toFixed(2),
      d.schd.afterTaxDividend.toFixed(2),
      d.schd.sharesSoldGross.toFixed(2),
      d.schd.totalTaxPaid.toFixed(2),
      d.schd.cumulativeTaxPaid.toFixed(2),
      d.schd.endingBalance.toFixed(2),
      d.voo.afterTaxDividend.toFixed(2),
      d.voo.sharesSoldGross.toFixed(2),
      d.voo.totalTaxPaid.toFixed(2),
      d.voo.cumulativeTaxPaid.toFixed(2),
      d.voo.endingBalance.toFixed(2),
      d.jepi.afterTaxDividend.toFixed(2),
      d.jepi.sharesSoldGross.toFixed(2),
      d.jepi.totalTaxPaid.toFixed(2),
      d.jepi.cumulativeTaxPaid.toFixed(2),
      d.jepi.endingBalance.toFixed(2),
    ];
    lines.push(values.join(','));
  }

  return lines.join('\n');
}

export function downloadLedgerCsv(result: SimulationResult): void {
  const csv = buildLedgerCsv(result);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const taxTag = result.input.taxMode === 'taxable' ? 'taxable' : 'roth';
  const modeTag = result.input.displayMode;
  a.href = url;
  a.download = `steadyledger-schd-vs-voo-vs-jepi-${taxTag}-${modeTag}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
