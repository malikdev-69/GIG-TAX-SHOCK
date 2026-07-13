export interface TaxState {
  grossIncome: number;
  milesDriven: number;
  mileageRate: number;
  otherExpenses: number;
  selectedState: string;
  manualNetOverride: boolean;
  manualNetIncome: number;
}

export interface TaxResults {
  mileageDeduction: number;
  totalDeductions: number;
  calculatedNetIncome: number;
  netTaxableIncome: number;
  
  // Self-Employment Tax
  seTaxableEarnings: number;
  ssTax: number;
  medicareTax: number;
  additionalMedicareTax: number;
  totalSeTax: number;
  
  // Federal Income Tax
  adjustedGrossIncome: number;
  federalIncomeTax: number;
  marginalFederalRate: number;
  
  // State Income Tax
  stateEffectiveRate: number;
  stateIncomeTax: number;
  
  // Summary
  totalTaxLiability: number;
  trueTotalTaxBurdenRate: number; // Percent of gross
  netIncomeAfterTax: number;
  quarterlyEstimatedDue: number;
  totalTaxSaved: number;
}

export const US_STATES = [
  { code: "CA", name: "California", rate: 0.065, isTaxFree: false },
  { code: "NY", name: "New York", rate: 0.055, isTaxFree: false },
  { code: "TX", name: "Texas", rate: 0.0, isTaxFree: true },
  { code: "FL", name: "Florida", rate: 0.0, isTaxFree: true },
  { code: "IL", name: "Illinois", rate: 0.0495, isTaxFree: false, isFlat: true },
  { code: "PA", name: "Pennsylvania", rate: 0.0307, isTaxFree: false, isFlat: true },
  { code: "GA", name: "Georgia", rate: 0.0549, isTaxFree: false, isFlat: true },
  { code: "OH", name: "Ohio", rate: 0.025, isTaxFree: false },
  { code: "WA", name: "Washington", rate: 0.0, isTaxFree: true },
  { code: "other", name: "Other / Not Listed", rate: 0.04, isTaxFree: false }
];

export function calculateTaxes(state: TaxState): TaxResults {
  const mileageDeduction = state.milesDriven * state.mileageRate;
  const totalDeductions = mileageDeduction + state.otherExpenses;
  const calculatedNetIncome = Math.max(0, state.grossIncome - totalDeductions);
  const netTaxableIncome = state.manualNetOverride ? state.manualNetIncome : calculatedNetIncome;

  // 1. Self-Employment Tax Calculations
  // 92.35% of net self-employment earnings are subject to tax
  const seTaxableEarnings = netTaxableIncome * 0.9235;
  
  // 2025/2026 Social Security limit: 12.4% up to $176,100
  const ssTax = Math.min(seTaxableEarnings, 176100) * 0.124;
  
  // Medicare Tax: 2.9% on all earnings
  const medicareTax = seTaxableEarnings * 0.029;
  
  // Additional Medicare Tax: 0.9% on earnings over $200,000 for single filers
  const additionalMedicareTax = Math.max(0, seTaxableEarnings - 200000) * 0.009;
  
  const totalSeTax = ssTax + medicareTax + additionalMedicareTax;

  // 2. Federal Income Tax Calculations
  // Subtraction of 50% of SE tax to arrive at Adjusted Gross Income (AGI)
  // Subtraction of Single Filer Standard Deduction (~$15,000 for 2025/2026 estimate)
  const halfSeTax = totalSeTax * 0.5;
  const standardDeduction = 15000;
  const adjustedGrossIncome = Math.max(0, netTaxableIncome - halfSeTax - standardDeduction);

  // Simplified Single Filer Brackets (2025/2026 baseline estimates)
  // Standard progressive rate calculation
  const brackets = [
    { limit: 11925, rate: 0.10 },
    { limit: 48475, rate: 0.12 },
    { limit: 103350, rate: 0.22 },
    { limit: 197300, rate: 0.24 },
    { limit: 250000, rate: 0.32 },
    { limit: 600000, rate: 0.35 },
    { limit: Infinity, rate: 0.37 }
  ];

  let federalIncomeTax = 0;
  let remainingAgi = adjustedGrossIncome;
  let previousLimit = 0;
  let marginalFederalRate = 0;

  for (let i = 0; i < brackets.length; i++) {
    const bracket = brackets[i];
    const width = bracket.limit - previousLimit;
    const taxableAmountInBracket = Math.min(remainingAgi, width);
    
    if (taxableAmountInBracket > 0) {
      federalIncomeTax += taxableAmountInBracket * bracket.rate;
      remainingAgi -= taxableAmountInBracket;
      marginalFederalRate = bracket.rate;
    }
    
    if (remainingAgi <= 0) break;
    previousLimit = bracket.limit;
  }

  // 3. State Tax Calculation
  const stateConfig = US_STATES.find(s => s.code === state.selectedState) || US_STATES[US_STATES.length - 1];
  const stateEffectiveRate = stateConfig.rate;
  
  // Apply effective state rate to net taxable income
  const stateIncomeTax = stateEffectiveRate > 0 ? netTaxableIncome * stateEffectiveRate : 0;

  // 4. Summarize and calculate tax saved via deductions
  const totalTaxLiability = totalSeTax + federalIncomeTax + stateIncomeTax;
  
  const trueTotalTaxBurdenRate = state.grossIncome > 0 ? (totalTaxLiability / state.grossIncome) * 100 : 0;
  const netIncomeAfterTax = Math.max(0, netTaxableIncome - totalTaxLiability);
  
  // Quarterly liability (annual / 4)
  const quarterlyEstimatedDue = totalTaxLiability / 4;

  // Calculation of total tax saved via deductions. 
  // It is the difference between taxing full gross and taxing net.
  // We can approximate the tax savings rate: SE tax rate (15.3%) + marginal federal rate + state effective rate.
  const blendedTaxSavingsRate = 0.153 + marginalFederalRate + stateEffectiveRate;
  const totalTaxSaved = totalDeductions * blendedTaxSavingsRate;

  return {
    mileageDeduction,
    totalDeductions,
    calculatedNetIncome,
    netTaxableIncome,
    seTaxableEarnings,
    ssTax,
    medicareTax,
    additionalMedicareTax,
    totalSeTax,
    adjustedGrossIncome,
    federalIncomeTax,
    marginalFederalRate,
    stateEffectiveRate,
    stateIncomeTax,
    totalTaxLiability,
    trueTotalTaxBurdenRate,
    netIncomeAfterTax,
    quarterlyEstimatedDue,
    totalTaxSaved
  };
}
