import { useState } from 'react';
import { Button, Dialog, DialogTitle, DialogContent, DialogActions, TextField, Stack, Alert } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { useForm, Controller } from 'react-hook-form';
import { PageHeader } from '../../components/common/PageHeader.jsx';
import { DataTable } from '../../components/common/DataTable.jsx';
import { useAllOrganizations, useCreateOrganization } from './useMemberOrganizations.js';

const COLUMNS = [
  { key: 'name_en', header: 'Name' },
  { key: 'name_ne', header: 'Name (Nepali)' },
  { key: 'status', header: 'Status' },
];

function CreateOrganizationDialog({ open, onClose }) {
  const create = useCreateOrganization();
  const { control, handleSubmit, reset } = useForm({ defaultValues: { nameEn: '', nameNe: '' } });

  const onSubmit = (values) => {
    create.mutate(
      { nameEn: values.nameEn, nameNe: values.nameNe || undefined },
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
        <DialogTitle>Add Organization</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            {create.isError && <Alert severity="error">{create.error.message}</Alert>}
            <Controller
              name="nameEn"
              control={control}
              render={({ field }) => <TextField {...field} label="Name" required fullWidth />}
            />
            <Controller
              name="nameNe"
              control={control}
              render={({ field }) => <TextField {...field} label="Name (Nepali)" fullWidth />}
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

export function OrganizationsPage() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const { data, isLoading, isError, error } = useAllOrganizations();
  const rows = data?.data ?? [];

  return (
    <>
      <PageHeader
        title="Organizations"
        subtitle="Affiliated and partner organizations"
        actions={
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => setDialogOpen(true)}>
            Add Organization
          </Button>
        }
      />
      <DataTable
        columns={COLUMNS}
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
      <CreateOrganizationDialog open={dialogOpen} onClose={() => setDialogOpen(false)} />
    </>
  );
}
