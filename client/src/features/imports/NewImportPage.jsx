import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Button, Typography, Alert, Paper, Stack, LinearProgress } from '@mui/material';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import { PageHeader } from '../../components/common/PageHeader.jsx';
import { useUploadImport } from './useImports.js';

export function NewImportPage() {
  const navigate = useNavigate();
  const inputRef = useRef(null);
  const [progress, setProgress] = useState(0);
  const upload = useUploadImport();

  const handleFile = (file) => {
    if (!file) return;
    setProgress(0);
    upload.mutate(
      { file, onUploadProgress: (e) => setProgress(e.total ? Math.round((e.loaded / e.total) * 100) : 0) },
      { onSuccess: (res) => navigate(`/imports/${res.data.id}`) }
    );
  };

  return (
    <>
      <PageHeader title="New Cadet & Alumni Data Import" subtitle="Upload an .xlsx workbook to parse and stage for review." />
      <Paper variant="outlined" sx={{ p: 4, maxWidth: 560 }}>
        <Stack spacing={2}>
          {upload.isError && <Alert severity="error">{upload.error.message}</Alert>}
          <Box
            sx={{
              border: '2px dashed',
              borderColor: 'divider',
              borderRadius: 1,
              p: 4,
              textAlign: 'center',
              cursor: 'pointer',
            }}
            onClick={() => inputRef.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              handleFile(e.dataTransfer.files?.[0]);
            }}
          >
            <UploadFileIcon fontSize="large" color="action" />
            <Typography variant="body1" sx={{ mt: 1 }}>
              Click to choose, or drag and drop an .xlsx file here
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Only .xlsx workbooks are accepted. The original file is never modified.
            </Typography>
            <input
              ref={inputRef}
              type="file"
              accept=".xlsx"
              hidden
              onChange={(e) => handleFile(e.target.files?.[0])}
            />
          </Box>
          {upload.isPending && (
            <Box>
              <LinearProgress variant="determinate" value={progress} />
              <Typography variant="caption" color="text.secondary">
                Uploading and parsing… this may take a moment for large workbooks.
              </Typography>
            </Box>
          )}
          <Button variant="outlined" onClick={() => inputRef.current?.click()} disabled={upload.isPending}>
            Choose File
          </Button>
        </Stack>
      </Paper>
    </>
  );
}
