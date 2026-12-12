import { SimulationInput } from './types';

export const DEFAULT_INPUT: SimulationInput = {
  initialInvestment: 100_000,
  monthlyContribution: 1_000,
  yearsUntilRetirement: 15,
  yearsInRetirement: 25,
  targetMonthlyIncome: 4_000,
  taxMode: 'taxable',
  displayMode: 'real',
  inflationRate: 2.5,
  taxes: {
    qualifiedDividendRate: 15,
    ltcgRate: 15,
    ordinaryIncomeRate: 24,
  },
  assets: {
    schd: {
      key: 'schd',
      ticker: 'SCHD',
      name: 'Schwab US Dividend Equity ETF',
      initialYield: 3.5,
      dividendGrowthRate: 9.0,
      priceGrowthRate: 6.5,
      distributionTaxType: 'qualified',
    },
    voo: {
      key: 'voo',
      ticker: 'VOO',
      name: 'Vanguard S&P 500 ETF',
      initialYield: 1.3,
      dividendGrowthRate: 6.0,
      priceGrowthRate: 9.5,
      distributionTaxType: 'qualified',
    },
    jepi: {
      key: 'jepi',
      ticker: 'JEPI',
      name: 'JPMorgan Equity Premium Income ETF',
      initialYield: 7.5,
      dividendGrowthRate: 1.0,
      priceGrowthRate: 2.5,
      distributionTaxType: 'ordinary',
    },
  },
};

export interface ScenarioPreset {
  id: string;
  label: string;
  shortLabel: string;
  description: string;
  patch: Pick<
    SimulationInput,
    | 'initialInvestment'
    | 'monthlyContribution'
    | 'yearsUntilRetirement'
    | 'yearsInRetirement'
    | 'targetMonthlyIncome'
  >;
}

export const SCENARIO_PRESETS: ScenarioPreset[] = [
  {
    id: 'classic',
    label: 'Classic $100k + $1k/mo (15yr)',
    shortLabel: 'Classic $100k + $1k/mo (15yr)',
    description: '15-year DRIP accumulation followed by 25 years of $4,000/mo real retirement spending.',
    patch: {
      initialInvestment: 100_000,
      monthlyContribution: 1_000,
      yearsUntilRetirement: 15,
      yearsInRetirement: 25,
      targetMonthlyIncome: 4_000,
    },
  },
  {
    id: 'early-retiree',
    label: 'Early Retiree $500k (10yr)',
    shortLabel: 'Early Retiree $500k (10yr)',
    description: 'Mid-career $500k nest egg + $1,500/mo for 10 years, retiring on $5,000/mo.',
    patch: {
      initialInvestment: 500_000,
      monthlyContribution: 1_500,
      yearsUntilRetirement: 10,
      yearsInRetirement: 30,
      targetMonthlyIncome: 5_000,
    },
  },
  {
    id: 'immediate',
    label: 'Immediate Retirement $1M (0yr)',
    shortLabel: 'Immediate Retirement $1M (0yr)',
    description: 'Retiring today with $1,000,000 and drawing $4,000/mo (4.8% initial real draw).',
    patch: {
      initialInvestment: 1_000_000,
      monthlyContribution: 0,
      yearsUntilRetirement: 0,
      yearsInRetirement: 25,
      targetMonthlyIncome: 4_000,
    },
  },
];
