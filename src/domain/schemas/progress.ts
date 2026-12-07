import { z } from 'zod';

export const ProtocolProgressV1Schema = z.object({
  seenSteps: z.array(z.number().int().nonnegative()),
  completed: z.boolean(),
  lastStepIndex: z.number().int().nonnegative().optional(),
  updatedAt: z.string(),
});

export const ProgressV1Schema = z.object({
  version: z.literal(1),
  lastProtocolId: z.string().optional(),
  protocols: z.record(z.string(), ProtocolProgressV1Schema),
});

export type ProtocolProgressV1 = z.infer<typeof ProtocolProgressV1Schema>;
export type ProgressV1 = z.infer<typeof ProgressV1Schema>;

export const DEFAULT_PROGRESS: ProgressV1 = {
  version: 1,
  protocols: {},
};
