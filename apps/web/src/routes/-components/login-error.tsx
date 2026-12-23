import type { LoginErrorReason } from '../-utils/login-error';

const messages: Record<LoginErrorReason, string> = {
  'login-failed': 'Google sign-in did not finish. Please try again.',
  'not-owner': 'That Google account does not own this mail tracker. Try a different account.',
};

export function LoginError({ reason }: { reason: LoginErrorReason }) {
  return (
    <p className="rounded-lg border border-destructive/40 p-3 text-sm text-destructive" role="alert">
      {messages[reason]}
    </p>
  );
}
