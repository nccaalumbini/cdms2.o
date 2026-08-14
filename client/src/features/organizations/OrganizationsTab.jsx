import { useState } from 'react';
import {
  Stack,
  TextField,
  MenuItem,
  Button,
  Box,
  Typography,
  List,
  ListItem,
  ListItemText,
  IconButton,
} from '@mui/material';
import DeleteOutlineIcon from '@mui/icons-material/Delete';
import {
  useAllOrganizations,
  useMemberOrganizations,
  useAttachOrganization,
  useDetachOrganization,
} from './useMemberOrganizations.js';

export function OrganizationsTab({ publicId }) {
  const [selected, setSelected] = useState('');
  const [role, setRole] = useState('');
  const { data: allOrgsRes } = useAllOrganizations();
  const { data: memberOrgsRes, isLoading } = useMemberOrganizations(publicId);
  const attach = useAttachOrganization(publicId);
  const detach = useDetachOrganization(publicId);

  const allOrgs = allOrgsRes?.data ?? [];
  const memberOrgs = memberOrgsRes?.data ?? [];
  const attachedIds = new Set(memberOrgs.map((o) => o.id));
  const available = allOrgs.filter((o) => !attachedIds.has(o.id));

  return (
    <Stack spacing={2} maxWidth={520}>
      <Box>
        <Typography variant="subtitle2" sx={{ mb: 1 }}>
          Affiliations
        </Typography>
        {isLoading ? (
          <Typography variant="body2" color="text.secondary">
            Loading…
          </Typography>
        ) : memberOrgs.length === 0 ? (
          <Typography variant="body2" color="text.secondary">
            No organization affiliations recorded yet.
          </Typography>
        ) : (
          <List dense disablePadding>
            {memberOrgs.map((o) => (
              <ListItem
                key={o.id}
                disableGutters
                secondaryAction={
                  <IconButton edge="end" size="small" onClick={() => detach.mutate(o.id)}>
                    <DeleteOutlineIcon fontSize="small" />
                  </IconButton>
                }
              >
                <ListItemText primary={o.name_en} secondary={o.role || undefined} />
              </ListItem>
            ))}
          </List>
        )}
      </Box>
      <Stack direction="row" spacing={1} alignItems="center">
        <TextField
          select
          label="Organization"
          size="small"
          value={selected}
          onChange={(e) => setSelected(e.target.value)}
          sx={{ minWidth: 220 }}
        >
          {available.map((o) => (
            <MenuItem key={o.id} value={o.id}>
              {o.name_en}
            </MenuItem>
          ))}
        </TextField>
        <TextField label="Role (optional)" size="small" value={role} onChange={(e) => setRole(e.target.value)} />
        <Button
          variant="outlined"
          disabled={!selected || attach.isPending}
          onClick={() => {
            attach.mutate({ organizationId: Number(selected), role: role || undefined });
            setSelected('');
            setRole('');
          }}
        >
          Add
        </Button>
      </Stack>
    </Stack>
  );
}
