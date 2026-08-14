import { useEffect } from 'react';
import {
  Stack,
  TextField,
  MenuItem,
  Button,
  Alert,
  FormControlLabel,
  Switch,
  CircularProgress,
  Box,
} from '@mui/material';
import { useForm, Controller } from 'react-hook-form';
import { useEmergencyProfile, useUpsertEmergencyProfile } from './useEmergencyProfile.js';
import { referenceDataApi } from '../../services/api/referenceData.js';
import { useQuery } from '@tanstack/react-query';

export function EmergencyTab({ publicId }) {
  const { data: profileRes, isLoading } = useEmergencyProfile(publicId);
  const { data: methodsRes } = useQuery({
    queryKey: ['contact-methods', 'catalog'],
    queryFn: referenceDataApi.listContactMethods,
    staleTime: Infinity,
  });
  const upsert = useUpsertEmergencyProfile(publicId);
  const { control, handleSubmit, reset } = useForm({
    defaultValues: { isAvailable: false, contactMethodId: '', notes: '' },
  });

  useEffect(() => {
    const profile = profileRes?.data;
    if (profile) {
      reset({
        isAvailable: !!profile.is_available,
        contactMethodId: profile.contact_method_id ?? '',
        notes: profile.notes ?? '',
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

  const methods = methodsRes?.data ?? [];

  const onSubmit = (values) => {
    upsert.mutate({
      isAvailable: values.isAvailable,
      contactMethodId: values.contactMethodId || null,
      notes: values.notes || null,
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <Stack spacing={2} maxWidth={480}>
        {upsert.isError && <Alert severity="error">{upsert.error.message}</Alert>}
        {upsert.isSuccess && <Alert severity="success">Emergency readiness profile saved.</Alert>}
        <Controller
          name="isAvailable"
          control={control}
          render={({ field }) => (
            <FormControlLabel
              control={<Switch checked={field.value} onChange={(e) => field.onChange(e.target.checked)} />}
              label="Available for emergency / disaster response"
            />
          )}
        />
        <Controller
          name="contactMethodId"
          control={control}
          render={({ field }) => (
            <TextField {...field} select label="Preferred Contact Method" fullWidth>
              <MenuItem value="">—</MenuItem>
              {methods.map((m) => (
                <MenuItem key={m.id} value={m.id}>
                  {m.name_en}
                </MenuItem>
              ))}
            </TextField>
          )}
        />
        <Controller
          name="notes"
          control={control}
          render={({ field }) => <TextField {...field} label="Notes" multiline minRows={3} fullWidth />}
        />
        <Button type="submit" variant="contained" disabled={upsert.isPending} sx={{ alignSelf: 'flex-start' }}>
          {upsert.isPending ? 'Saving…' : 'Save'}
        </Button>
      </Stack>
    </form>
  );
}
