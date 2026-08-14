import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Chip } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { PageHeader } from '../../components/common/PageHeader.jsx';
import { DataTable } from '../../components/common/DataTable.jsx';
import { useImportBatches } from './useImports.js';

const STATUS_COLOR = {
  UPLOADED: 'default',
  PARSING: 'info',
  VALIDATING: 'info',
  READY_FOR_REVIEW: 'warning',
  COMMITTING: 'info',
  COMPLETED: 'success',
  CANCELLED: 'default',
  ERROR: 'error',
};

const COLUMNS = [
  { key: 'fileName', header: 'File' },
  { key: 'status', header: 'Status', render: (row) => <Chip size="small" color={STATUS_COLOR[row.status]} label={row.status} /> },
  { key: 'totalRows', header: 'Rows' },
  { key: 'validRows', header: 'Valid' },
  { key: 'warningRows', header: 'Needs Review' },
  { key: 'errorRows', header: 'Errors' },
  { key: 'insertedRows', header: 'Inserted' },
  { key: 'updatedRows', header: 'Updated' },
  { key: 'duplicateRows', header: 'Duplicates' },
  { key: 'createdAt', header: 'Uploaded', render: (row) => new Date(row.createdAt).toLocaleString() },
];

export function ImportsPage() {
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const { data, isLoading, isError, error } = useImportBatches({ page, pageSize });

  return (
    <>
      <PageHeader
        title="Cadet & Alumni Data Import"
        subtitle="Stage, review, and commit member data imported from an Excel workbook."
        actions={
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => navigate('/imports/new')}>
            New Import
          </Button>
        }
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
        onRowClick={(row) => navigate(`/imports/${row.id}`)}
      />
    </>
  );
}
