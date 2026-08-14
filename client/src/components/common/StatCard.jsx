import { Paper, Typography, Stack } from '@mui/material';

export function StatCard({ label, value, isLoading }) {
  return (
    <Paper variant="outlined" sx={{ p: 2, minWidth: 180 }}>
      <Stack spacing={0.5}>
        <Typography variant="body2" color="text.secondary">
          {label}
        </Typography>
        <Typography variant="h4" fontWeight={600}>
          {isLoading ? '—' : value}
        </Typography>
      </Stack>
    </Paper>
  );
}
