import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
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
  Chip,
} from '@mui/material';
import DeleteOutlineIcon from '@mui/icons-material/Delete';
import { geographyApi } from '../../services/api/geography.js';
import { useMemberAddresses, useCreateAddress, useDeleteAddress } from './useAddresses.js';

const ADDRESS_TYPES = ['PERMANENT', 'TEMPORARY'];

export function AddressesTab({ publicId }) {
  const [addressType, setAddressType] = useState('PERMANENT');
  const [provinceId, setProvinceId] = useState('');
  const [districtId, setDistrictId] = useState('');
  const [localGovernmentId, setLocalGovernmentId] = useState('');
  const [wardId, setWardId] = useState('');
  const [tole, setTole] = useState('');

  const { data: addressesRes, isLoading } = useMemberAddresses(publicId);
  const { data: provincesRes } = useQuery({ queryKey: ['provinces'], queryFn: geographyApi.listProvinces });
  const { data: districtsRes } = useQuery({
    queryKey: ['districts', provinceId],
    queryFn: () => geographyApi.listDistricts(provinceId),
    enabled: !!provinceId,
  });
  const { data: localGovernmentsRes } = useQuery({
    queryKey: ['local-governments', districtId],
    queryFn: () => geographyApi.listLocalGovernments(districtId),
    enabled: !!districtId,
  });
  const { data: wardsRes } = useQuery({
    queryKey: ['wards', localGovernmentId],
    queryFn: () => geographyApi.listWards(localGovernmentId),
    enabled: !!localGovernmentId,
  });
  const create = useCreateAddress(publicId);
  const remove = useDeleteAddress(publicId);

  const addresses = addressesRes?.data ?? [];
  const provinces = provincesRes?.data ?? [];
  const districts = districtsRes?.data ?? [];
  const localGovernments = localGovernmentsRes?.data ?? [];
  const wards = wardsRes?.data ?? [];

  const provinceName = (id) => provinces.find((p) => p.id === id)?.display_name ?? id;
  const districtName = (id) => districts.find((d) => d.id === id)?.display_name ?? id;

  return (
    <Stack spacing={3} maxWidth={720}>
      <Box>
        <Typography variant="subtitle2" sx={{ mb: 1 }}>
          Recorded Addresses
        </Typography>
        {isLoading ? (
          <Typography variant="body2" color="text.secondary">
            Loading…
          </Typography>
        ) : addresses.length === 0 ? (
          <Typography variant="body2" color="text.secondary">
            No addresses recorded yet.
          </Typography>
        ) : (
          <List dense disablePadding>
            {addresses.map((a) => (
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
                  primary={
                    <Stack direction="row" spacing={1} alignItems="center">
                      <Chip size="small" label={a.addressType} />
                      <span>{a.tole || '—'}</span>
                      {a.wardId && <Chip size="small" variant="outlined" label={`Ward`} />}
                    </Stack>
                  }
                  secondary={
                    [a.districtId ? districtName(a.districtId) : null, a.provinceId ? provinceName(a.provinceId) : null]
                      .filter(Boolean)
                      .join(', ') || 'Geography not yet resolved'
                  }
                />
              </ListItem>
            ))}
          </List>
        )}
      </Box>

      <Box>
        <Typography variant="subtitle2" sx={{ mb: 1 }}>
          Add Address
        </Typography>
        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap alignItems="center">
          <TextField select label="Type" size="small" value={addressType} onChange={(e) => setAddressType(e.target.value)}>
            {ADDRESS_TYPES.map((t) => (
              <MenuItem key={t} value={t}>
                {t}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            select
            label="Province"
            size="small"
            sx={{ minWidth: 180 }}
            value={provinceId}
            onChange={(e) => {
              setProvinceId(e.target.value);
              setDistrictId('');
              setLocalGovernmentId('');
              setWardId('');
            }}
          >
            {provinces.map((p) => (
              <MenuItem key={p.id} value={p.id}>
                {p.display_name}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            select
            label="District"
            size="small"
            sx={{ minWidth: 180 }}
            value={districtId}
            disabled={!provinceId}
            onChange={(e) => {
              setDistrictId(e.target.value);
              setLocalGovernmentId('');
              setWardId('');
            }}
          >
            {districts.map((d) => (
              <MenuItem key={d.id} value={d.id}>
                {d.display_name}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            select
            label="Local Level"
            size="small"
            sx={{ minWidth: 220 }}
            value={localGovernmentId}
            disabled={!districtId}
            onChange={(e) => {
              setLocalGovernmentId(e.target.value);
              setWardId('');
            }}
          >
            {localGovernments.map((lg) => (
              <MenuItem key={lg.id} value={lg.id}>
                {lg.display_name}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            select
            label="Ward"
            size="small"
            sx={{ minWidth: 100 }}
            value={wardId}
            disabled={!localGovernmentId}
            onChange={(e) => setWardId(e.target.value)}
          >
            {wards.map((w) => (
              <MenuItem key={w.id} value={w.id}>
                {w.ward_number}
              </MenuItem>
            ))}
          </TextField>
          <TextField label="Tole" size="small" value={tole} onChange={(e) => setTole(e.target.value)} />
          <Button
            variant="outlined"
            disabled={create.isPending}
            onClick={() => {
              create.mutate(
                {
                  addressType,
                  provinceId: provinceId || undefined,
                  districtId: districtId || undefined,
                  localGovernmentId: localGovernmentId || undefined,
                  wardId: wardId || undefined,
                  tole: tole || undefined,
                },
                {
                  onSuccess: () => {
                    setTole('');
                  },
                }
              );
            }}
          >
            Add
          </Button>
        </Stack>
      </Box>
    </Stack>
  );
}
