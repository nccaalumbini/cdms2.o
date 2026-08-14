import { AppProviders } from './providers.jsx';
import { AppRoutes } from './routes.jsx';
import { ErrorBoundary } from '../components/common/ErrorBoundary.jsx';

export function App() {
  return (
    <AppProviders>
      <ErrorBoundary>
        <AppRoutes />
      </ErrorBoundary>
    </AppProviders>
  );
}
