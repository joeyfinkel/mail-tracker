import type { LoginErrorReason } from '../-utils/login-error';

const messages: Record<LoginErrorReason, string> = {
  'login-failed': 'Google sign-in did not finish. Please try again.',
  'not-owner': 'That Google account does not own this Inkling. Try a different account.',
};

export function LoginError({ reason }: { reason: LoginErrorReason }) {
  return (
    <p className="mx-auto mt-6 max-w-md rounded-lg bg-white p-3 text-sm font-semibold text-red-700" role="alert">
      {messages[reason]}
    </p>
  );
}
