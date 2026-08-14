import { Component } from 'react';
import { Box, Typography, Button, Stack } from '@mui/material';

// React error boundaries must be class components — there is still no hook
// equivalent for catching render-phase errors.
export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error('Unhandled UI error:', error, info);
  }

  handleReset = () => {
    this.setState({ error: null });
    window.location.assign('/');
  };

  render() {
    if (this.state.error) {
      return (
        <Box
          sx={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            p: 3,
          }}
        >
          <Stack spacing={2} alignItems="center" textAlign="center" maxWidth={420}>
            <Typography variant="h5" fontWeight={600}>
              Something went wrong
            </Typography>
            <Typography variant="body2" color="text.secondary">
              An unexpected error occurred while rendering this page. Reloading usually resolves it; if it keeps
              happening, contact support with what you were doing.
            </Typography>
            <Button variant="contained" onClick={this.handleReset}>
              Back to Dashboard
            </Button>
          </Stack>
        </Box>
      );
    }

    return this.props.children;
  }
}
