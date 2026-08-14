import { useEffect } from 'react';
import { Stack, TextField, MenuItem, Button, Alert, CircularProgress, Box } from '@mui/material';
import { useForm, Controller } from 'react-hook-form';
import {
  useNccProfile,
  useUpsertNccProfile,
  useNccBatches,
  useNccDivisions,
  useNccRanks,
  useNccTrainingSchools,
} from './useNcc.js';

const EMPTY_VALUES = {
  serviceNumber: '',
  batchId: '',
  divisionId: '',
  trainingSchoolId: '',
  trainingYearBs: '',
  passedOutLocation: '',
  rankId: '',
};

export function NccProfileTab({ publicId }) {
  const { data: profileRes, isLoading } = useNccProfile(publicId);
  const { data: batchesRes } = useNccBatches();
  const { data: divisionsRes } = useNccDivisions();
  const { data: ranksRes } = useNccRanks();
  const { data: schoolsRes } = useNccTrainingSchools();
  const upsert = useUpsertNccProfile(publicId);

  const { control, handleSubmit, reset } = useForm({ defaultValues: EMPTY_VALUES });

  useEffect(() => {
    const profile = profileRes?.data;
    if (profile) {
      reset({
        serviceNumber: profile.serviceNumber ?? '',
        batchId: profile.batchId ?? '',
        divisionId: profile.divisionId ?? '',
        trainingSchoolId: profile.trainingSchoolId ?? '',
        trainingYearBs: profile.trainingYearBs ?? '',
        passedOutLocation: profile.passedOutLocation ?? '',
        rankId: profile.rankId ?? '',
      });
    }
  }, [profileRes, reset]);

  if (isLoading) {
    return (
      <Box sx={{ py: 4, textAlign: 'center' }}>
        <CircularProgress size={24} />
      </Box>
    );
  }

  const batches = batchesRes?.data ?? [];
  const divisions = divisionsRes?.data ?? [];
  const ranks = ranksRes?.data ?? [];
  const schools = schoolsRes?.data ?? [];

  const onSubmit = (values) => {
    const payload = Object.fromEntries(Object.entries(values).map(([k, v]) => [k, v === '' ? null : v]));
    upsert.mutate(payload);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <Stack spacing={2} maxWidth={480}>
        {upsert.isError && <Alert severity="error">{upsert.error.message}</Alert>}
        {upsert.isSuccess && <Alert severity="success">NCC profile saved.</Alert>}
        <Controller
          name="serviceNumber"
          control={control}
          render={({ field }) => <TextField {...field} label="Service / SN Number" fullWidth />}
        />
        <Controller
          name="batchId"
          control={control}
          render={({ field }) => (
            <TextField {...field} select label="Batch" fullWidth>
              <MenuItem value="">—</MenuItem>
              {batches.map((b) => (
                <MenuItem key={b.id} value={b.id}>
                  {b.name}
                </MenuItem>
              ))}
            </TextField>
          )}
        />
        <Controller
          name="divisionId"
          control={control}
          render={({ field }) => (
            <TextField {...field} select label="Division" fullWidth>
              <MenuItem value="">—</MenuItem>
              {divisions.map((d) => (
                <MenuItem key={d.id} value={d.id}>
                  {d.name_en}
                </MenuItem>
              ))}
            </TextField>
          )}
        />
        <Controller
          name="rankId"
          control={control}
          render={({ field }) => (
            <TextField {...field} select label="Rank" fullWidth>
              <MenuItem value="">—</MenuItem>
              {ranks.map((r) => (
                <MenuItem key={r.id} value={r.id}>
                  {r.name_en}
                </MenuItem>
              ))}
            </TextField>
          )}
        />
        <Controller
          name="trainingSchoolId"
          control={control}
          render={({ field }) => (
            <TextField {...field} select label="Training School" fullWidth>
              <MenuItem value="">—</MenuItem>
              {schools.map((s) => (
                <MenuItem key={s.id} value={s.id}>
                  {s.name_en}
                </MenuItem>
              ))}
            </TextField>
          )}
        />
        <Controller
          name="trainingYearBs"
          control={control}
          render={({ field }) => <TextField {...field} label="Training Year (BS)" fullWidth />}
        />
        <Controller
          name="passedOutLocation"
          control={control}
          render={({ field }) => <TextField {...field} label="Passed-out Location" fullWidth />}
        />
        <Button type="submit" variant="contained" disabled={upsert.isPending} sx={{ alignSelf: 'flex-start' }}>
          {upsert.isPending ? 'Saving…' : 'Save NCC Profile'}
        </Button>
      </Stack>
    </form>
  );
}
