import { describe, expect, it } from 'vitest';
import { DEFAULT_INPUT } from './presets';
import { runSimulation } from './simulator';
import { SimulationInput } from './types';

function makeInput(overrides: Partial<SimulationInput> = {}): SimulationInput {
  return {
    ...DEFAULT_INPUT,
    taxes: { ...DEFAULT_INPUT.taxes, ...(overrides.taxes ?? {}) },
    assets: {
      schd: { ...DEFAULT_INPUT.assets.schd, ...(overrides.assets?.schd ?? {}) },
      voo: { ...DEFAULT_INPUT.assets.voo, ...(overrides.assets?.voo ?? {}) },
      jepi: { ...DEFAULT_INPUT.assets.jepi, ...(overrides.assets?.jepi ?? {}) },
    },
    ...overrides,
  };
}

describe('SCHD Retirement Cash Flow Comparator Engine', () => {
  it('compounds DRIP shares and growing dividends accurately during accumulation in Roth IRA', () => {
    const input = makeInput({
      initialInvestment: 100_000,
      monthlyContribution: 0,
      yearsUntilRetirement: 10,
      yearsInRetirement: 10,
      targetMonthlyIncome: 2_000,
      taxMode: 'roth',
      inflationRate: 0,
    });

    const result = runSimulation(input);

    // Zero taxes in Roth IRA across all assets
    expect(result.summaries.schd.cumulativeTaxDragNominal).toBe(0);
    expect(result.summaries.voo.cumulativeTaxDragNominal).toBe(0);
    expect(result.summaries.jepi.cumulativeTaxDragNominal).toBe(0);

    // Year 1 SCHD starts with 1000 shares at $100, 3.5% yield -> > $3,500 due to monthly DRIP compounding
    const y1Schd = result.rows[0].nominal.schd;
    expect(y1Schd.grossDividend).toBeGreaterThan(3_500);
    expect(y1Schd.grossDividend).toBeLessThan(3_650);
    expect(y1Schd.endingShares).toBeGreaterThan(1_000);

    // Dividends should grow faster than 9%/yr nominal because DRIP adds shares every month
    const y10Schd = result.rows[9].nominal.schd;
    const pureDpsGrowth = 3_500 * Math.pow(1.09, 9);
    expect(y10Schd.afterTaxDividend).toBeGreaterThan(pureDpsGrowth);

    // All 10 accumulation years have zero share sales
    for (let i = 0; i < 10; i++) {
      expect(result.rows[i].phase).toBe('accumulation');
      expect(result.rows[i].nominal.schd.sharesSoldGross).toBe(0);
      expect(result.rows[i].nominal.voo.sharesSoldGross).toBe(0);
    }
  });

  it('handles 0-year accumulation (Immediate Retirement) cleanly without NaN or offset bugs', () => {
    const input = makeInput({
      initialInvestment: 1_000_000,
      monthlyContribution: 1_000, // Should be ignored when yearsUntilRetirement === 0
      yearsUntilRetirement: 0,
      yearsInRetirement: 25,
      targetMonthlyIncome: 4_000, // $48,000/yr
      taxMode: 'roth',
      inflationRate: 2.5,
    });

    const result = runSimulation(input);

    expect(result.totalYears).toBe(25);
    expect(result.totalContributed).toBe(1_000_000);
    expect(result.rows[0].phase).toBe('retirement');
    expect(result.rows[0].retirementYear).toBe(1);
    expect(result.rows[0].targetAnnualIncomeNominal).toBeCloseTo(48_000, 4);
    expect(result.rows[0].targetAnnualIncomeReal).toBeCloseTo(48_000, 4);

    // Year 1 JEPI starts at 7.5% on $1M = $75k > $48k target -> immediate crossover at Year 1!
    expect(result.summaries.jepi.crossoverYear).toBe(1);
    expect(result.summaries.jepi.crossoverRetirementYear).toBe(1);
    expect(result.rows[0].nominal.jepi.sharesSoldGross).toBe(0);

    // Year 1 SCHD starts at ~3.5% on $1M (~$35k < $48k) -> sells shares initially, then snowballs past target
    expect(result.rows[0].nominal.schd.afterTaxDividend).toBeLessThan(36_000);
    expect(result.rows[0].nominal.schd.afterTaxDividend).toBeGreaterThan(33_500);
    expect(result.rows[0].nominal.schd.sharesSoldGross).toBeGreaterThan(12_000);
    expect(result.summaries.schd.crossoverYear).not.toBeNull();
    expect(result.summaries.schd.crossoverYear!).toBeGreaterThan(1);
  });

  it('applies Taxable mode rules accurately: JEPI ordinary 24% vs SCHD qualified 15% vs VOO proportional LTCG 15%', () => {
    const input = makeInput({
      initialInvestment: 1_000_000,
      monthlyContribution: 0,
      yearsUntilRetirement: 0,
      yearsInRetirement: 20,
      targetMonthlyIncome: 4_000, // $48,000/yr
      taxMode: 'taxable',
      inflationRate: 0,
      taxes: {
        qualifiedDividendRate: 15,
        ltcgRate: 15,
        ordinaryIncomeRate: 24,
      },
    });

    const result = runSimulation(input);
    const y1 = result.rows[0].nominal;

    // JEPI dividends taxed at 24% ordinary income
    expect(y1.jepi.dividendTax / y1.jepi.grossDividend).toBeCloseTo(0.24, 6);

    // SCHD & VOO dividends taxed at 15% qualified rate
    expect(y1.schd.dividendTax / y1.schd.grossDividend).toBeCloseTo(0.15, 6);
    expect(y1.voo.dividendTax / y1.voo.grossDividend).toBeCloseTo(0.15, 6);

    // VOO proportional cost basis LTCG check:
    // In Year 1, shares were just purchased at $100, so gain ratio is tiny (only intra-year appreciation).
    // Therefore capital gains tax must be FAR LESS than 15% of gross share sale proceeds!
    expect(y1.voo.sharesSoldGross).toBeGreaterThan(30_000);
    expect(y1.voo.capitalGainsTax).toBeGreaterThan(0);
    expect(y1.voo.capitalGainsTax).toBeLessThan(y1.voo.sharesSoldGross * 0.02);

    // Even in Year 10 (after strong VOO appreciation), effective tax on gross proceeds is strictly < 15%
    // because part of every share sold is return of cost basis!
    const y10Voo = result.rows[9].nominal.voo;
    expect(y10Voo.sharesSoldGross).toBeGreaterThan(0);
    expect(y10Voo.capitalGainsTax).toBeLessThan(y10Voo.sharesSoldGross * 0.15);
    expect(y10Voo.capitalGainsTax).toBeGreaterThan(y10Voo.sharesSoldGross * 0.05);

    // Verify Taxable mode creates strictly lower ending balance than Roth IRA
    const rothResult = runSimulation({ ...input, taxMode: 'roth' });
    expect(result.summaries.jepi.finalBalanceNominal).toBeLessThan(
      rothResult.summaries.jepi.finalBalanceNominal,
    );
    expect(result.summaries.schd.finalBalanceNominal).toBeLessThan(
      rothResult.summaries.schd.finalBalanceNominal,
    );
    expect(result.summaries.voo.finalBalanceNominal).toBeLessThan(
      rothResult.summaries.voo.finalBalanceNominal,
    );

    // JEPI ordinary income tax drag in Year 1 is much heavier than SCHD & VOO
    expect(y1.jepi.totalTaxPaid).toBeGreaterThan(y1.schd.totalTaxPaid);
    expect(y1.jepi.totalTaxPaid).toBeGreaterThan(y1.voo.totalTaxPaid);
  });

  it('clamps portfolio balance at zero on depletion and never produces negative balances or NaN', () => {
    const input = makeInput({
      initialInvestment: 100_000,
      monthlyContribution: 0,
      yearsUntilRetirement: 0,
      yearsInRetirement: 25,
      targetMonthlyIncome: 3_000, // $36k/yr draw on $100k -> guaranteed depletion in ~3-4 years
      taxMode: 'taxable',
      inflationRate: 2.5,
    });

    const result = runSimulation(input);

    for (const key of ['schd', 'voo', 'jepi'] as const) {
      expect(result.summaries[key].depletedYear).not.toBeNull();
      expect(result.summaries[key].depletedYear!).toBeGreaterThanOrEqual(2);
      expect(result.summaries[key].depletedYear!).toBeLessThanOrEqual(6);
      expect(result.summaries[key].finalBalanceNominal).toBe(0);
      expect(result.summaries[key].finalBalanceReal).toBe(0);

      for (const row of result.rows) {
        const snap = row.nominal[key];
        const realSnap = row.real[key];
        expect(Number.isFinite(snap.endingBalance)).toBe(true);
        expect(Number.isFinite(realSnap.endingBalance)).toBe(true);
        expect(snap.endingBalance).toBeGreaterThanOrEqual(0);
        expect(realSnap.endingBalance).toBeGreaterThanOrEqual(0);
        expect(snap.endingShares).toBeGreaterThanOrEqual(0);
        expect(snap.endingCostBasis).toBeGreaterThanOrEqual(0);
      }

      // After depletion year, balance remains 0 and unmet shortfall is recorded
      const afterDepletionRow = result.rows[result.summaries[key].depletedYear!];
      if (afterDepletionRow) {
        expect(afterDepletionRow.nominal[key].endingBalance).toBe(0);
        expect(afterDepletionRow.nominal[key].shortfallUnmet).toBeGreaterThan(0);
      }
    }
  });

  it('maintains consistent real vs nominal deflation for target income and balances', () => {
    const result = runSimulation(DEFAULT_INPUT);

    for (const row of result.rows) {
      expect(row.targetAnnualIncomeReal).toBeCloseTo(DEFAULT_INPUT.targetMonthlyIncome * 12, 6);
      expect(row.nominal.schd.endingBalance / row.inflationFactorBalance).toBeCloseTo(
        row.real.schd.endingBalance,
        4,
      );
      expect(row.nominal.voo.afterTaxDividend / row.inflationFactorCashflow).toBeCloseTo(
        row.real.voo.afterTaxDividend,
        4,
      );
    }
  });

  it('reinvests surplus after-tax dividends in retirement once crossover is exceeded', () => {
    const input = makeInput({
      initialInvestment: 1_500_000,
      monthlyContribution: 0,
      yearsUntilRetirement: 0,
      yearsInRetirement: 15,
      targetMonthlyIncome: 3_000, // $36,000/yr, well below SCHD Year-1 dividend (~$52.5k in Roth)
      taxMode: 'roth',
      inflationRate: 2.5,
    });

    const result = runSimulation(input);
    const y1Schd = result.rows[0].nominal.schd;

    expect(result.summaries.schd.crossoverYear).toBe(1);
    expect(y1Schd.sharesSoldGross).toBe(0);
    expect(y1Schd.surplusReinvested).toBeGreaterThan(15_000);
    expect(y1Schd.endingShares).toBeGreaterThan(15_000); // Started with 15,000 shares at $100
  });

  it('produces realistic Classic $100k + $1k/mo (15yr) Taxable vs Roth comparisons', () => {
    const taxable = runSimulation({ ...DEFAULT_INPUT, taxMode: 'taxable' });
    const roth = runSimulation({ ...DEFAULT_INPUT, taxMode: 'roth' });

    // Classic scenario has 40 total years (15 accum + 25 retire)
    expect(taxable.totalYears).toBe(40);
    expect(taxable.totalContributed).toBe(280_000);

    // Roth outperforms Taxable for SCHD and VOO ending wealth, and lasts longer (or ends higher) for JEPI
    expect(roth.summaries.schd.finalBalanceReal).toBeGreaterThan(
      taxable.summaries.schd.finalBalanceReal,
    );
    expect(roth.summaries.voo.finalBalanceReal).toBeGreaterThan(
      taxable.summaries.voo.finalBalanceReal,
    );
    const rothJepiSurvival = roth.summaries.jepi.depletedYear ?? roth.totalYears + 1;
    const taxJepiSurvival = taxable.summaries.jepi.depletedYear ?? taxable.totalYears + 1;
    expect(
      roth.summaries.jepi.finalBalanceReal > taxable.summaries.jepi.finalBalanceReal ||
        rothJepiSurvival > taxJepiSurvival,
    ).toBe(true);
  });
});
