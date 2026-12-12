export type TaxMode = 'roth' | 'taxable';
export type DisplayMode = 'real' | 'nominal';
export type AssetKey = 'schd' | 'voo' | 'jepi';
export type DistributionTaxType = 'qualified' | 'ordinary';

export interface AssetAssumptions {
  key: AssetKey;
  ticker: 'SCHD' | 'VOO' | 'JEPI';
  name: string;
  initialYield: number; // % e.g. 3.5
  dividendGrowthRate: number; // % e.g. 9.0
  priceGrowthRate: number; // % e.g. 6.5
  distributionTaxType: DistributionTaxType;
}

export interface TaxAssumptions {
  qualifiedDividendRate: number; // % default 15
  ltcgRate: number; // % default 15
  ordinaryIncomeRate: number; // % default 24
}

export interface SimulationInput {
  initialInvestment: number;
  monthlyContribution: number;
  yearsUntilRetirement: number; // 0 - 35
  yearsInRetirement: number; // 10 - 40
  targetMonthlyIncome: number; // Today's purchasing power ($)
  taxMode: TaxMode;
  displayMode: DisplayMode;
  inflationRate: number; // % default 2.5
  taxes: TaxAssumptions;
  assets: Record<AssetKey, AssetAssumptions>;
}

export interface AssetYearSnapshot {
  grossDividend: number;
  dividendTax: number;
  afterTaxDividend: number;
  sharesSoldGross: number;
  capitalGainsTax: number;
  netSaleProceeds: number;
  totalTaxPaid: number;
  cumulativeTaxPaid: number;
  afterTaxCashFlowDelivered: number; // In retirement: cash delivered up to target (or full netDiv if surplus)
  surplusReinvested: number;
  shortfallUnmet: number;
  endingBalance: number;
  endingShares: number;
  endingCostBasis: number;
  dividendCoveragePct: number; // afterTaxDividend / targetIncome * 100
  isDepleted: boolean;
}

export interface YearRow {
  year: number; // 1 .. totalYears
  phase: 'accumulation' | 'retirement';
  retirementYear: number | null; // 1 .. yearsInRetirement when in retirement
  inflationFactorCashflow: number;
  inflationFactorBalance: number;
  targetAnnualIncomeNominal: number;
  targetAnnualIncomeReal: number;
  nominal: Record<AssetKey, AssetYearSnapshot>;
  real: Record<AssetKey, AssetYearSnapshot>;
}

export interface AssetSummary {
  key: AssetKey;
  ticker: 'SCHD' | 'VOO' | 'JEPI';
  year1RetirementAfterTaxDividendNominal: number;
  year1RetirementAfterTaxDividendReal: number;
  year1RetirementCoveragePct: number;
  year1RetirementGapNominal: number;
  year1RetirementGapReal: number;
  crossoverYear: number | null; // Overall timeline year (1..totalYears) during retirement when netDiv >= target
  crossoverRetirementYear: number | null; // Retirement Year (1..yearsInRetirement)
  finalBalanceNominal: number;
  finalBalanceReal: number;
  depletedYear: number | null; // Overall timeline year when balance hit 0
  depletedRetirementYear: number | null;
  cumulativeTaxDragNominal: number;
  cumulativeTaxDragReal: number;
  totalSharesSoldGrossNominal: number;
  totalSharesSoldGrossReal: number;
  totalAfterTaxDividendsNominal: number;
  totalAfterTaxDividendsReal: number;
}

export interface SimulationResult {
  input: SimulationInput;
  totalYears: number;
  totalContributed: number;
  rows: YearRow[];
  summaries: Record<AssetKey, AssetSummary>;
}
