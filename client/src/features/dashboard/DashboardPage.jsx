import { Stack, Grid, Paper, Typography } from '@mui/material';
import { PageHeader } from '../../components/common/PageHeader.jsx';
import { StatCard } from '../../components/common/StatCard.jsx';
import { HorizontalBarChart } from '../../components/common/HorizontalBarChart.jsx';
import {
  useDashboardOverview,
  useDashboardGeography,
  useDashboardNcc,
  useDashboardDemographics,
} from './useDashboard.js';

function ChartCard({ title, children }) {
  return (
    <Paper variant="outlined" sx={{ p: 2, height: '100%' }}>
      <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 2 }}>
        {title}
      </Typography>
      {children}
    </Paper>
  );
}

export function DashboardPage() {
  const { data: overviewRes, isLoading: overviewLoading } = useDashboardOverview();
  const { data: geoRes } = useDashboardGeography();
  const { data: nccRes } = useDashboardNcc();
  const { data: demoRes } = useDashboardDemographics();

  const overview = overviewRes?.data;
  const geo = geoRes?.data;
  const ncc = nccRes?.data;
  const demo = demoRes?.data;

  const provinceData = (geo?.byProvince ?? []).map((r) => ({ label: r.name_en, value: r.count }));
  const districtData = (geo?.topDistricts ?? []).slice(0, 10).map((r) => ({ label: r.name_en, value: r.count }));
  const batchData = (ncc?.byBatch ?? []).map((r) => ({ label: r.name, value: r.count }));
  const rankData = (ncc?.byRank ?? []).map((r) => ({ label: r.name_en, value: r.count }));
  const divisionData = (ncc?.byDivision ?? []).map((r) => ({ label: r.name_en, value: r.count }));
  const genderData = (demo?.byGender ?? []).map((r) => ({ label: r.name_en, value: r.count }));
  const skillsData = (demo?.topSkills ?? []).map((r) => ({ label: r.name_en, value: r.count }));
  const statusData = (overview?.byStatus ?? []).map((r) => ({ label: r.status, value: r.count }));

  return (
    <>
      <PageHeader title="Dashboard" subtitle="NCCAA Nepal overview" />
      <Stack direction="row" spacing={2} sx={{ mb: 3 }}>
        <StatCard label="Total Members" value={overview?.totalMembers ?? 0} isLoading={overviewLoading} />
      </Stack>
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, md: 6 }}>
          <ChartCard title="Members by Status">
            <HorizontalBarChart data={statusData} />
          </ChartCard>
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <ChartCard title="Members by Gender">
            <HorizontalBarChart data={genderData} />
          </ChartCard>
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <ChartCard title="Members by Province">
            <HorizontalBarChart data={provinceData} />
          </ChartCard>
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <ChartCard title="Top Districts">
            <HorizontalBarChart data={districtData} />
          </ChartCard>
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <ChartCard title="NCC Batch Distribution">
            <HorizontalBarChart data={batchData} />
          </ChartCard>
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <ChartCard title="NCC Rank Distribution">
            <HorizontalBarChart data={rankData} />
          </ChartCard>
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <ChartCard title="NCC Division Distribution">
            <HorizontalBarChart data={divisionData} />
          </ChartCard>
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <ChartCard title="Top Skills">
            <HorizontalBarChart data={skillsData} />
          </ChartCard>
        </Grid>
      </Grid>
    </>
  );
}
