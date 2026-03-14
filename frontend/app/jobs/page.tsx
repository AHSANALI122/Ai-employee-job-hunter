'use client';

import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Typography,
  Grid,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Paper,
  Chip,
  CircularProgress,
  Alert,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import FilterListIcon from '@mui/icons-material/FilterList';
import JobCard from '@/components/JobCard';
import { jobsAPI } from '@/lib/api';
import { Job } from '@/lib/types';

export default function JobsPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [location, setLocation] = useState('');
  const [jobType, setJobType] = useState('');
  const [cvId, setCvId] = useState<number | null>(null);

  useEffect(() => {
    const storedCvId = localStorage.getItem('activeCvId');
    if (storedCvId) {
      setCvId(parseInt(storedCvId));
    }
  }, []);

  const searchJobs = async () => {
    setLoading(true);
    setError(null);

    try {
      console.log('Searching jobs with:', { query, location, jobType, cvId });
      const response = await jobsAPI.search(query, location, jobType, cvId || undefined);
      console.log('Jobs response:', response);
      
      if (response && response.jobs) {
        setJobs(response.jobs);
        console.log(`Set ${response.jobs.length} jobs`);
      } else {
        console.warn('No jobs in response');
        setJobs([]);
      }
    } catch (err: any) {
      console.error('Job search error:', err);
      setError('Failed to search jobs. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (jobId: number) => {
    try {
      await jobsAPI.save(jobId);
      setJobs(jobs.map((job) => (job.id === jobId ? { ...job, is_saved: true } : job)));
    } catch (err) {
      console.error('Failed to save job');
    }
  };

  const handleUnsave = async (jobId: number) => {
    try {
      await jobsAPI.unsave(jobId);
      setJobs(jobs.map((job) => (job.id === jobId ? { ...job, is_saved: false } : job)));
    } catch (err) {
      console.error('Failed to unsave job');
    }
  };

  const handleApply = async (jobId: number) => {
    try {
      await jobsAPI.markApplied(jobId);
      setJobs(jobs.map((job) => (job.id === jobId ? { ...job, is_applied: true } : job)));
    } catch (err) {
      console.error('Failed to mark as applied');
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default', py: 4 }}>
      <Container maxWidth="lg">
        {/* Header */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="h3" fontWeight={700} gutterBottom>
            Find Your Dream Job
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Search thousands of jobs from LinkedIn and other job boards
          </Typography>
        </Box>

        {/* Search Form */}
        <Paper elevation={0} sx={{ p: 3, mb: 4, borderRadius: 3 }}>
          <Grid container spacing={2}>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                placeholder="Job title or keywords"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && searchJobs()}
                InputProps={{
                  startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} />,
                }}
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <TextField
                fullWidth
                placeholder="Location (e.g., Remote, New York)"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && searchJobs()}
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <FormControl fullWidth>
                <Select
                  value={jobType}
                  onChange={(e) => setJobType(e.target.value)}
                  displayEmpty
                  startAdornment={<FilterListIcon sx={{ mr: 1, color: 'text.secondary' }} />}
                >
                  <MenuItem value="">All Types</MenuItem>
                  <MenuItem value="Full-time">Full-time</MenuItem>
                  <MenuItem value="Part-time">Part-time</MenuItem>
                  <MenuItem value="Contract">Contract</MenuItem>
                  <MenuItem value="Remote">Remote</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={2}>
              <Button
                fullWidth
                variant="contained"
                size="large"
                onClick={searchJobs}
                disabled={loading}
              >
                {loading ? <CircularProgress size={24} /> : 'Search'}
              </Button>
            </Grid>
          </Grid>

          {/* Active Filters */}
          {(query || location || jobType) && (
            <Box sx={{ mt: 2, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
              {query && (
                <Chip
                  label={`"${query}"`}
                  onDelete={() => setQuery('')}
                  color="primary"
                  variant="outlined"
                />
              )}
              {location && (
                <Chip
                  label={location}
                  onDelete={() => setLocation('')}
                  color="primary"
                  variant="outlined"
                />
              )}
              {jobType && (
                <Chip
                  label={jobType}
                  onDelete={() => setJobType('')}
                  color="primary"
                  variant="outlined"
                />
              )}
              <Chip label="Clear all" onClick={() => { setQuery(''); setLocation(''); setJobType(''); }} />
            </Box>
          )}
        </Paper>

        {/* Error Alert */}
        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        {/* Results */}
        {loading ? (
          <Box sx={{ textAlign: 'center', py: 8 }}>
            <CircularProgress size={48} />
            <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
              Searching for jobs...
            </Typography>
          </Box>
        ) : jobs.length === 0 ? (
          <Paper
            elevation={0}
            sx={{ p: 6, textAlign: 'center', borderRadius: 3 }}
          >
            <SearchIcon sx={{ fontSize: 80, color: 'text.secondary', opacity: 0.3, mb: 2 }} />
            <Typography variant="h5" gutterBottom>
              No jobs found
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Try adjusting your search criteria
            </Typography>
          </Paper>
        ) : (
          <>
            <Typography variant="body2" color="text.secondary" mb={2}>
              Found {jobs.length} jobs
            </Typography>
            <Grid container spacing={3}>
              {jobs.map((job) => (
                <Grid item xs={12} md={6} lg={4} key={job.id}>
                  <JobCard
                    job={job}
                    onSave={handleSave}
                    onUnsave={handleUnsave}
                    onApply={handleApply}
                  />
                </Grid>
              ))}
            </Grid>
          </>
        )}
      </Container>
    </Box>
  );
}
