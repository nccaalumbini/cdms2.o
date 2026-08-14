import { Routes, Route } from 'react-router-dom';
import { MainLayout } from '../layouts/MainLayout.jsx';
import { DashboardPage } from '../features/dashboard/DashboardPage.jsx';
import { MembersPage } from '../features/members/MembersPage.jsx';
import { MemberDetailPage } from '../features/members/MemberDetailPage.jsx';
import { NccPage } from '../features/ncc/NccPage.jsx';
import { OrganizationsPage } from '../features/organizations/OrganizationsPage.jsx';
import { ImportsPage } from '../features/imports/ImportsPage.jsx';
import { NewImportPage } from '../features/imports/NewImportPage.jsx';
import { ImportDetailPage } from '../features/imports/ImportDetailPage.jsx';
import { ImportPreviewPage } from '../features/imports/ImportPreviewPage.jsx';
import { NotFoundPage } from '../features/errors/NotFoundPage.jsx';

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/members" element={<MembersPage />} />
        <Route path="/members/:publicId" element={<MemberDetailPage />} />
        <Route path="/ncc" element={<NccPage />} />
        <Route path="/organizations" element={<OrganizationsPage />} />
        <Route path="/imports" element={<ImportsPage />} />
        <Route path="/imports/new" element={<NewImportPage />} />
        <Route path="/imports/:id" element={<ImportDetailPage />} />
        <Route path="/imports/:id/preview" element={<ImportPreviewPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
