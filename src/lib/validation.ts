import { z } from 'zod';

export const vmSizeSchema = z.enum(['small', 'medium', 'large']);

export const workloadSchema = z.object({
  name: z.string().trim().max(100).optional(),
  description: z.string().trim().max(500).optional(),
  users: z.coerce
    .number()
    .int('Users must be a whole number')
    .min(1, 'At least 1 user is required')
    .max(10_000_000, 'Users exceeds maximum limit (10,000,000)'),
  trafficCurve: z
    .array(
      z.coerce
        .number()
        .min(0, 'Traffic (req/s) cannot be negative')
        .max(100_000, 'Traffic (req/s) exceeds maximum limit (100,000)'),
    )
    .length(24, 'Traffic curve must contain exactly 24 hourly values (hours 0 to 23)'),
  storageGb: z.coerce
    .number()
    .min(0, 'Storage cannot be negative')
    .max(1_000_000, 'Storage exceeds maximum limit (1,000,000 GB)'),
  dataOutGb: z.coerce
    .number()
    .min(0, 'Data transfer out cannot be negative')
    .max(1_000_000, 'Data transfer out exceeds maximum limit (1,000,000 GB)'),
  needsOsControl: z.boolean(),
  dataMustStayOnCampus: z.boolean(),
});

export const estimateRequestSchema = workloadSchema.extend({
  preferredVmSize: vmSizeSchema.optional(),
});

export const saveScenarioSchema = z.object({
  name: z.string().trim().min(2, 'Scenario name must be at least 2 characters').max(100),
  description: z.string().trim().max(500).optional(),
  workload: workloadSchema,
  preferredVmSize: vmSizeSchema.optional(),
});
