import {
  AssetAssumptions,
  AssetKey,
  AssetSummary,
  AssetYearSnapshot,
  SimulationInput,
  SimulationResult,
  YearRow,
} from './types';

export const ASSET_KEYS: readonly AssetKey[] = ['schd', 'voo', 'jepi'] as const;

interface MutableAssetState {
  price: number;
  shares: number;
  costBasis: number;
  cumulativeTaxNominal: number;
  cumulativeTaxReal: number;
  totalSharesSoldGrossNominal: number;
  totalSharesSoldGrossReal: number;
  totalAfterTaxDividendsNominal: number;
  totalAfterTaxDividendsReal: number;
  depletedYear: number | null;
  crossoverYear: number | null;
  year1RetDivNominal: number;
  year1RetDivReal: number;
  year1RetCoveragePct: number;
  year1RetGapNominal: number;
  year1RetGapReal: number;
}

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

function getDividendTaxRate(input: SimulationInput, asset: AssetAssumptions): number {
  if (input.taxMode === 'roth') return 0;
  const pct =
    asset.distributionTaxType === 'ordinary'
      ? input.taxes.ordinaryIncomeRate
      : input.taxes.qualifiedDividendRate;
  return clamp(pct, 0, 60) / 100;
}

function getLtcgTaxRate(input: SimulationInput): number {
  if (input.taxMode === 'roth') return 0;
  return clamp(input.taxes.ltcgRate, 0, 60) / 100;
}

export function runSimulation(rawInput: SimulationInput): SimulationResult {
  const yearsUntilRetirement = Math.round(clamp(rawInput.yearsUntilRetirement, 0, 35));
  const yearsInRetirement = Math.round(clamp(rawInput.yearsInRetirement, 10, 40));
  const initialInvestment = Math.max(0, Number.isFinite(rawInput.initialInvestment) ? rawInput.initialInvestment : 0);
  const monthlyContribution = Math.max(
    0,
    Number.isFinite(rawInput.monthlyContribution) ? rawInput.monthlyContribution : 0,
  );
  const targetMonthlyIncome = Math.max(
    0,
    Number.isFinite(rawInput.targetMonthlyIncome) ? rawInput.targetMonthlyIncome : 0,
  );
  const inflationRate = clamp(rawInput.inflationRate, 0, 15) / 100;

  const input: SimulationInput = {
    ...rawInput,
    initialInvestment,
    monthlyContribution,
    yearsUntilRetirement,
    yearsInRetirement,
    targetMonthlyIncome,
  };

  const totalYears = yearsUntilRetirement + yearsInRetirement;
  const totalContributed = initialInvestment + monthlyContribution * 12 * yearsUntilRetirement;
  const ltcgTaxRate = getLtcgTaxRate(input);

  const states: Record<AssetKey, MutableAssetState> = {
    schd: createInitialState(initialInvestment),
    voo: createInitialState(initialInvestment),
    jepi: createInitialState(initialInvestment),
  };

  const rows: YearRow[] = [];

  for (let year = 1; year <= totalYears; year++) {
    const phase: 'accumulation' | 'retirement' =
      year <= yearsUntilRetirement ? 'accumulation' : 'retirement';
    const retirementYear = phase === 'retirement' ? year - yearsUntilRetirement : null;

    const infFactorCashflow = Math.pow(1 + inflationRate, year - 1);
    const infFactorBalance = Math.pow(1 + inflationRate, year);
    const targetAnnualNominal = targetMonthlyIncome * 12 * infFactorCashflow;
    const targetAnnualReal = targetMonthlyIncome * 12;

    const nominalRow = {} as Record<AssetKey, AssetYearSnapshot>;
    const realRow = {} as Record<AssetKey, AssetYearSnapshot>;

    for (const key of ASSET_KEYS) {
      const asset = input.assets[key];
      const state = states[key];
      const divTaxRate = getDividendTaxRate(input, asset);

      const initialYield = clamp(asset.initialYield, 0, 30) / 100;
      const divGrowth = clamp(asset.dividendGrowthRate, -20, 30) / 100;
      const priceGrowth = clamp(asset.priceGrowthRate, -20, 30) / 100;

      // Year 1 DPS starts at exact initialYield on initial $100 share price
      const dpsAnnual = 100 * initialYield * Math.pow(1 + divGrowth, year - 1);
      const monthlyPriceFactor = Math.pow(1 + priceGrowth, 1 / 12);

      let grossDividend = 0;
      let dividendTax = 0;
      let afterTaxDividend = 0;
      let sharesSoldGross = 0;
      let capitalGainsTax = 0;
      let netSaleProceeds = 0;
      let afterTaxCashFlowDelivered = 0;
      let surplusReinvested = 0;
      let shortfallUnmet = 0;

      for (let month = 1; month <= 12; month++) {
        if (phase === 'accumulation') {
          if (monthlyContribution > 0 && state.price > 0) {
            state.shares += monthlyContribution / state.price;
            state.costBasis += monthlyContribution;
          }

          const mGrossDiv = state.shares * (dpsAnnual / 12);
          const mDivTax = mGrossDiv * divTaxRate;
          const mNetDiv = mGrossDiv - mDivTax;

          grossDividend += mGrossDiv;
          dividendTax += mDivTax;
          afterTaxDividend += mNetDiv;

          // DRIP reinvestment during accumulation steps up cost basis in taxable accounts
          if (mNetDiv > 0 && state.price > 0) {
            state.shares += mNetDiv / state.price;
            state.costBasis += mNetDiv;
            surplusReinvested += mNetDiv;
          }
        } else {
          // Retirement phase
          const monthlyTarget = targetAnnualNominal / 12;
          const mGrossDiv = state.shares * (dpsAnnual / 12);
          const mDivTax = mGrossDiv * divTaxRate;
          const mNetDiv = mGrossDiv - mDivTax;

          grossDividend += mGrossDiv;
          dividendTax += mDivTax;
          afterTaxDividend += mNetDiv;

          if (mNetDiv >= monthlyTarget) {
            const mSurplus = mNetDiv - monthlyTarget;
            if (mSurplus > 0 && state.price > 0) {
              state.shares += mSurplus / state.price;
              state.costBasis += mSurplus;
              surplusReinvested += mSurplus;
            }
            afterTaxCashFlowDelivered += monthlyTarget;
          } else {
            const mShortfall = monthlyTarget - mNetDiv;
            const portfolioVal = state.shares * state.price;

            if (portfolioVal <= 1e-9) {
              state.shares = 0;
              state.costBasis = 0;
              afterTaxCashFlowDelivered += mNetDiv;
              shortfallUnmet += mShortfall;
              if (state.depletedYear === null) {
                state.depletedYear = year;
              }
            } else {
              const avgBasis = state.shares > 0 ? state.costBasis / state.shares : state.price;
              const gainRatio =
                state.price > avgBasis ? (state.price - avgBasis) / state.price : 0;
              const effSaleTaxRate = ltcgTaxRate * gainRatio;
              const grossNeeded =
                effSaleTaxRate < 0.9999 ? mShortfall / (1 - effSaleTaxRate) : portfolioVal;

              if (grossNeeded >= portfolioVal - 1e-9) {
                // Liquidate remaining shares; balance cannot go negative
                const mGrossSold = portfolioVal;
                const mGain = Math.max(0, portfolioVal - state.costBasis);
                const mCgTax = mGain * ltcgTaxRate;
                const mNetSale = Math.max(0, mGrossSold - mCgTax);

                sharesSoldGross += mGrossSold;
                capitalGainsTax += mCgTax;
                netSaleProceeds += mNetSale;

                const delivered = mNetDiv + mNetSale;
                afterTaxCashFlowDelivered += delivered;
                shortfallUnmet += Math.max(0, monthlyTarget - delivered);

                state.shares = 0;
                state.costBasis = 0;
                if (state.depletedYear === null) {
                  state.depletedYear = year;
                }
              } else {
                const sharesToSell = grossNeeded / state.price;
                const basisSold = Math.min(state.costBasis, sharesToSell * avgBasis);
                const mGain = Math.max(0, grossNeeded - basisSold);
                const mCgTax = mGain * ltcgTaxRate;
                const mNetSale = grossNeeded - mCgTax;

                sharesSoldGross += grossNeeded;
                capitalGainsTax += mCgTax;
                netSaleProceeds += mNetSale;
                afterTaxCashFlowDelivered += mNetDiv + mNetSale;

                state.shares = Math.max(0, state.shares - sharesToSell);
                state.costBasis = Math.max(0, state.costBasis - basisSold);
              }
            }
          }
        }

        // End-of-month price compounding
        state.price *= monthlyPriceFactor;
      }

      const totalTaxPaid = dividendTax + capitalGainsTax;
      state.cumulativeTaxNominal += totalTaxPaid;
      state.cumulativeTaxReal += totalTaxPaid / infFactorCashflow;

      state.totalSharesSoldGrossNominal += sharesSoldGross;
      state.totalSharesSoldGrossReal += sharesSoldGross / infFactorCashflow;

      state.totalAfterTaxDividendsNominal += afterTaxDividend;
      state.totalAfterTaxDividendsReal += afterTaxDividend / infFactorCashflow;

      const endingBalance = Math.max(0, state.shares * state.price);
      const isDepleted = endingBalance <= 1e-6 && state.depletedYear !== null;

      const dividendCoveragePct =
        targetAnnualNominal > 0 ? (afterTaxDividend / targetAnnualNominal) * 100 : 100;

      if (phase === 'retirement' && state.crossoverYear === null && afterTaxDividend >= targetAnnualNominal - 1e-4) {
        state.crossoverYear = year;
      }

      if (retirementYear === 1) {
        state.year1RetDivNominal = afterTaxDividend;
        state.year1RetDivReal = afterTaxDividend / infFactorCashflow;
        state.year1RetCoveragePct = dividendCoveragePct;
        state.year1RetGapNominal = Math.max(0, targetAnnualNominal - afterTaxDividend);
        state.year1RetGapReal = Math.max(0, targetAnnualReal - afterTaxDividend / infFactorCashflow);
      }

      nominalRow[key] = {
        grossDividend,
        dividendTax,
        afterTaxDividend,
        sharesSoldGross,
        capitalGainsTax,
        netSaleProceeds,
        totalTaxPaid,
        cumulativeTaxPaid: state.cumulativeTaxNominal,
        afterTaxCashFlowDelivered,
        surplusReinvested,
        shortfallUnmet,
        endingBalance,
        endingShares: state.shares,
        endingCostBasis: state.costBasis,
        dividendCoveragePct,
        isDepleted,
      };

      realRow[key] = {
        grossDividend: grossDividend / infFactorCashflow,
        dividendTax: dividendTax / infFactorCashflow,
        afterTaxDividend: afterTaxDividend / infFactorCashflow,
        sharesSoldGross: sharesSoldGross / infFactorCashflow,
        capitalGainsTax: capitalGainsTax / infFactorCashflow,
        netSaleProceeds: netSaleProceeds / infFactorCashflow,
        totalTaxPaid: totalTaxPaid / infFactorCashflow,
        cumulativeTaxPaid: state.cumulativeTaxReal,
        afterTaxCashFlowDelivered: afterTaxCashFlowDelivered / infFactorCashflow,
        surplusReinvested: surplusReinvested / infFactorCashflow,
        shortfallUnmet: shortfallUnmet / infFactorCashflow,
        endingBalance: endingBalance / infFactorBalance,
        endingShares: state.shares,
        endingCostBasis: state.costBasis / infFactorBalance,
        dividendCoveragePct,
        isDepleted,
      };
    }

    rows.push({
      year,
      phase,
      retirementYear,
      inflationFactorCashflow: infFactorCashflow,
      inflationFactorBalance: infFactorBalance,
      targetAnnualIncomeNominal: targetAnnualNominal,
      targetAnnualIncomeReal: targetAnnualReal,
      nominal: nominalRow,
      real: realRow,
    });
  }

  const lastRow = rows[rows.length - 1];
  const summaries = {} as Record<AssetKey, AssetSummary>;

  for (const key of ASSET_KEYS) {
    const state = states[key];
    summaries[key] = {
      key,
      ticker: input.assets[key].ticker,
      year1RetirementAfterTaxDividendNominal: state.year1RetDivNominal,
      year1RetirementAfterTaxDividendReal: state.year1RetDivReal,
      year1RetirementCoveragePct: state.year1RetCoveragePct,
      year1RetirementGapNominal: state.year1RetGapNominal,
      year1RetirementGapReal: state.year1RetGapReal,
      crossoverYear: state.crossoverYear,
      crossoverRetirementYear:
        state.crossoverYear !== null ? state.crossoverYear - yearsUntilRetirement : null,
      finalBalanceNominal: lastRow ? lastRow.nominal[key].endingBalance : 0,
      finalBalanceReal: lastRow ? lastRow.real[key].endingBalance : 0,
      depletedYear: state.depletedYear,
      depletedRetirementYear:
        state.depletedYear !== null ? state.depletedYear - yearsUntilRetirement : null,
      cumulativeTaxDragNominal: state.cumulativeTaxNominal,
      cumulativeTaxDragReal: state.cumulativeTaxReal,
      totalSharesSoldGrossNominal: state.totalSharesSoldGrossNominal,
      totalSharesSoldGrossReal: state.totalSharesSoldGrossReal,
      totalAfterTaxDividendsNominal: state.totalAfterTaxDividendsNominal,
      totalAfterTaxDividendsReal: state.totalAfterTaxDividendsReal,
    };
  }

  return {
    input,
    totalYears,
    totalContributed,
    rows,
    summaries,
  };
}

function createInitialState(initialInvestment: number): MutableAssetState {
  return {
    price: 100,
    shares: initialInvestment / 100,
    costBasis: initialInvestment,
    cumulativeTaxNominal: 0,
    cumulativeTaxReal: 0,
    totalSharesSoldGrossNominal: 0,
    totalSharesSoldGrossReal: 0,
    totalAfterTaxDividendsNominal: 0,
    totalAfterTaxDividendsReal: 0,
    depletedYear: null,
    crossoverYear: null,
    year1RetDivNominal: 0,
    year1RetDivReal: 0,
    year1RetCoveragePct: 0,
    year1RetGapNominal: 0,
    year1RetGapReal: 0,
  };
}
