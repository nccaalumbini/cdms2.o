import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  MenuItem,
  Stack,
  Alert,
} from '@mui/material';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useCreateMember } from './useMembers.js';
import { useGenders } from './useGenders.js';

const schema = z.object({
  fullName: z.string().trim().min(1, 'Full name is required').max(200),
  primaryPhone: z.string().trim().max(20).optional().or(z.literal('')),
  primaryEmail: z.string().trim().email('Invalid email').max(255).optional().or(z.literal('')),
  genderId: z.union([z.coerce.number().int().positive(), z.literal('')]).optional(),
});

export function AddMemberDialog({ open, onClose }) {
  const createMember = useCreateMember();
  const { data: gendersResponse, isLoading: gendersLoading } = useGenders();
  const genders = gendersResponse?.data ?? [];
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { fullName: '', primaryPhone: '', primaryEmail: '', genderId: '' },
  });

  const onSubmit = (values) => {
    const payload = {
      fullName: values.fullName,
      primaryPhone: values.primaryPhone || undefined,
      primaryEmail: values.primaryEmail || undefined,
      genderId: values.genderId || undefined,
    };
    createMember.mutate(payload, {
      onSuccess: () => {
        reset();
        onClose();
      },
    });
  };

  const handleClose = () => {
    createMember.reset();
    reset();
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm">
      <form onSubmit={handleSubmit(onSubmit)}>
        <DialogTitle>Add Member</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            {createMember.isError && <Alert severity="error">{createMember.error.message}</Alert>}
            <Controller
              name="fullName"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Full Name"
                  required
                  error={!!errors.fullName}
                  helperText={errors.fullName?.message}
                  fullWidth
                />
              )}
            />
            <Controller
              name="genderId"
              control={control}
              render={({ field }) => (
                <TextField {...field} select label="Gender" fullWidth disabled={gendersLoading}>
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
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Email"
                  error={!!errors.primaryEmail}
                  helperText={errors.primaryEmail?.message}
                  fullWidth
                />
              )}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>Cancel</Button>
          <Button type="submit" variant="contained" disabled={createMember.isPending}>
            {createMember.isPending ? 'Saving…' : 'Save'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
