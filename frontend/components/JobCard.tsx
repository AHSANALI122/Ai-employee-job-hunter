'use client';

import React from 'react';
import { Card, CardContent, Typography, Box, Chip, Button, IconButton, Tooltip } from '@mui/material';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import WorkIcon from '@mui/icons-material/Work';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import BookmarkIcon from '@mui/icons-material/Bookmark';
import BookmarkBorderIcon from '@mui/icons-material/BookmarkBorder';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import { Job } from '@/lib/types';

interface JobCardProps {
  job: Job;
  onSave?: (jobId: number) => void;
  onUnsave?: (jobId: number) => void;
  onApply?: (jobId: number) => void;
}

export const JobCard: React.FC<JobCardProps> = ({ job, onSave, onUnsave, onApply }) => {
  const matchScoreColor =
    job.match_score >= 80 ? 'success' : job.match_score >= 60 ? 'warning' : 'default';

  return (
    <Card
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        borderRadius: 3,
        transition: 'transform 0.2s, box-shadow 0.2s',
        '&:hover': {
          transform: 'translateY(-4px)',
          boxShadow: '0 12px 24px rgba(0, 0, 0, 0.1)',
        },
      }}
    >
      <CardContent sx={{ flex: 1 }}>
        {/* Header */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
          <Box>
            <Typography variant="h6" fontWeight={600} gutterBottom>
              {job.title}
            </Typography>
            <Typography variant="subtitle1" color="primary.main" fontWeight={500}>
              {job.company}
            </Typography>
          </Box>
          <Tooltip title={job.is_saved ? 'Unsave' : 'Save'}>
            <IconButton
              onClick={() => (job.is_saved ? onUnsave?.(job.id) : onSave?.(job.id))}
              color={job.is_saved ? 'primary' : 'default'}
            >
              {job.is_saved ? <BookmarkIcon /> : <BookmarkBorderIcon />}
            </IconButton>
          </Tooltip>
        </Box>

        {/* Match Score */}
        {job.match_score > 0 && (
          <Chip
            label={`${Math.round(job.match_score)}% Match`}
            color={matchScoreColor as any}
            size="small"
            sx={{ mb: 2, fontWeight: 600 }}
          />
        )}

        {/* Job Details */}
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, mb: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <LocationOnIcon fontSize="small" color="action" />
            <Typography variant="body2" color="text.secondary">
              {job.location}
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <WorkIcon fontSize="small" color="action" />
            <Typography variant="body2" color="text.secondary">
              {job.job_type}
            </Typography>
          </Box>
          {job.salary_range && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <AttachMoneyIcon fontSize="small" color="action" />
              <Typography variant="body2" color="text.secondary">
                {job.salary_range}
              </Typography>
            </Box>
          )}
        </Box>

        {/* Description Preview */}
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{
            display: '-webkit-box',
            WebkitLineClamp: 3,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
            mb: 2,
          }}
        >
          {job.description}
        </Typography>
      </CardContent>

      {/* Actions */}
      <CardContent
        sx={{
          pt: 1,
          borderTop: 1,
          borderColor: 'divider',
          display: 'flex',
          gap: 1,
        }}
      >
        <Button
          fullWidth
          variant="outlined"
          size="small"
          startIcon={<OpenInNewIcon />}
          href={job.linkedin_url}
          target="_blank"
          rel="noopener noreferrer"
        >
          View
        </Button>
        <Button
          fullWidth
          variant="contained"
          size="small"
          onClick={() => onApply?.(job.id)}
          disabled={job.is_applied}
        >
          {job.is_applied ? 'Applied' : 'Apply'}
        </Button>
      </CardContent>
    </Card>
  );
};

export default JobCard;
