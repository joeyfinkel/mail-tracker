import { AccountFilter } from '../../-components/account-filter';
import { ErrorState } from '../../-components/error-state';
import { LoadingState } from '../../-components/loading-state';

import { createResourceConfig, createResourceLayout } from '../../-utils/layout';
import { SearchForm } from './form';
import { SearchResultsList } from './results-list';

const SearchPage = Object.assign(
  createResourceLayout({
    resource: 'search',
    name: 'SearchPage',
    title: 'Search',
    description:
      'Find conversations and tracked emails by person, subject or date. Full message text is never stored, so it is not searched.',
    filters: <AccountFilter />,
  }),
  { Error: ErrorState, Loading: LoadingState },
);

export const searchConfig = createResourceConfig.forResource('search', {
  component: (
    <SearchPage>
      <SearchForm />
      <SearchResultsList />
    </SearchPage>
  ),
  pendingComponent: (
    <SearchPage>
      <SearchForm />
      <SearchPage.Loading />
    </SearchPage>
  ),
  errorComponent: (
    <SearchPage>
      <SearchForm />
      <SearchPage.Error />
    </SearchPage>
  ),
});
