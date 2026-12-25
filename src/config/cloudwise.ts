/**
 * CloudWise — Single Source of Truth Configuration
 * ABES Engineering College · Cloud Hackathon 2026 (Problem 2)
 *
 * Every system parameter and ABES Cloud rate card value from Page 1 lives here.
 * To modify any parameter (for example during the viva), edit this single file.
 */

export const PROBLEM_META = {
  problemNumber: 2,
  projectName: 'CloudWise',
  course: 'Fundamental Cloud Computing (25VA302)',
  defaultRollNo: '2500320101277', // Override via ROLL_NO env variable
} as const;

export const SYSTEM_PARAMETERS = {
  /** Target utilisation per instance (0.70 = 70%) */
  TARGET_UTILISATION: 0.7,
  /** Minimum number of running instances at every hour */
  MIN_INSTANCES: 1,
  /** Delay before a newly scaled-up instance serves traffic (hours) */
  SCALE_UP_DELAY_HOURS: 1,
  /** Hours in one simulated day */
  HOURS_PER_DAY: 24,
  /** Days in one billing month */
  DAYS_PER_MONTH: 30,
  /** Total hours in one billing month (30 × 24 = 720) */
  HOURS_PER_MONTH: 720,
  /** Reserved IaaS discount fraction (0.40 = 40% off) */
  RESERVED_DISCOUNT: 0.4,
  /** On-premise hardware amortization period in months */
  ON_PREM_AMORTIZATION_MONTHS: 36,
  /** Break-even chart horizon in months */
  BREAK_EVEN_MONTHS: 60,
} as const;

export type VmSizeId = 'small' | 'medium' | 'large';

export interface VmOption {
  id: VmSizeId;
  label: string;
  vcpu: number;
  ramGb: number;
  pricePerHour: number;
  capacityRps: number;
}

export const RATE_CARD = {
  currency: '₹',
  iaasVms: {
    small: {
      id: 'small',
      label: 'IaaS VM Small',
      vcpu: 2,
      ramGb: 4,
      pricePerHour: 4,
      capacityRps: 100,
    },
    medium: {
      id: 'medium',
      label: 'IaaS VM Medium',
      vcpu: 4,
      ramGb: 8,
      pricePerHour: 8,
      capacityRps: 200,
    },
    large: {
      id: 'large',
      label: 'IaaS VM Large',
      vcpu: 8,
      ramGb: 16,
      pricePerHour: 16,
      capacityRps: 400,
    },
  } as Record<VmSizeId, VmOption>,
  paas: {
    label: 'PaaS App Instance',
    pricePerHour: 6,
    capacityRps: 150,
  },
  saas: {
    label: 'SaaS Subscription',
    pricePerUserPerMonth: 150,
  },
  onPremise: {
    label: 'On-Premise Server (= VM Large)',
    oneTimeCost: 240_000,
    amortizationMonths: 36,
    monthlyPowerAndUpkeep: 3_000,
    capacityRps: 400,
  },
  storagePerGbMonth: 2,
  dataTransferOutPerGb: 5,
} as const;

export interface TrafficTemplate {
  id: string;
  name: string;
  description: string;
  users: number;
  storageGb: number;
  dataOutGb: number;
  needsOsControl: boolean;
  dataMustStayOnCampus: boolean;
  trafficCurve: number[];
}

/** Built-in 24-hour workload templates (req/s for hours 00:00 through 23:00) */
export const WORKLOAD_TEMPLATES: TrafficTemplate[] = [
  {
    id: 'college-erp',
    name: 'College ERP',
    description: 'Academic portal with morning attendance, lab peaks, and quiet nights.',
    users: 1200,
    storageGb: 500,
    dataOutGb: 300,
    needsOsControl: false,
    dataMustStayOnCampus: true,
    trafficCurve: [
      10, 8, 6, 5, 8, 15, 35, 80, 190, 260, 240, 210,
      160, 220, 250, 230, 170, 95, 65, 50, 40, 30, 20, 12,
    ],
  },
  {
    id: 'food-delivery',
    name: 'Food Delivery',
    description: 'Sharp lunch (12–2 PM) and dinner (7–10 PM) spikes for a campus startup.',
    users: 450,
    storageGb: 200,
    dataOutGb: 600,
    needsOsControl: false,
    dataMustStayOnCampus: false,
    trafficCurve: [
      45, 25, 15, 10, 8, 12, 25, 55, 75, 85, 130, 290,
      410, 360, 180, 120, 140, 210, 390, 520, 460, 310, 170, 85,
    ],
  },
  {
    id: 'custom-ml-backend',
    name: 'Custom ML Backend',
    description: 'GPU/Linux-tuned API requiring OS-level packages and steady enterprise load.',
    users: 180,
    storageGb: 1200,
    dataOutGb: 850,
    needsOsControl: true,
    dataMustStayOnCampus: false,
    trafficCurve: [
      120, 115, 110, 110, 115, 130, 160, 200, 260, 310, 340, 330,
      300, 320, 350, 340, 300, 250, 210, 190, 170, 155, 140, 130,
    ],
  },
  {
    id: 'startup-crm',
    name: 'Startup CRM',
    description: 'Small team collaboration tool with low traffic and simple user seats.',
    users: 35,
    storageGb: 80,
    dataOutGb: 60,
    needsOsControl: false,
    dataMustStayOnCampus: false,
    trafficCurve: [
      2, 2, 2, 2, 2, 4, 8, 15, 28, 36, 40, 34,
      25, 32, 38, 35, 28, 18, 12, 8, 6, 4, 3, 2,
    ],
  },
  {
    id: 'flash-sale',
    name: 'E-Commerce Flash Sale',
    description: 'Massive sudden burst testing auto-scaling delay and SLA breaches.',
    users: 800,
    storageGb: 350,
    dataOutGb: 1500,
    needsOsControl: false,
    dataMustStayOnCampus: false,
    trafficCurve: [
      30, 20, 18, 15, 15, 20, 35, 60, 120, 480, 620, 420,
      210, 150, 130, 160, 240, 380, 560, 600, 340, 180, 90, 45,
    ],
  },
];

export const DEFAULT_WORKLOAD: TrafficTemplate = WORKLOAD_TEMPLATES[1]; // Food Delivery
