import { useState } from 'react';
import {
  Stack,
  TextField,
  MenuItem,
  Button,
  List,
  ListItem,
  ListItemText,
  IconButton,
  Typography,
  Box,
} from '@mui/material';
import DeleteOutlineIcon from '@mui/icons-material/Delete';
import { useForm, Controller } from 'react-hook-form';
import {
  useActivityTypeOptions,
  useMemberActivities,
  useCreateActivity,
  useDeleteActivity,
} from './useMemberActivities.js';

const EMPTY_VALUES = { title: '', activityTypeId: '', activityDate: '', location: '' };

export function ActivitiesTab({ publicId }) {
  const [formOpen, setFormOpen] = useState(false);
  const { data: typesRes } = useActivityTypeOptions();
  const { data: activitiesRes, isLoading } = useMemberActivities(publicId);
  const create = useCreateActivity(publicId);
  const remove = useDeleteActivity(publicId);
  const { control, handleSubmit, reset } = useForm({ defaultValues: EMPTY_VALUES });

  const types = typesRes?.data ?? [];
  const activities = activitiesRes?.data ?? [];

  const onSubmit = (values) => {
    const payload = Object.fromEntries(Object.entries(values).map(([k, v]) => [k, v === '' ? undefined : v]));
    create.mutate(payload, {
      onSuccess: () => {
        reset(EMPTY_VALUES);
        setFormOpen(false);
      },
    });
  };

  return (
    <Stack spacing={2} maxWidth={560}>
      <Box>
        {isLoading ? (
          <Typography variant="body2" color="text.secondary">
            Loading…
          </Typography>
        ) : activities.length === 0 ? (
          <Typography variant="body2" color="text.secondary">
            No activities recorded yet.
          </Typography>
        ) : (
          <List dense disablePadding>
            {activities.map((a) => (
              <ListItem
                key={a.id}
                disableGutters
                secondaryAction={
                  <IconButton edge="end" size="small" onClick={() => remove.mutate(a.id)}>
                    <DeleteOutlineIcon fontSize="small" />
                  </IconButton>
                }
              >
                <ListItemText
                  primary={a.title || '(untitled activity)'}
                  secondary={[a.activity_date, a.location].filter(Boolean).join(' · ') || undefined}
                />
              </ListItem>
            ))}
          </List>
        )}
      </Box>
      {formOpen ? (
        <form onSubmit={handleSubmit(onSubmit)}>
          <Stack spacing={2}>
            <Controller
              name="title"
              control={control}
              render={({ field }) => <TextField {...field} label="Title" fullWidth />}
            />
            <Controller
              name="activityTypeId"
              control={control}
              render={({ field }) => (
                <TextField {...field} select label="Activity Type" fullWidth>
                  <MenuItem value="">—</MenuItem>
                  {types.map((t) => (
                    <MenuItem key={t.id} value={t.id}>
                      {t.name_en}
                    </MenuItem>
                  ))}
                </TextField>
              )}
            />
            <Controller
              name="activityDate"
              control={control}
              render={({ field }) => (
                <TextField {...field} type="date" label="Date" fullWidth slotProps={{ inputLabel: { shrink: true } }} />
              )}
            />
            <Controller
              name="location"
              control={control}
              render={({ field }) => <TextField {...field} label="Location" fullWidth />}
            />
            <Stack direction="row" spacing={1}>
              <Button type="submit" variant="contained" disabled={create.isPending}>
                {create.isPending ? 'Saving…' : 'Save'}
              </Button>
              <Button onClick={() => setFormOpen(false)}>Cancel</Button>
            </Stack>
          </Stack>
        </form>
      ) : (
        <Button variant="outlined" onClick={() => setFormOpen(true)} sx={{ alignSelf: 'flex-start' }}>
          Add Activity
        </Button>
      )}
    </Stack>
  );
}
