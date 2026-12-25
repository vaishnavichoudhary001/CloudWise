import type { VmSizeId } from '@/config/cloudwise';

export type ServiceModel = 'IaaS' | 'PaaS' | 'SaaS';
export type DeploymentModel = 'Public' | 'Private' | 'Hybrid' | 'Community';

export interface WorkloadInput {
  name?: string;
  description?: string;
  users: number;
  trafficCurve: number[]; // length 24, req/s
  storageGb: number;
  dataOutGb: number;
  needsOsControl: boolean;
  dataMustStayOnCampus: boolean;
}

export interface CostBreakdownRow {
  id: 'iaas-on-demand' | 'iaas-reserved' | 'iaas-mixed' | 'paas' | 'saas' | 'on-premise';
  option: string;
  serviceModel: ServiceModel | 'On-Premise';
  detail: string;
  computeCost: number;
  storageCost: number;
  transferCost: number;
  totalMonthlyCost: number;
  notes: string;
}

export interface ElasticityHourPoint {
  hour: number;
  label: string;
  rps: number;
  neededInstances: number;
  activeInstances: number;
  fixedPeakInstances: number;
  effectiveCapacityRps: number;
  isSlaBreach: boolean;
  shortfallRps: number;
  hourlyOnDemandCost: number;
  hourlyFixedCost: number;
}

export interface ElasticitySummary {
  vmSize: VmSizeId;
  vmLabel: string;
  instanceCapacityRps: number;
  effectiveCapacityPerInstance: number;
  hourlyRate: number;
  peakRps: number;
  avgRps: number;
  peakToAvgRatio: number;
  peakInstances: number;
  minInstancesUsed: number;
  elasticInstanceHoursPerDay: number;
  fixedInstanceHoursPerDay: number;
  wastedInstanceHoursPerDay: number;
  overProvisionWastePct: number;
  moneySavedPerDay: number;
  moneySavedPerMonth: number;
  breachCount: number;
  breachHours: Array<{
    hour: number;
    label: string;
    rps: number;
    neededInstances: number;
    activeInstances: number;
    shortfallRps: number;
  }>;
  hourly: ElasticityHourPoint[];
}

export interface MixedPlanResult {
  vmSize: VmSizeId;
  vmLabel: string;
  reservedInstances: number;
  peakOnDemandInstances: number;
  maxTotalInstances: number;
  reservedMonthlyCompute: number;
  onDemandMonthlyCompute: number;
  totalMonthlyCompute: number;
  savingsVsOnDemand: number;
  savingsVsReserved: number;
}

export interface BreakEvenPoint {
  month: number;
  onPremiseCumulative: number;
  cheapestCloudCumulative: number;
  onDemandIaasCumulative: number;
}

export interface BreakEvenAnalysis {
  serversNeeded: number;
  onPremOneTimeCost: number;
  onPremRecurringMonthly: number;
  cheapestCloudLabel: string;
  cheapestCloudMonthly: number;
  breakEvenMonthVsCheapestCloud: number | null;
  breakEvenMonthVsOnDemand: number | null;
  points: BreakEvenPoint[];
}

export interface DecisionRuleHit {
  id: string;
  category: 'Service Model' | 'Deployment Model';
  condition: string;
  outcome: string;
  matched: boolean;
  explanation: string;
}

export interface RecommendationResult {
  serviceModel: ServiceModel;
  deploymentModel: DeploymentModel;
  serviceReason: string;
  deploymentReason: string;
  summary: string;
  matchedRules: DecisionRuleHit[];
  workloadMetrics: {
    peakRps: number;
    avgRps: number;
    peakToAvgRatio: number;
    isSpiky: boolean;
    isSmallUserBase: boolean;
    isHighEgress: boolean;
  };
}

export interface EstimateResult {
  workload: WorkloadInput;
  selectedVmSize: VmSizeId;
  systemParameters: {
    targetUtilisation: number;
    minInstances: number;
    scaleUpDelayHours: number;
    daysPerMonth: number;
    hoursPerMonth: number;
  };
  recommendation: RecommendationResult;
  costComparison: CostBreakdownRow[];
  iaasSizeComparison: Array<{
    vmSize: VmSizeId;
    label: string;
    onDemandCompute: number;
    reservedCompute: number;
    mixedCompute: number;
    peakInstances: number;
  }>;
  cheapestOption: CostBreakdownRow;
  mixedPlan: MixedPlanResult;
  elasticity: ElasticitySummary;
  breakEven: BreakEvenAnalysis;
}

export interface SavedScenario {
  id: string;
  name: string;
  description: string | null;
  workload: WorkloadInput;
  estimate: EstimateResult;
  createdAt: string;
}
