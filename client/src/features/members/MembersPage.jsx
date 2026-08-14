import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, TextField, InputAdornment } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import AddIcon from '@mui/icons-material/Add';
import { PageHeader } from '../../components/common/PageHeader.jsx';
import { DataTable } from '../../components/common/DataTable.jsx';
import { useMembers } from './useMembers.js';
import { AddMemberDialog } from './AddMemberDialog.jsx';

const COLUMNS = [
  { key: 'fullName', header: 'Full Name' },
  { key: 'primaryPhone', header: 'Phone' },
  { key: 'primaryEmail', header: 'Email' },
  {
    key: 'createdAt',
    header: 'Registered',
    render: (row) => new Date(row.createdAt).toLocaleDateString(),
  },
];

export function MembersPage() {
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [search, setSearch] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);

  const { data, isLoading, isError, error } = useMembers({ page, pageSize, search: search || undefined });

  return (
    <>
      <PageHeader
        title="Members"
        subtitle="Cadet and alumni directory"
        actions={
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => setDialogOpen(true)}>
            Add Member
          </Button>
        }
      />
      <TextField
        placeholder="Search by name, phone, or email"
        value={search}
        onChange={(e) => {
          setSearch(e.target.value);
          setPage(1);
        }}
        size="small"
        sx={{ mb: 2, width: 360 }}
        slotProps={{
          input: {
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon fontSize="small" />
              </InputAdornment>
            ),
          },
        }}
      />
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
        onRowClick={(row) => navigate(`/members/${row.id}`)}
      />
      <AddMemberDialog open={dialogOpen} onClose={() => setDialogOpen(false)} />
    </>
  );
}
