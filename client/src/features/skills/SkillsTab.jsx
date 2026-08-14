import { useState } from 'react';
import { Stack, Chip, TextField, MenuItem, Button, Box, Typography } from '@mui/material';
import { useAllSkills, useMemberSkills, useAttachSkill, useDetachSkill } from './useMemberSkills.js';

export function SkillsTab({ publicId }) {
  const [selected, setSelected] = useState('');
  const { data: allSkillsRes } = useAllSkills();
  const { data: memberSkillsRes, isLoading } = useMemberSkills(publicId);
  const attach = useAttachSkill(publicId);
  const detach = useDetachSkill(publicId);

  const allSkills = allSkillsRes?.data ?? [];
  const memberSkills = memberSkillsRes?.data ?? [];
  const attachedIds = new Set(memberSkills.map((s) => s.id));
  const available = allSkills.filter((s) => !attachedIds.has(s.id));

  return (
    <Stack spacing={2} maxWidth={520}>
      <Box>
        <Typography variant="subtitle2" sx={{ mb: 1 }}>
          Attached Skills
        </Typography>
        {isLoading ? (
          <Typography variant="body2" color="text.secondary">
            Loading…
          </Typography>
        ) : memberSkills.length === 0 ? (
          <Typography variant="body2" color="text.secondary">
            No skills recorded yet.
          </Typography>
        ) : (
          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            {memberSkills.map((s) => (
              <Chip key={s.id} label={s.name_en} onDelete={() => detach.mutate(s.id)} sx={{ mb: 1 }} />
            ))}
          </Stack>
        )}
      </Box>
      <Stack direction="row" spacing={1} alignItems="center">
        <TextField
          select
          label="Add a skill"
          size="small"
          value={selected}
          onChange={(e) => setSelected(e.target.value)}
          sx={{ minWidth: 260 }}
        >
          {available.map((s) => (
            <MenuItem key={s.id} value={s.id}>
              {s.name_en}
            </MenuItem>
          ))}
        </TextField>
        <Button
          variant="outlined"
          disabled={!selected || attach.isPending}
          onClick={() => {
            attach.mutate(Number(selected));
            setSelected('');
          }}
        >
          Add
        </Button>
      </Stack>
    </Stack>
  );
}
