import { useState } from 'react';
import {
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Stack,
  Alert,
  Typography,
  Box,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { useForm, Controller } from 'react-hook-form';
import { PageHeader } from '../../components/common/PageHeader.jsx';
import { DataTable } from '../../components/common/DataTable.jsx';
import { useNccBatches, useNccDivisions, useNccRanks, useNccTrainingSchools } from './useNcc.js';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { nccApi } from '../../services/api/ncc.js';

const BATCH_COLUMNS = [
  { key: 'name', header: 'Batch' },
  { key: 'code', header: 'Code' },
  { key: 'batchNumber', header: 'Number' },
];

function CreateBatchDialog({ open, onClose }) {
  const queryClient = useQueryClient();
  const create = useMutation({
    mutationFn: nccApi.createBatch,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['ncc', 'batches'] }),
  });
  const { control, handleSubmit, reset } = useForm({ defaultValues: { code: '', name: '', batchNumber: '' } });

  const onSubmit = (values) => {
    create.mutate(
      { code: values.code, name: values.name, batchNumber: values.batchNumber || undefined },
      {
        onSuccess: () => {
          reset();
          onClose();
        },
      }
    );
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <form onSubmit={handleSubmit(onSubmit)}>
        <DialogTitle>Add NCC Batch</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            {create.isError && <Alert severity="error">{create.error.message}</Alert>}
            <Controller
              name="code"
              control={control}
              render={({ field }) => <TextField {...field} label="Code" required fullWidth />}
            />
            <Controller
              name="name"
              control={control}
              render={({ field }) => <TextField {...field} label="Name" required fullWidth />}
            />
            <Controller
              name="batchNumber"
              control={control}
              render={({ field }) => <TextField {...field} label="Batch Number" fullWidth />}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="contained" disabled={create.isPending}>
            {create.isPending ? 'Saving…' : 'Save'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}

function ReadOnlyList({ title, items }) {
  return (
    <Box sx={{ mb: 3 }}>
      <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 1 }}>
        {title}
      </Typography>
      <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
        {items.map((item) => (
          <Box
            key={item.id}
            sx={{ px: 1.5, py: 0.5, border: 1, borderColor: 'divider', borderRadius: 1, fontSize: 14 }}
          >
            {item.name_en}
          </Box>
        ))}
      </Stack>
    </Box>
  );
}

export function NccPage() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const { data: batchesRes, isLoading, isError, error } = useNccBatches();
  const { data: divisionsRes } = useNccDivisions();
  const { data: ranksRes } = useNccRanks();
  const { data: schoolsRes } = useNccTrainingSchools();
  const rows = batchesRes?.data ?? [];

  return (
    <>
      <PageHeader
        title="NCC"
        subtitle="Batches, divisions, ranks, and training schools"
        actions={
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => setDialogOpen(true)}>
            Add Batch
          </Button>
        }
      />
      <ReadOnlyList title="Divisions" items={divisionsRes?.data ?? []} />
      <ReadOnlyList title="Ranks" items={ranksRes?.data ?? []} />
      <ReadOnlyList title="Training Schools" items={schoolsRes?.data ?? []} />
      <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 1 }}>
        Batches
      </Typography>
      <DataTable
        columns={BATCH_COLUMNS}
        rows={rows}
        isLoading={isLoading}
        isError={isError}
        errorMessage={error?.message}
        page={1}
        pageSize={rows.length || 1}
        total={rows.length}
        onPageChange={() => {}}
        onPageSizeChange={() => {}}
        getRowKey={(row) => row.id}
      />
      <CreateBatchDialog open={dialogOpen} onClose={() => setDialogOpen(false)} />
    </>
  );
}
