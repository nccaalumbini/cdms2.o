import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Box, Chip, TextField, MenuItem, Stack, Typography, Paper, List, ListItem, ListItemText, Button } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { PageHeader } from '../../components/common/PageHeader.jsx';
import { DataTable } from '../../components/common/DataTable.jsx';
import { useImportPreview, useImportErrors } from './useImports.js';

const ROW_STATUSES = ['VALID', 'WARNING', 'ERROR', 'IMPORTED', 'SKIPPED', 'NEEDS_REVIEW', 'DUPLICATE'];
const DUPLICATE_STATUSES = ['NEW', 'UPDATE_EXISTING', 'POSSIBLE_DUPLICATE', 'EXACT_DUPLICATE', 'INVALID'];

const STATUS_COLOR = {
  VALID: 'success',
  IMPORTED: 'success',
  WARNING: 'warning',
  NEEDS_REVIEW: 'warning',
  DUPLICATE: 'warning',
  ERROR: 'error',
  SKIPPED: 'default',
};

const COLUMNS = [
  { key: 'rowNo', header: 'Row' },
  { key: 'status', header: 'Status', render: (row) => <Chip size="small" color={STATUS_COLOR[row.status] ?? 'default'} label={row.status} /> },
  { key: 'duplicateStatus', header: 'Duplicate Status' },
  { key: 'errorMessage', header: 'Error' },
  { key: 'name', header: 'Name', render: (row) => row.normalizedData?.member?.fullName ?? '—' },
];

export function ImportPreviewPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [status, setStatus] = useState('');
  const [duplicateStatus, setDuplicateStatus] = useState('');

  const { data, isLoading, isError, error } = useImportPreview(id, {
    page,
    pageSize,
    status: status || undefined,
    duplicateStatus: duplicateStatus || undefined,
  });
  const { data: errorsRes } = useImportErrors(id, { page: 1, pageSize: 50 });

  const fieldReviewItems = errorsRes?.data?.fieldReviewItems ?? [];

  return (
    <>
      <PageHeader
        title="Import Preview"
        subtitle="Row-by-row staging results — nothing here is committed to member records yet."
        actions={
          <Button startIcon={<ArrowBackIcon />} onClick={() => navigate(`/imports/${id}`)}>
            Back to Batch
          </Button>
        }
      />
      <Stack direction="row" spacing={2} sx={{ mb: 2 }}>
        <TextField
          select
          label="Row Status"
          size="small"
          sx={{ minWidth: 180 }}
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
        >
          <MenuItem value="">All</MenuItem>
          {ROW_STATUSES.map((s) => (
            <MenuItem key={s} value={s}>
              {s}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          select
          label="Duplicate Status"
          size="small"
          sx={{ minWidth: 200 }}
          value={duplicateStatus}
          onChange={(e) => {
            setDuplicateStatus(e.target.value);
            setPage(1);
          }}
        >
          <MenuItem value="">All</MenuItem>
          {DUPLICATE_STATUSES.map((s) => (
            <MenuItem key={s} value={s}>
              {s}
            </MenuItem>
          ))}
        </TextField>
      </Stack>
      <DataTable
        columns={COLUMNS}
        rows={data?.data ?? []}
        isLoading={isLoading}
        isError={isError}
        errorMessage={error?.message}
        page={page}
        pageSize={pageSize}
        total={data?.meta?.total ?? 0}
        onPageChange={setPage}
        onPageSizeChange={(size) => {
          setPageSize(size);
          setPage(1);
        }}
        getRowKey={(row) => row.id}
      />

      <Box sx={{ mt: 4 }}>
        <Typography variant="subtitle1" sx={{ mb: 1 }}>
          Fields Needing Review
        </Typography>
        <Paper variant="outlined">
          {fieldReviewItems.length === 0 ? (
            <Typography variant="body2" color="text.secondary" sx={{ p: 2 }}>
              No unresolved fields flagged for review.
            </Typography>
          ) : (
            <List dense disablePadding>
              {fieldReviewItems.map((item) => (
                <ListItem key={item.resolution_id} divider>
                  <ListItemText
                    primary={`Row ${item.row_no} — ${item.field_name}`}
                    secondary={`Raw: "${item.raw_value}" · ${item.resolution_method} / ${item.confidence}`}
                  />
                </ListItem>
              ))}
            </List>
          )}
        </Paper>
      </Box>
    </>
  );
}
