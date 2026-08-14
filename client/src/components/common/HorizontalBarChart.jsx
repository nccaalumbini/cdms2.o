import { Box, Typography, useTheme } from '@mui/material';

// Single-series magnitude-by-category chart (province/district/batch/rank/gender
// distributions, etc.) — one measure per named category, so bars share one hue
// per the dataviz skill's color formula (hue is reserved for distinguishing
// multiple simultaneous series, not for re-coloring categories on an axis).
// Sequential-blue step 450 (#2a78d6) is the skill's validated default hue.
const BAR_COLOR = '#2a78d6';
const BAR_HEIGHT = 18;
const BAR_GAP = 10;
const LABEL_WIDTH = 160;

export function HorizontalBarChart({ data, valueFormatter = (v) => v, emptyMessage = 'No data yet.' }) {
  const theme = useTheme();

  if (!data || data.length === 0) {
    return (
      <Typography variant="body2" color="text.secondary">
        {emptyMessage}
      </Typography>
    );
  }

  const max = Math.max(...data.map((d) => d.value), 1);
  const rowHeight = BAR_HEIGHT + BAR_GAP;
  const chartWidth = 360;
  const height = data.length * rowHeight;

  return (
    <Box sx={{ overflowX: 'auto' }}>
      <svg width={LABEL_WIDTH + chartWidth + 48} height={height} role="img" aria-label="Distribution chart">
        {data.map((d, i) => {
          const barWidth = Math.max((d.value / max) * chartWidth, 4);
          const y = i * rowHeight;
          return (
            <g key={d.label} transform={`translate(0, ${y})`}>
              <title>{`${d.label}: ${valueFormatter(d.value)}`}</title>
              <text
                x={LABEL_WIDTH - 8}
                y={BAR_HEIGHT / 2}
                textAnchor="end"
                dominantBaseline="central"
                fontSize={12}
                fill={theme.palette.text.secondary}
              >
                {d.label}
              </text>
              <rect x={LABEL_WIDTH} y={0} width={chartWidth} height={BAR_HEIGHT} fill={theme.palette.divider} rx={4} />
              <rect x={LABEL_WIDTH} y={0} width={barWidth} height={BAR_HEIGHT} fill={BAR_COLOR} rx={4} />
              <text
                x={LABEL_WIDTH + barWidth + 8}
                y={BAR_HEIGHT / 2}
                dominantBaseline="central"
                fontSize={12}
                fontWeight={600}
                fill={theme.palette.text.primary}
              >
                {valueFormatter(d.value)}
              </text>
            </g>
          );
        })}
      </svg>
    </Box>
  );
}
