import {
  RATE_CARD,
  SYSTEM_PARAMETERS,
  type VmSizeId,
} from '@/config/cloudwise';
import { formatHourLabel } from './format';
import { recommendArchitecture } from './recommender';
import type {
  BreakEvenAnalysis,
  BreakEvenPoint,
  CostBreakdownRow,
  ElasticityHourPoint,
  ElasticitySummary,
  EstimateResult,
  MixedPlanResult,
  WorkloadInput,
} from './types';

/**
 * Core formula from Problem 2 Page 1:
 * instances needed = ceiling(rps ÷ (capacity × target utilisation)), never below minimum.
 */
export function calculateInstancesNeeded(rps: number, capacityRps: number): number {
  const effectiveCapacity = capacityRps * SYSTEM_PARAMETERS.TARGET_UTILISATION;
  const raw = rps <= 0 ? 0 : Math.ceil(rps / effectiveCapacity);
  return Math.max(SYSTEM_PARAMETERS.MIN_INSTANCES, raw);
}

/**
 * Simulates 24-hour elastic scaling with the configured scale-up delay (default 1 hour).
 *
 * When demand jumps at hour h:
 * - New instances are requested at hour h.
 * - They only begin serving traffic at hour h + SCALE_UP_DELAY_HOURS.
 * - If active serving instances < needed instances during hour h, that hour is flagged
 *   as an SLA breach caused by scale-up delay.
 * Scale-down is immediate so unnecessary idle capacity is released.
 */
export function simulateElasticity(
  trafficCurve: number[],
  capacityRps: number,
  hourlyRate: number,
  vmSize: VmSizeId,
  vmLabel: string,
): ElasticitySummary {
  const delay: number = SYSTEM_PARAMETERS.SCALE_UP_DELAY_HOURS;
  const effectivePerInstance = capacityRps * SYSTEM_PARAMETERS.TARGET_UTILISATION;
  const needed = trafficCurve.map((rps) => calculateInstancesNeeded(rps, capacityRps));
  const peakInstances = Math.max(...needed, SYSTEM_PARAMETERS.MIN_INSTANCES);
  const peakRps = Math.max(...trafficCurve, 0);
  const avgRps = trafficCurve.reduce((s, v) => s + v, 0) / trafficCurve.length;

  // Track scheduled scale-up completions: readyDelta[h] = instances finishing boot at hour h
  const readyAtHour = new Array<number>(24 + delay + 1).fill(0);
  let active = needed[0];
  let inFlight = 0;

  const hourly: ElasticityHourPoint[] = [];
  const breachHours: ElasticitySummary['breachHours'] = [];

  for (let h = 0; h < 24; h++) {
    // 1. Bring online any instances that finished booting at hour h
    if (readyAtHour[h] > 0) {
      active += readyAtHour[h];
      inFlight -= readyAtHour[h];
    }

    const req = needed[h];

    if (h > 0) {
      if (req < active) {
        // Immediate scale-down to match lower demand
        active = Math.max(SYSTEM_PARAMETERS.MIN_INSTANCES, req);
      } else if (req > active + inFlight) {
        // Need to launch additional instances (ready after scale-up delay)
        const toLaunch = req - (active + inFlight);
        if (delay === 0) {
          active += toLaunch;
        } else {
          readyAtHour[h + delay] += toLaunch;
          inFlight += toLaunch;
        }
      }
    }

    const serving = active;
    const effectiveCap = serving * effectivePerInstance;
    const isSlaBreach = serving < req;
    const shortfallRps = isSlaBreach
      ? Math.max(0, Math.round((trafficCurve[h] - effectiveCap) * 10) / 10)
      : 0;

    if (isSlaBreach) {
      breachHours.push({
        hour: h,
        label: formatHourLabel(h),
        rps: trafficCurve[h],
        neededInstances: req,
        activeInstances: serving,
        shortfallRps,
      });
    }

    hourly.push({
      hour: h,
      label: formatHourLabel(h),
      rps: trafficCurve[h],
      neededInstances: req,
      activeInstances: serving,
      fixedPeakInstances: peakInstances,
      effectiveCapacityRps: Math.round(effectiveCap),
      isSlaBreach,
      shortfallRps,
      hourlyOnDemandCost: req * hourlyRate,
      hourlyFixedCost: peakInstances * hourlyRate,
    });
  }

  const elasticInstanceHoursPerDay = needed.reduce((sum, n) => sum + n, 0);
  const fixedInstanceHoursPerDay = peakInstances * SYSTEM_PARAMETERS.HOURS_PER_DAY;
  const wastedInstanceHoursPerDay = fixedInstanceHoursPerDay - elasticInstanceHoursPerDay;
  const overProvisionWastePct =
    fixedInstanceHoursPerDay > 0
      ? (wastedInstanceHoursPerDay / fixedInstanceHoursPerDay) * 100
      : 0;

  const moneySavedPerDay = wastedInstanceHoursPerDay * hourlyRate;
  const moneySavedPerMonth = moneySavedPerDay * SYSTEM_PARAMETERS.DAYS_PER_MONTH;

  return {
    vmSize,
    vmLabel,
    instanceCapacityRps: capacityRps,
    effectiveCapacityPerInstance: effectivePerInstance,
    hourlyRate,
    peakRps,
    avgRps,
    peakToAvgRatio: avgRps > 0 ? peakRps / avgRps : 1,
    peakInstances,
    minInstancesUsed: Math.min(...needed),
    elasticInstanceHoursPerDay,
    fixedInstanceHoursPerDay,
    wastedInstanceHoursPerDay,
    overProvisionWastePct,
    moneySavedPerDay,
    moneySavedPerMonth,
    breachCount: breachHours.length,
    breachHours,
    hourly,
  };
}

/**
 * Bonus Feature: Mixed Plan Optimizer
 * Finds the cheapest combination of Reserved IaaS instances (40% off for all 720 hours)
 * plus On-Demand IaaS instances for peaks above the reserved base load.
 */
export function findOptimalMixedPlan(
  trafficCurve: number[],
  vmSize: VmSizeId,
): MixedPlanResult {
  const vm = RATE_CARD.iaasVms[vmSize];
  const needed = trafficCurve.map((rps) => calculateInstancesNeeded(rps, vm.capacityRps));
  const peakInstances = Math.max(...needed, SYSTEM_PARAMETERS.MIN_INSTANCES);
  const reservedRate = vm.pricePerHour * (1 - SYSTEM_PARAMETERS.RESERVED_DISCOUNT);

  const pureOnDemandCompute =
    needed.reduce((s, n) => s + n, 0) * SYSTEM_PARAMETERS.DAYS_PER_MONTH * vm.pricePerHour;
  const pureReservedCompute =
    peakInstances * SYSTEM_PARAMETERS.HOURS_PER_MONTH * reservedRate;

  let bestReserved = 0;
  let bestReservedCost = 0;
  let bestOnDemandCost = pureOnDemandCompute;
  let bestTotal = pureOnDemandCompute;

  for (let r = 0; r <= peakInstances; r++) {
    const reservedMonthlyCompute = r * SYSTEM_PARAMETERS.HOURS_PER_MONTH * reservedRate;
    const extraInstanceHoursPerDay = needed.reduce((sum, n) => sum + Math.max(0, n - r), 0);
    const onDemandMonthlyCompute =
      extraInstanceHoursPerDay * SYSTEM_PARAMETERS.DAYS_PER_MONTH * vm.pricePerHour;
    const total = reservedMonthlyCompute + onDemandMonthlyCompute;

    if (total < bestTotal) {
      bestTotal = total;
      bestReserved = r;
      bestReservedCost = reservedMonthlyCompute;
      bestOnDemandCost = onDemandMonthlyCompute;
    }
  }

  return {
    vmSize,
    vmLabel: vm.label,
    reservedInstances: bestReserved,
    peakOnDemandInstances: Math.max(0, peakInstances - bestReserved),
    maxTotalInstances: peakInstances,
    reservedMonthlyCompute: bestReservedCost,
    onDemandMonthlyCompute: bestOnDemandCost,
    totalMonthlyCompute: bestTotal,
    savingsVsOnDemand: Math.max(0, pureOnDemandCompute - bestTotal),
    savingsVsReserved: Math.max(0, pureReservedCompute - bestTotal),
  };
}

/**
 * Bonus Feature: Break-even chart comparing On-Premise cumulative cost
 * against the cheapest cloud option and on-demand IaaS across 60 months.
 */
export function calculateBreakEven(
  peakRps: number,
  monthlyStorageCost: number,
  cheapestCloudLabel: string,
  cheapestCloudMonthly: number,
  onDemandIaasMonthly: number,
): BreakEvenAnalysis {
  const serversNeeded = calculateInstancesNeeded(peakRps, RATE_CARD.onPremise.capacityRps);
  const onPremOneTimeCost = RATE_CARD.onPremise.oneTimeCost * serversNeeded;
  // Recurring monthly on-premise cost after hardware purchase: power/upkeep + storage
  const onPremRecurringMonthly =
    RATE_CARD.onPremise.monthlyPowerAndUpkeep * serversNeeded + monthlyStorageCost;

  const points: BreakEvenPoint[] = [];
  let breakEvenMonthVsCheapestCloud: number | null = null;
  let breakEvenMonthVsOnDemand: number | null = null;

  for (let m = 1; m <= SYSTEM_PARAMETERS.BREAK_EVEN_MONTHS; m++) {
    const onPremCumulative = onPremOneTimeCost + onPremRecurringMonthly * m;
    const cheapestCloudCumulative = cheapestCloudMonthly * m;
    const onDemandIaasCumulative = onDemandIaasMonthly * m;

    if (breakEvenMonthVsCheapestCloud === null && onPremCumulative <= cheapestCloudCumulative) {
      breakEvenMonthVsCheapestCloud = m;
    }
    if (breakEvenMonthVsOnDemand === null && onPremCumulative <= onDemandIaasCumulative) {
      breakEvenMonthVsOnDemand = m;
    }

    points.push({
      month: m,
      onPremiseCumulative: Math.round(onPremCumulative),
      cheapestCloudCumulative: Math.round(cheapestCloudCumulative),
      onDemandIaasCumulative: Math.round(onDemandIaasCumulative),
    });
  }

  return {
    serversNeeded,
    onPremOneTimeCost,
    onPremRecurringMonthly,
    cheapestCloudLabel,
    cheapestCloudMonthly,
    breakEvenMonthVsCheapestCloud,
    breakEvenMonthVsOnDemand,
    points,
  };
}

/**
 * Full CloudWise estimation engine combining:
 * - Service & deployment recommendation
 * - 30-day cost comparison (compute, storage, transfer separately)
 * - 24-hour elasticity simulator (with scale-up delay & SLA breaches)
 * - Mixed reserved + on-demand optimizer (bonus)
 * - On-premise vs cloud break-even curve (bonus)
 */
export function calculateEstimate(
  workload: WorkloadInput,
  preferredVmSize?: VmSizeId,
): EstimateResult {
  const vmSizes: VmSizeId[] = ['small', 'medium', 'large'];

  const storageCost = workload.storageGb * RATE_CARD.storagePerGbMonth;
  const transferCost = workload.dataOutGb * RATE_CARD.dataTransferOutPerGb;

  // Compare all 3 VM sizes to find the most economical IaaS size automatically
  const iaasSizeComparison = vmSizes.map((size) => {
    const vm = RATE_CARD.iaasVms[size];
    const needed = workload.trafficCurve.map((rps) => calculateInstancesNeeded(rps, vm.capacityRps));
    const peakInstances = Math.max(...needed, SYSTEM_PARAMETERS.MIN_INSTANCES);
    const onDemandCompute =
      needed.reduce((s, n) => s + n, 0) * SYSTEM_PARAMETERS.DAYS_PER_MONTH * vm.pricePerHour;
    const reservedCompute =
      peakInstances *
      SYSTEM_PARAMETERS.HOURS_PER_MONTH *
      (vm.pricePerHour * (1 - SYSTEM_PARAMETERS.RESERVED_DISCOUNT));
    const mixed = findOptimalMixedPlan(workload.trafficCurve, size);

    return {
      vmSize: size,
      label: `${vm.label} (${vm.vcpu} vCPU, ${vm.ramGb} GB)`,
      onDemandCompute,
      reservedCompute,
      mixedCompute: mixed.totalMonthlyCompute,
      peakInstances,
    };
  });

  // Select best-fit VM size (lowest on-demand compute cost), unless explicitly overridden
  const cheapestSize = [...iaasSizeComparison].sort(
    (a, b) => a.onDemandCompute - b.onDemandCompute,
  )[0].vmSize;
  const selectedVmSize: VmSizeId = preferredVmSize ?? cheapestSize;
  const selectedVm = RATE_CARD.iaasVms[selectedVmSize];
  const selectedSizeSummary = iaasSizeComparison.find((s) => s.vmSize === selectedVmSize)!;

  // 1. On-demand IaaS
  const onDemandIaasRow: CostBreakdownRow = {
    id: 'iaas-on-demand',
    option: `On-Demand ${selectedVm.label}`,
    serviceModel: 'IaaS',
    detail: `${selectedVm.vcpu} vCPU, ${selectedVm.ramGb} GB · ₹${selectedVm.pricePerHour}/hr · ${selectedVm.capacityRps} req/s`,
    computeCost: selectedSizeSummary.onDemandCompute,
    storageCost,
    transferCost,
    totalMonthlyCost: selectedSizeSummary.onDemandCompute + storageCost + transferCost,
    notes: 'Elastic hourly billing matching exact instances needed each hour.',
  };

  // 2. Reserved IaaS
  const reservedIaasRow: CostBreakdownRow = {
    id: 'iaas-reserved',
    option: `Reserved ${selectedVm.label}`,
    serviceModel: 'IaaS',
    detail: `${selectedSizeSummary.peakInstances} peak VM(s) · 40% off × 720 hrs`,
    computeCost: selectedSizeSummary.reservedCompute,
    storageCost,
    transferCost,
    totalMonthlyCost: selectedSizeSummary.reservedCompute + storageCost + transferCost,
    notes: 'Fixed peak capacity billed for all 720 hours/month at 40% discount.',
  };

  // 3. Mixed Plan (Bonus: Reserved base + On-demand peaks)
  const mixedPlan = findOptimalMixedPlan(workload.trafficCurve, selectedVmSize);
  const mixedPlanRow: CostBreakdownRow = {
    id: 'iaas-mixed',
    option: `Mixed Plan (${selectedVm.label})`,
    serviceModel: 'IaaS',
    detail: `${mixedPlan.reservedInstances} reserved + up to ${mixedPlan.peakOnDemandInstances} on-demand`,
    computeCost: mixedPlan.totalMonthlyCompute,
    storageCost,
    transferCost,
    totalMonthlyCost: mixedPlan.totalMonthlyCompute + storageCost + transferCost,
    notes: 'Cheapest automatic blend of reserved base load and on-demand peaks.',
  };

  // 4. PaaS
  const paasNeeded = workload.trafficCurve.map((rps) =>
    calculateInstancesNeeded(rps, RATE_CARD.paas.capacityRps),
  );
  const paasCompute =
    paasNeeded.reduce((s, n) => s + n, 0) *
    SYSTEM_PARAMETERS.DAYS_PER_MONTH *
    RATE_CARD.paas.pricePerHour;
  const paasRow: CostBreakdownRow = {
    id: 'paas',
    option: RATE_CARD.paas.label,
    serviceModel: 'PaaS',
    detail: `₹${RATE_CARD.paas.pricePerHour}/hr · ${RATE_CARD.paas.capacityRps} req/s per instance`,
    computeCost: paasCompute,
    storageCost,
    transferCost,
    totalMonthlyCost: paasCompute + storageCost + transferCost,
    notes: 'Managed runtime, scales one instance at a time without OS management.',
  };

  // 5. SaaS
  const saasCompute = workload.users * RATE_CARD.saas.pricePerUserPerMonth;
  const saasRow: CostBreakdownRow = {
    id: 'saas',
    option: RATE_CARD.saas.label,
    serviceModel: 'SaaS',
    detail: `${workload.users.toLocaleString('en-IN')} users × ₹${RATE_CARD.saas.pricePerUserPerMonth}/user/mo`,
    computeCost: saasCompute,
    storageCost: 0,
    transferCost: 0,
    totalMonthlyCost: saasCompute,
    notes: 'Unlimited capacity; storage and transfer bundled in subscription.',
  };

  // 6. On-premise (= VM Large)
  const peakRps = Math.max(...workload.trafficCurve, 0);
  const onPremServers = calculateInstancesNeeded(peakRps, RATE_CARD.onPremise.capacityRps);
  const onPremAmortized =
    (RATE_CARD.onPremise.oneTimeCost / SYSTEM_PARAMETERS.ON_PREM_AMORTIZATION_MONTHS) *
    onPremServers;
  const onPremPower = RATE_CARD.onPremise.monthlyPowerAndUpkeep * onPremServers;
  const onPremCompute = onPremAmortized + onPremPower;
  const onPremRow: CostBreakdownRow = {
    id: 'on-premise',
    option: RATE_CARD.onPremise.label,
    serviceModel: 'On-Premise',
    detail: `${onPremServers} server(s) · ₹2.4L/36 mo + ₹3k/mo upkeep each`,
    computeCost: onPremCompute,
    storageCost,
    transferCost: 0,
    totalMonthlyCost: onPremCompute + storageCost,
    notes: 'Amortized hardware over 36 months + power/upkeep; campus LAN (₹0 cloud egress).',
  };

  const costComparison: CostBreakdownRow[] = [
    onDemandIaasRow,
    reservedIaasRow,
    mixedPlanRow,
    paasRow,
    saasRow,
    onPremRow,
  ];

  // Cheapest cloud option (excluding on-premise)
  const cloudOptions = costComparison.filter((r) => r.id !== 'on-premise');
  const cheapestOption = [...cloudOptions].sort(
    (a, b) => a.totalMonthlyCost - b.totalMonthlyCost,
  )[0];

  const elasticity = simulateElasticity(
    workload.trafficCurve,
    selectedVm.capacityRps,
    selectedVm.pricePerHour,
    selectedVm.id,
    selectedVm.label,
  );

  const breakEven = calculateBreakEven(
    peakRps,
    storageCost,
    cheapestOption.option,
    cheapestOption.totalMonthlyCost,
    onDemandIaasRow.totalMonthlyCost,
  );

  const recommendation = recommendArchitecture(workload);

  return {
    workload,
    selectedVmSize,
    systemParameters: {
      targetUtilisation: SYSTEM_PARAMETERS.TARGET_UTILISATION,
      minInstances: SYSTEM_PARAMETERS.MIN_INSTANCES,
      scaleUpDelayHours: SYSTEM_PARAMETERS.SCALE_UP_DELAY_HOURS,
      daysPerMonth: SYSTEM_PARAMETERS.DAYS_PER_MONTH,
      hoursPerMonth: SYSTEM_PARAMETERS.HOURS_PER_MONTH,
    },
    recommendation,
    costComparison,
    iaasSizeComparison,
    cheapestOption,
    mixedPlan,
    elasticity,
    breakEven,
  };
}
