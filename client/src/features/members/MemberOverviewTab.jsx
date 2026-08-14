import { useEffect } from 'react';
import { Stack, TextField, MenuItem, Button, Alert } from '@mui/material';
import { useForm, Controller } from 'react-hook-form';
import { useUpdateMember } from './useMembers.js';
import { useGenders } from './useGenders.js';

export function MemberOverviewTab({ publicId, member }) {
  const update = useUpdateMember(publicId);
  const { data: gendersRes } = useGenders();
  const genders = gendersRes?.data ?? [];

  const { control, handleSubmit, reset } = useForm({
    defaultValues: {
      fullName: member.fullName ?? '',
      fullNameNe: member.fullNameNe ?? '',
      genderId: member.genderId ?? '',
      primaryPhone: member.primaryPhone ?? '',
      primaryEmail: member.primaryEmail ?? '',
    },
  });

  useEffect(() => {
    reset({
      fullName: member.fullName ?? '',
      fullNameNe: member.fullNameNe ?? '',
      genderId: member.genderId ?? '',
      primaryPhone: member.primaryPhone ?? '',
      primaryEmail: member.primaryEmail ?? '',
    });
  }, [member, reset]);

  const onSubmit = (values) => {
    update.mutate({
      fullName: values.fullName,
      fullNameNe: values.fullNameNe || null,
      genderId: values.genderId || null,
      primaryPhone: values.primaryPhone || null,
      primaryEmail: values.primaryEmail || null,
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <Stack spacing={2} maxWidth={480}>
        {update.isError && <Alert severity="error">{update.error.message}</Alert>}
        {update.isSuccess && <Alert severity="success">Saved.</Alert>}
        <Controller
          name="fullName"
          control={control}
          render={({ field }) => <TextField {...field} label="Full Name" fullWidth />}
        />
        <Controller
          name="fullNameNe"
          control={control}
          render={({ field }) => <TextField {...field} label="Full Name (Nepali)" fullWidth />}
        />
        <Controller
          name="genderId"
          control={control}
          render={({ field }) => (
            <TextField {...field} select label="Gender" fullWidth>
              <MenuItem value="">—</MenuItem>
              {genders.map((g) => (
                <MenuItem key={g.id} value={g.id}>
                  {g.name_en}
                </MenuItem>
              ))}
            </TextField>
          )}
        />
        <Controller
          name="primaryPhone"
          control={control}
          render={({ field }) => <TextField {...field} label="Phone" fullWidth />}
        />
        <Controller
          name="primaryEmail"
          control={control}
          render={({ field }) => <TextField {...field} label="Email" fullWidth />}
        />
        <Button type="submit" variant="contained" disabled={update.isPending} sx={{ alignSelf: 'flex-start' }}>
          {update.isPending ? 'Saving…' : 'Save'}
        </Button>
      </Stack>
    </form>
  );
}
