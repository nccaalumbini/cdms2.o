import { Box, Grid, Typography, Chip, Stack, CircularProgress, Divider } from '@mui/material';
import { useMemberProfileExtras } from './useMemberProfile.js';

function Field({ label, value }) {
  return (
    <Box>
      <Typography variant="caption" color="text.secondary" display="block">
        {label}
      </Typography>
      <Typography variant="body2">{value ?? '—'}</Typography>
    </Box>
  );
}

function ChipGroup({ label, items }) {
  return (
    <Box>
      <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 0.5 }}>
        {label}
      </Typography>
      {items.length === 0 ? (
        <Typography variant="body2" color="text.secondary">
          None recorded
        </Typography>
      ) : (
        <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap>
          {items.map((item) => (
            <Chip key={item.id} size="small" label={item.nameEn} />
          ))}
        </Stack>
      )}
    </Box>
  );
}

export function ProfileTab({ publicId }) {
  const { data: extrasRes, isLoading } = useMemberProfileExtras(publicId);

  if (isLoading) {
    return (
      <Box sx={{ py: 4, textAlign: 'center' }}>
        <CircularProgress size={24} />
      </Box>
    );
  }

  const extras = extrasRes?.data;
  if (!extras) return null;

  return (
    <Stack spacing={3} maxWidth={720}>
      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 6 }}>
          <Field label="Life Status" value={extras.lifeStatus?.nameEn} />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <Field label="Education" value={extras.educationLevel?.nameEn} />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <Field label="NCCAA Membership" value={extras.association?.membershipStatus} />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <Field label="Affiliation Level" value={extras.association?.associationLevel?.nameEn} />
        </Grid>
      </Grid>
      <Divider />
      <ChipGroup label="Future Plans" items={extras.futurePlans} />
      <ChipGroup label="Training Impact" items={extras.trainingImpacts} />
      <ChipGroup label="Contact Preferences" items={extras.contactPreferences} />
    </Stack>
  );
}
