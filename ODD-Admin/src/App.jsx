import AppProviders from './context/AppProviders.jsx';
import AppLayout from './components/layout/AppLayout.jsx';
import DropFormProvider from './components/drops/DropFormProvider.jsx';
import EmptyState from './components/common/EmptyState.jsx';
import Button from './components/common/Button.jsx';
import { matchPath, useRoute } from './lib/router.js';
import Dashboard from './pages/Dashboard.jsx';
import Drops from './pages/Drops.jsx';
import DropDetails from './pages/DropDetails.jsx';
import Products from './pages/Products.jsx';
import Recommendations from './pages/Recommendations.jsx';
import Activity from './pages/Activity.jsx';
import Settings from './pages/Settings.jsx';

function NotFound() {
  return (
    <EmptyState
      mood="search"
      title="This page doesn’t exist"
      body="The link may be old, or the page moved."
      action={<Button to="/" variant="accent" iconAfter="arrow-right">Back to dashboard</Button>}
    />
  );
}

function Routes() {
  const { path, query } = useRoute();
  const dropParams = matchPath('/drops/:id', path);

  let page;
  if (path === '/') page = <Dashboard />;
  else if (path === '/drops') page = <Drops />;
  else if (dropParams) page = <DropDetails id={Number(dropParams.id)} query={query} />;
  else if (path === '/products') page = <Products />;
  else if (path === '/recommendations') page = <Recommendations />;
  else if (path === '/activity') page = <Activity />;
  else if (path === '/settings') page = <Settings />;
  else page = <NotFound />;

  return <AppLayout path={path}>{page}</AppLayout>;
}

export default function App() {
  return (
    <AppProviders>
      <DropFormProvider>
        <Routes />
      </DropFormProvider>
    </AppProviders>
  );
}
