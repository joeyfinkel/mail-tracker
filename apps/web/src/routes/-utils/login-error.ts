import { z } from 'zod';

const loginErrorReason = z.enum(['login-failed', 'not-owner']);

export type LoginErrorReason = z.infer<typeof loginErrorReason>;

export const landingSearchSchema = z.object({
  error: loginErrorReason.optional().catch(undefined),
});
