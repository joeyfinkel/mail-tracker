import { Button } from '@mail-tracker/ui/button';
import { useQueryErrorResetBoundary } from '@tanstack/react-query';
import { useRouter } from '@tanstack/react-router';

export function ErrorState() {
  const router = useRouter();
  const { reset } = useQueryErrorResetBoundary();

  function retry() {
    reset();
    void router.invalidate();
  }

  return (
    <div className="rounded-xl border bg-background p-10 text-center" role="alert">
      <p className="font-medium">This page could not load.</p>
      <Button className="mt-4" onClick={retry} variant="outline">
        Try again
      </Button>
    </div>
  );
}
