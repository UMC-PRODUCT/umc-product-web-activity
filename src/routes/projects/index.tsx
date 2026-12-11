import { createFileRoute } from '@tanstack/react-router';

import GisuProjectsPage from '../-projects/GisuProjectsPage';

export const Route = createFileRoute('/projects/')({
  component: GisuProjectsPage,
});
