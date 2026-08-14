import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Box, Tabs, Tab, CircularProgress, Alert, Button } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { PageHeader } from '../../components/common/PageHeader.jsx';
import { useMember } from './useMembers.js';
import { MemberOverviewTab } from './MemberOverviewTab.jsx';
import { NccProfileTab } from '../ncc/NccProfileTab.jsx';
import { SkillsTab } from '../skills/SkillsTab.jsx';
import { OrganizationsTab } from '../organizations/OrganizationsTab.jsx';
import { ActivitiesTab } from '../activities/ActivitiesTab.jsx';
import { EmergencyTab } from '../emergency/EmergencyTab.jsx';
import { AddressesTab } from './AddressesTab.jsx';
import { ProfileTab } from './ProfileTab.jsx';

const TABS = [
  'Overview',
  'NCC Profile',
  'Skills',
  'Organizations',
  'Activities',
  'Emergency Readiness',
  'Addresses',
  'Profile & Community',
];

export function MemberDetailPage() {
  const { publicId } = useParams();
  const navigate = useNavigate();
  const [tab, setTab] = useState(0);
  const { data: memberRes, isLoading, isError, error } = useMember(publicId);

  if (isLoading) {
    return (
      <Box sx={{ py: 6, textAlign: 'center' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (isError) {
    return <Alert severity="error">{error?.message || 'Failed to load member.'}</Alert>;
  }

  const member = memberRes.data;

  return (
    <>
      <PageHeader
        title={member.fullName}
        subtitle={member.primaryEmail || member.primaryPhone || 'Member profile'}
        actions={
          <Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/members')}>
            Back to Members
          </Button>
        }
      />
      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 3, borderBottom: 1, borderColor: 'divider' }}>
        {TABS.map((label) => (
          <Tab key={label} label={label} />
        ))}
      </Tabs>
      {tab === 0 && <MemberOverviewTab publicId={publicId} member={member} />}
      {tab === 1 && <NccProfileTab publicId={publicId} />}
      {tab === 2 && <SkillsTab publicId={publicId} />}
      {tab === 3 && <OrganizationsTab publicId={publicId} />}
      {tab === 4 && <ActivitiesTab publicId={publicId} />}
      {tab === 5 && <EmergencyTab publicId={publicId} />}
      {tab === 6 && <AddressesTab publicId={publicId} />}
      {tab === 7 && <ProfileTab publicId={publicId} />}
    </>
  );
}
