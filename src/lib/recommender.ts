import type {
  DecisionRuleHit,
  DeploymentModel,
  RecommendationResult,
  ServiceModel,
  WorkloadInput,
} from './types';

export interface RuleDefinition {
  id: string;
  priority: number;
  category: 'Service Model' | 'Deployment Model';
  condition: string;
  outcome: string;
  rationale: string;
}

/**
 * Complete transparent rule list displayed on /how-we-decide and evaluated
 * deterministically in recommendArchitecture().
 */
export const DECISION_RULES: RuleDefinition[] = [
  // Service model rules (evaluated in priority order)
  {
    id: 'SM-1',
    priority: 1,
    category: 'Service Model',
    condition: 'OS-level control is required (needsOsControl = true)',
    outcome: 'IaaS',
    rationale:
      'Applications needing custom kernel settings, OS packages, SSH access, or root-level agents require virtual machines (IaaS).',
  },
  {
    id: 'SM-2',
    priority: 2,
    category: 'Service Model',
    condition: 'No OS control needed, users ≤ 50, peak traffic ≤ 50 req/s, and storage ≤ 200 GB',
    outcome: 'SaaS',
    rationale:
      'Small teams with modest, predictable workloads avoid operational overhead by using a ready-made subscription (SaaS).',
  },
  {
    id: 'SM-3',
    priority: 3,
    category: 'Service Model',
    condition: 'No OS control needed and traffic is spiky (peak/average ≥ 2.0) or users > 50 or peak > 50 req/s',
    outcome: 'PaaS',
    rationale:
      'Managed platform services (PaaS) handle OS patching, load balancing, and automatic elastic scaling without managing VMs.',
  },
  {
    id: 'SM-4',
    priority: 4,
    category: 'Service Model',
    condition: 'Fallback when no earlier rule matches',
    outcome: 'PaaS',
    rationale:
      'Defaulting to PaaS provides the best balance of developer velocity and elasticity for modern startups.',
  },

  // Deployment model rules (evaluated in priority order)
  {
    id: 'DM-1',
    priority: 1,
    category: 'Deployment Model',
    condition: 'Data must stay on campus AND traffic is spiky (peak/avg ≥ 2.0) OR egress > 500 GB/month',
    outcome: 'Hybrid',
    rationale:
      'Sensitive data remains inside the campus private infrastructure while elastic compute bursts to the public cloud during peaks.',
  },
  {
    id: 'DM-2',
    priority: 2,
    category: 'Deployment Model',
    condition: 'Data must stay on campus (steady load, moderate egress)',
    outcome: 'Private',
    rationale:
      'When data residency requires keeping workloads on campus and demand is predictable, a dedicated private cloud fits best.',
  },
  {
    id: 'DM-3',
    priority: 3,
    category: 'Deployment Model',
    condition: 'Public internet workload with no on-campus restriction AND users ≥ 1,000 AND shared multi-institution ERP pattern',
    outcome: 'Community',
    rationale:
      'Large shared academic platforms across colleges with common compliance needs benefit from a community cloud.',
  },
  {
    id: 'DM-4',
    priority: 4,
    category: 'Deployment Model',
    condition: 'Data is allowed off-campus (default for agile startups)',
    outcome: 'Public',
    rationale:
      'Public cloud offers instant elasticity, pay-as-you-go pricing, zero upfront hardware cost, and global reach.',
  },
];

export function recommendArchitecture(workload: WorkloadInput): RecommendationResult {
  const peakRps = Math.max(...workload.trafficCurve, 0);
  const totalRps = workload.trafficCurve.reduce((sum, v) => sum + v, 0);
  const avgRps = totalRps / workload.trafficCurve.length;
  const peakToAvgRatio = avgRps > 0 ? peakRps / avgRps : 1;

  const isSpiky = peakToAvgRatio >= 2.0;
  const isSmallUserBase = workload.users <= 50 && peakRps <= 50 && workload.storageGb <= 200;
  const isHighEgress = workload.dataOutGb > 500;
  const isCommunityLike =
    !workload.dataMustStayOnCampus &&
    workload.users >= 1000 &&
    Boolean(workload.name?.toLowerCase().includes('community') || workload.description?.toLowerCase().includes('multiple colleges'));

  // Evaluate service model rules
  let serviceModel: ServiceModel = 'PaaS';
  let serviceReason = '';

  const sm1 = workload.needsOsControl;
  const sm2 = !workload.needsOsControl && isSmallUserBase;
  const sm3 = !workload.needsOsControl && !isSmallUserBase && (isSpiky || workload.users > 50 || peakRps > 50);
  const sm4 = !sm1 && !sm2 && !sm3;

  if (sm1) {
    serviceModel = 'IaaS';
    serviceReason =
      'You indicated OS-level control is required. IaaS gives you root access, custom OS packages, and full VM configuration flexibility.';
  } else if (sm2) {
    serviceModel = 'SaaS';
    serviceReason = `With ${workload.users} users, peak load of ${peakRps} req/s, ${workload.storageGb} GB storage, and no OS-level control needed, a ready-to-use SaaS subscription eliminates infrastructure management.`;
  } else {
    serviceModel = 'PaaS';
    serviceReason = `Because you do not require OS-level control and your workload serves ${workload.users} users with peak traffic of ${peakRps} req/s (peak/avg ratio ${peakToAvgRatio.toFixed(2)}×), PaaS lets you deploy code quickly while auto-scaling handles demand.`;
  }

  // Evaluate deployment model rules
  let deploymentModel: DeploymentModel = 'Public';
  let deploymentReason = '';

  const dm1 = workload.dataMustStayOnCampus && (isSpiky || isHighEgress);
  const dm2 = workload.dataMustStayOnCampus && !dm1;
  const dm3 = !workload.dataMustStayOnCampus && isCommunityLike;
  const dm4 = !dm1 && !dm2 && !dm3;

  if (dm1) {
    deploymentModel = 'Hybrid';
    deploymentReason = `Your data must stay on campus, yet your workload has ${isSpiky ? `spiky traffic (${peakToAvgRatio.toFixed(2)}× peak/avg)` : `high outbound traffic (${workload.dataOutGb} GB/mo)`}. A Hybrid cloud keeps sensitive data on-campus while bursting stateless compute to the public cloud.`;
  } else if (dm2) {
    deploymentModel = 'Private';
    deploymentReason = `Because data must stay on campus and traffic is relatively predictable (${peakToAvgRatio.toFixed(2)}× peak/avg, ${workload.dataOutGb} GB/mo egress), a dedicated Private cloud on campus satisfies compliance without bursting complexity.`;
  } else if (dm3) {
    deploymentModel = 'Community';
    deploymentReason = `Your multi-institution academic workload has no campus lock-in and serves ${workload.users} users, making a shared Community cloud ideal for joint governance and cost sharing.`;
  } else {
    deploymentModel = 'Public';
    deploymentReason = `Because data does not need to stay on campus, Public cloud gives you pay-as-you-go pricing, instant elasticity, and zero upfront capital expenditure.`;
  }

  const matchedRules: DecisionRuleHit[] = [
    {
      id: 'SM-1',
      category: 'Service Model',
      condition: DECISION_RULES[0].condition,
      outcome: 'IaaS',
      matched: sm1,
      explanation: sm1
        ? 'Matched: OS-level control is turned on.'
        : 'Skipped: OS-level control is not required.',
    },
    {
      id: 'SM-2',
      category: 'Service Model',
      condition: DECISION_RULES[1].condition,
      outcome: 'SaaS',
      matched: sm2,
      explanation: sm2
        ? 'Matched: small team, low peak load, modest storage.'
        : `Skipped: users=${workload.users}, peak=${peakRps} req/s, storage=${workload.storageGb} GB.`,
    },
    {
      id: 'SM-3',
      category: 'Service Model',
      condition: DECISION_RULES[2].condition,
      outcome: 'PaaS',
      matched: sm3,
      explanation: sm3
        ? `Matched: no OS control needed; peak/avg=${peakToAvgRatio.toFixed(2)}×.`
        : 'Skipped: an earlier rule already matched.',
    },
    {
      id: 'SM-4',
      category: 'Service Model',
      condition: DECISION_RULES[3].condition,
      outcome: 'PaaS',
      matched: sm4,
      explanation: sm4 ? 'Matched: default fallback.' : 'Skipped: an earlier rule already matched.',
    },
    {
      id: 'DM-1',
      category: 'Deployment Model',
      condition: DECISION_RULES[4].condition,
      outcome: 'Hybrid',
      matched: dm1,
      explanation: dm1
        ? 'Matched: campus data residency with spiky traffic or high egress.'
        : 'Skipped: does not combine on-campus data with spikes/high egress.',
    },
    {
      id: 'DM-2',
      category: 'Deployment Model',
      condition: DECISION_RULES[5].condition,
      outcome: 'Private',
      matched: dm2,
      explanation: dm2
        ? 'Matched: on-campus data residency with steady load.'
        : 'Skipped: data residency not required or Hybrid matched first.',
    },
    {
      id: 'DM-3',
      category: 'Deployment Model',
      condition: DECISION_RULES[6].condition,
      outcome: 'Community',
      matched: dm3,
      explanation: dm3
        ? 'Matched: large shared multi-college workload.'
        : 'Skipped: single-organization workload.',
    },
    {
      id: 'DM-4',
      category: 'Deployment Model',
      condition: DECISION_RULES[7].condition,
      outcome: 'Public',
      matched: dm4,
      explanation: dm4
        ? 'Matched: no campus residency restriction.'
        : 'Skipped: an earlier rule already matched.',
    },
  ];

  return {
    serviceModel,
    deploymentModel,
    serviceReason,
    deploymentReason,
    summary: `Recommended: ${serviceModel} on a ${deploymentModel} Cloud`,
    matchedRules,
    workloadMetrics: {
      peakRps,
      avgRps,
      peakToAvgRatio,
      isSpiky,
      isSmallUserBase,
      isHighEgress,
    },
  };
}
