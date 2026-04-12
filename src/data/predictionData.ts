// AI Prediction module - demand forecasting and shortage prediction

const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

// Generate historical monthly data (past 12 months)
function generateHistoricalData() {
  const months = ['Apr 25','May 25','Jun 25','Jul 25','Aug 25','Sep 25','Oct 25','Nov 25','Dec 25','Jan 26','Feb 26','Mar 26'];
  const baselineDemand: Record<string, number> = {
    'A+': 120, 'A-': 35, 'B+': 110, 'B-': 30,
    'AB+': 45, 'AB-': 15, 'O+': 140, 'O-': 40,
  };
  const baselineSupply: Record<string, number> = {
    'A+': 135, 'A-': 30, 'B+': 125, 'B-': 28,
    'AB+': 50, 'AB-': 18, 'O+': 150, 'O-': 35,
  };

  return months.map((month, i) => {
    const seasonal = 1 + 0.15 * Math.sin((i / 12) * 2 * Math.PI); // seasonal variation
    const trend = 1 + i * 0.008; // slight upward trend in demand
    const record: Record<string, any> = { month };
    bloodGroups.forEach(bg => {
      const noise = 0.9 + Math.sin(i * 3.7 + bg.charCodeAt(0)) * 0.2;
      record[`${bg}_demand`] = Math.round(baselineDemand[bg] * seasonal * trend * noise);
      record[`${bg}_supply`] = Math.round(baselineSupply[bg] * (0.95 + Math.sin(i * 2.3 + bg.charCodeAt(1)) * 0.15));
    });
    return record;
  });
}

export const historicalData = generateHistoricalData();

// Simple linear regression
function linearRegression(values: number[]): { slope: number; intercept: number } {
  const n = values.length;
  const xs = values.map((_, i) => i);
  const xMean = xs.reduce((a, b) => a + b, 0) / n;
  const yMean = values.reduce((a, b) => a + b, 0) / n;
  let num = 0, den = 0;
  for (let i = 0; i < n; i++) {
    num += (xs[i] - xMean) * (values[i] - yMean);
    den += (xs[i] - xMean) ** 2;
  }
  const slope = den === 0 ? 0 : num / den;
  return { slope, intercept: yMean - slope * xMean };
}

// Moving average
function movingAverage(values: number[], window: number = 3): number {
  const slice = values.slice(-window);
  return Math.round(slice.reduce((a, b) => a + b, 0) / slice.length);
}

export interface Prediction {
  bloodGroup: string;
  currentDemand: number;
  currentSupply: number;
  predictedDemand3m: number;
  predictedSupply3m: number;
  trend: 'increasing' | 'stable' | 'decreasing';
  riskLevel: 'normal' | 'warning' | 'critical';
  confidence: number;
  suggestion: string;
}

export function generatePredictions(): Prediction[] {
  return bloodGroups.map(bg => {
    const demands = historicalData.map(d => d[`${bg}_demand`] as number);
    const supplies = historicalData.map(d => d[`${bg}_supply`] as number);

    const demandReg = linearRegression(demands);
    const supplyReg = linearRegression(supplies);

    const n = demands.length;
    const predictedDemand3m = Math.round(demandReg.slope * (n + 3) + demandReg.intercept);
    const predictedSupply3m = Math.round(supplyReg.slope * (n + 3) + supplyReg.intercept);

    const demandMA = movingAverage(demands);
    const supplyMA = movingAverage(supplies);

    const trend = demandReg.slope > 2 ? 'increasing' : demandReg.slope < -2 ? 'decreasing' : 'stable';
    const deficit = predictedDemand3m - predictedSupply3m;
    const riskLevel = deficit > 15 ? 'critical' : deficit > 5 ? 'warning' : 'normal';

    // Confidence based on data consistency
    const variance = demands.reduce((s, v) => s + (v - demandMA) ** 2, 0) / demands.length;
    const confidence = Math.max(60, Math.min(95, 95 - Math.sqrt(variance) * 0.5));

    let suggestion = '';
    if (riskLevel === 'critical') {
      suggestion = `Urgent: Organize donation drives for ${bg}. Expected deficit of ${deficit} units in 3 months.`;
    } else if (riskLevel === 'warning') {
      suggestion = `Alert: Contact registered ${bg} donors. Demand is ${trend} with projected gap of ${deficit} units.`;
    } else if (trend === 'increasing') {
      suggestion = `Monitor: ${bg} demand is rising. Consider proactive donor outreach.`;
    } else {
      suggestion = `Stable: ${bg} supply meets projected demand. Continue routine operations.`;
    }

    return {
      bloodGroup: bg,
      currentDemand: demands[n - 1],
      currentSupply: supplies[n - 1],
      predictedDemand3m,
      predictedSupply3m,
      trend,
      riskLevel,
      confidence: Math.round(confidence),
      suggestion,
    };
  });
}

// Chart data for demand vs supply trends
export function getDemandSupplyChartData(bloodGroup: string) {
  const futureMonths = ['Apr 26', 'May 26', 'Jun 26'];
  const demands = historicalData.map(d => d[`${bloodGroup}_demand`] as number);
  const supplies = historicalData.map(d => d[`${bloodGroup}_supply`] as number);

  const demandReg = linearRegression(demands);
  const supplyReg = linearRegression(supplies);
  const n = demands.length;

  const historical = historicalData.map(d => ({
    month: d.month,
    demand: d[`${bloodGroup}_demand`],
    supply: d[`${bloodGroup}_supply`],
  }));

  const forecast = futureMonths.map((month, i) => ({
    month,
    demand: Math.round(demandReg.slope * (n + i + 1) + demandReg.intercept),
    supply: Math.round(supplyReg.slope * (n + i + 1) + supplyReg.intercept),
    isForecast: true,
  }));

  return [...historical, ...forecast];
}
