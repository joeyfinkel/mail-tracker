import { Button } from '@mail-tracker/ui/button';

type LoadMoreProps = {
  hasNextPage: boolean;
  isLoading: boolean;
  onLoadMore: () => void;
};

export function LoadMore({ hasNextPage, isLoading, onLoadMore }: LoadMoreProps) {
  if (!hasNextPage) {
    return null;
  }

  return (
    <div className="text-center">
      <Button disabled={isLoading} onClick={onLoadMore} variant="outline">
        {isLoading ? 'Loading…' : 'Load more'}
      </Button>
    </div>
  );
}
