import { useParams, useNavigate } from 'react-router-dom';
import { Box, Grid, Paper, Typography, Chip, Stack, Button, CircularProgress, Alert } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { PageHeader } from '../../components/common/PageHeader.jsx';
import { useImportBatch, useCommitImport, useCancelImport } from './useImports.js';

const IN_PROGRESS_STATUSES = new Set(['UPLOADED', 'PARSING', 'VALIDATING', 'COMMITTING']);

function Stat({ label, value }) {
  return (
    <Paper variant="outlined" sx={{ p: 2, textAlign: 'center' }}>
      <Typography variant="h6">{value}</Typography>
      <Typography variant="caption" color="text.secondary">
        {label}
      </Typography>
    </Paper>
  );
}

export function ImportDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data, isLoading, isError, error } = useImportBatch(id, {
    refetchInterval: (query) => (IN_PROGRESS_STATUSES.has(query.state.data?.data?.status) ? 1500 : false),
  });
  const commit = useCommitImport(id);
  const cancel = useCancelImport(id);

  if (isLoading) {
    return (
      <Box sx={{ py: 6, textAlign: 'center' }}>
        <CircularProgress />
      </Box>
    );
  }
  if (isError) {
    return <Alert severity="error">{error?.message || 'Failed to load import batch.'}</Alert>;
  }

  const batch = data.data;
  const canCommit = batch.status === 'READY_FOR_REVIEW';
  const canCancel = batch.status !== 'COMPLETED' && batch.status !== 'CANCELLED';

  return (
    <>
      <PageHeader
        title={batch.fileName}
        subtitle={`Import batch ${batch.id}`}
        actions={
          <Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/imports')}>
            Back to Imports
          </Button>
        }
      />
      {commit.isError && <Alert severity="error" sx={{ mb: 2 }}>{commit.error.message}</Alert>}
      {cancel.isError && <Alert severity="error" sx={{ mb: 2 }}>{cancel.error.message}</Alert>}
      <Stack direction="row" spacing={1} sx={{ mb: 3 }} alignItems="center">
        <Chip label={batch.status} color={batch.status === 'COMPLETED' ? 'success' : batch.status === 'ERROR' ? 'error' : 'default'} />
        {batch.completedAt && (
          <Typography variant="body2" color="text.secondary">
            Completed {new Date(batch.completedAt).toLocaleString()}
          </Typography>
        )}
      </Stack>
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid size={{ xs: 6, sm: 3 }}>
          <Stat label="Total Rows" value={batch.totalRows} />
        </Grid>
        <Grid size={{ xs: 6, sm: 3 }}>
          <Stat label="Valid" value={batch.validRows} />
        </Grid>
        <Grid size={{ xs: 6, sm: 3 }}>
          <Stat label="Needs Review" value={batch.warningRows} />
        </Grid>
        <Grid size={{ xs: 6, sm: 3 }}>
          <Stat label="Errors" value={batch.errorRows} />
        </Grid>
        <Grid size={{ xs: 6, sm: 3 }}>
          <Stat label="Inserted" value={batch.insertedRows} />
        </Grid>
        <Grid size={{ xs: 6, sm: 3 }}>
          <Stat label="Updated" value={batch.updatedRows} />
        </Grid>
        <Grid size={{ xs: 6, sm: 3 }}>
          <Stat label="Skipped" value={batch.skippedRows} />
        </Grid>
        <Grid size={{ xs: 6, sm: 3 }}>
          <Stat label="Duplicates" value={batch.duplicateRows} />
        </Grid>
      </Grid>
      <Stack direction="row" spacing={2}>
        <Button variant="outlined" onClick={() => navigate(`/imports/${id}/preview`)}>
          Review Rows
        </Button>
        <Button variant="contained" disabled={!canCommit || commit.isPending} onClick={() => commit.mutate()}>
          {commit.isPending ? 'Committing…' : 'Commit to Member Records'}
        </Button>
        <Button variant="outlined" color="error" disabled={!canCancel || cancel.isPending} onClick={() => cancel.mutate()}>
          Cancel Batch
        </Button>
      </Stack>
    </>
  );
}
