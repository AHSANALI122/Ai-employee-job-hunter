'use client';

import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Typography,
  Paper,
  Grid,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  CircularProgress,
  IconButton,
} from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import DownloadIcon from '@mui/icons-material/Download';
import AutoFixHighIcon from '@mui/icons-material/AutoFixHigh';
import { coverLetterAPI, cvAPI } from '@/lib/api';
import { CV } from '@/lib/types';

export default function CoverLetterPage() {
  const [cvs, setCvs] = useState<CV[]>([]);
  const [selectedCvId, setSelectedCvId] = useState<number | ''>('');
  const [selectedCvData, setSelectedCvData] = useState<CV | null>(null);
  const [jobDescription, setJobDescription] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [generating, setGenerating] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadCVs();
  }, []);

  const loadCVs = async () => {
    try {
      const response = await cvAPI.getAll();
      setCvs(response.cvs);
      if (response.cvs.length > 0) {
        const activeCv = response.cvs.find((cv: CV) => cv.is_active) || response.cvs[0];
        setSelectedCvId(activeCv.id);
        setSelectedCvData(activeCv);
        localStorage.setItem('activeCvId', activeCv.id.toString());
      }
    } catch (err) {
      console.error('Failed to load CVs');
    }
  };

  const handleCvChange = (cvId: number) => {
    setSelectedCvId(cvId);
    const cv = cvs.find((c: CV) => c.id === cvId);
    if (cv) {
      setSelectedCvData(cv);
    }
  };

  const handleGenerate = async () => {
    if (!selectedCvId || !jobDescription.trim()) {
      setError('Please select a CV and enter a job description');
      return;
    }

    setGenerating(true);
    setError(null);

    try {
      const response = await coverLetterAPI.generate(
        jobDescription,
        selectedCvId as number,
        companyName || undefined,
        jobTitle || undefined
      );
      setCoverLetter(response.cover_letter);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to generate cover letter');
    } finally {
      setGenerating(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(coverLetter);
    alert('Copied to clipboard!');
  };

  const handleDownload = () => {
    const blob = new Blob([coverLetter], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cover-letter-${companyName || 'job'}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default', py: 4 }}>
      <Container maxWidth="lg">
        {/* Header */}
        <Box sx={{ mb: 4, textAlign: 'center' }}>
          <Typography variant="h3" fontWeight={700} gutterBottom>
            AI Cover Letter Generator
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Generate personalized cover letters tailored to your target job
          </Typography>
        </Box>

        <Grid container spacing={4}>
          {/* Input Section */}
          <Grid item xs={12} md={6}>
            <Paper elevation={0} sx={{ p: 3, borderRadius: 3 }}>
              <Typography variant="h6" gutterBottom fontWeight={600}>
                Job Details
              </Typography>

              <FormControl fullWidth sx={{ mt: 2, mb: 2 }}>
                <InputLabel>Select CV</InputLabel>
                <Select
                  value={selectedCvId}
                  label="Select CV"
                  onChange={(e) => handleCvChange(e.target.value as number)}
                >
                  {cvs.map((cv) => (
                    <MenuItem key={cv.id} value={cv.id}>
                      {cv.file_name} ({cv.experience_years} yrs exp)
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              {/* CV Data Preview */}
              {selectedCvData && (
                <Paper 
                  elevation={0} 
                  sx={{ 
                    p: 2, 
                    mb: 2, 
                    bgcolor: 'primary.lighter', 
                    borderRadius: 2,
                    border: 1,
                    borderColor: 'primary.light',
                  }}
                >
                  <Typography variant="subtitle2" fontWeight={600} color="primary.main" gutterBottom>
                    📄 CV Data That Will Be Used:
                  </Typography>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                    <Typography variant="body2" color="text.secondary">
                      <strong>Skills:</strong>{' '}
                      {selectedCvData.skills && selectedCvData.skills.length > 0 
                        ? selectedCvData.skills.join(', ') 
                        : <em style={{ color: 'warning.main' }}>No skills parsed - AI will generate generic letter</em>}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      <strong>Experience:</strong>{' '}
                      {selectedCvData.experience_years > 0 
                        ? `${selectedCvData.experience_years} years` 
                        : <em style={{ color: 'warning.main' }}>Not specified</em>}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      <strong>Education:</strong>{' '}
                      {selectedCvData.education || <em style={{ color: 'warning.main' }}>Not specified</em>}
                    </Typography>
                  </Box>
                </Paper>
              )}

              <TextField
                fullWidth
                label="Company Name (Optional)"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                sx={{ mb: 2 }}
              />

              <TextField
                fullWidth
                label="Job Title (Optional)"
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
                sx={{ mb: 2 }}
              />

              <TextField
                fullWidth
                label="Job Description"
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                multiline
                rows={8}
                placeholder="Paste the job description here..."
                sx={{ mb: 2 }}
              />

              {error && (
                <Alert severity="error" sx={{ mb: 2 }}>
                  {error}
                </Alert>
              )}

              <Button
                fullWidth
                variant="contained"
                size="large"
                onClick={handleGenerate}
                disabled={generating || !selectedCvId}
                startIcon={generating ? <CircularProgress size={20} /> : <AutoFixHighIcon />}
              >
                {generating ? 'Generating...' : 'Generate Cover Letter'}
              </Button>

              {cvs.length === 0 && (
                <Alert severity="info" sx={{ mt: 2 }}>
                  No CVs found. Please upload a CV first on the home page.
                </Alert>
              )}
            </Paper>
          </Grid>

          {/* Output Section */}
          <Grid item xs={12} md={6}>
            <Paper 
              elevation={0} 
              sx={{ 
                p: 3, 
                borderRadius: 3, 
                height: '100%',
                bgcolor: (theme) => theme.palette.mode === 'dark' ? 'grey.800' : 'background.paper',
              }} 
            >
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6" fontWeight={600} color="text.primary">
                  Generated Cover Letter
                </Typography>
                {coverLetter && (
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <IconButton onClick={handleCopy} size="small" title="Copy" color="primary">
                      <ContentCopyIcon />
                    </IconButton>
                    <IconButton onClick={handleDownload} size="small" title="Download" color="primary">
                      <DownloadIcon />
                    </IconButton>
                  </Box>
                )}
              </Box>

              {generating ? (
                <Box sx={{ textAlign: 'center', py: 8 }}>
                  <CircularProgress size={48} sx={{ mb: 2 }} />
                  <Typography variant="body2" color="text.secondary">
                    AI is generating your personalized cover letter...
                  </Typography>
                </Box>
              ) : coverLetter ? (
                <Box
                  sx={{
                    whiteSpace: 'pre-wrap',
                    lineHeight: 1.8,
                    bgcolor: (theme) => theme.palette.mode === 'dark' ? 'grey.900' : 'grey.50',
                    p: 3,
                    borderRadius: 2,
                    maxHeight: '600px',
                    overflow: 'auto',
                    border: 1,
                    borderColor: 'divider',
                  }}
                >
                  <Typography 
                    variant="body1" 
                    sx={{ 
                      color: (theme) => theme.palette.mode === 'dark' ? '#ffffff' : 'text.primary',
                      fontSize: '1rem',
                      fontWeight: 400,
                      textShadow: (theme) => theme.palette.mode === 'dark' ? '0 0 1px rgba(255,255,255,0.3)' : 'none',
                      '& p': {
                        mb: 2,
                        color: (theme) => theme.palette.mode === 'dark' ? '#ffffff' : 'text.primary',
                      },
                    }}
                  >
                    {coverLetter}
                  </Typography>
                </Box>
              ) : (
                <Box
                  sx={{
                    textAlign: 'center',
                    py: 8,
                    color: 'text.secondary',
                  }}
                >
                  <AutoFixHighIcon sx={{ fontSize: 64, opacity: 0.3, mb: 2, color: 'text.secondary' }} />
                  <Typography variant="body2" color="text.secondary">
                    Your generated cover letter will appear here
                  </Typography>
                </Box>
              )}
            </Paper>
          </Grid>
        </Grid>

        {/* Tips Section */}
        <Paper elevation={0} sx={{ p: 3, borderRadius: 3, mt: 4 }}>
          <Typography variant="h6" gutterBottom fontWeight={600}>
            Tips for a Great Cover Letter
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} md={4}>
              <Typography variant="body2" color="text.secondary">
                ✓ <strong>Personalize it:</strong> Mention the company name and specific role
              </Typography>
            </Grid>
            <Grid item xs={12} md={4}>
              <Typography variant="body2" color="text.secondary">
                ✓ <strong>Highlight relevant skills:</strong> Match your experience to job requirements
              </Typography>
            </Grid>
            <Grid item xs={12} md={4}>
              <Typography variant="body2" color="text.secondary">
                ✓ <strong>Keep it concise:</strong> Aim for 250-350 words, 3-4 paragraphs
              </Typography>
            </Grid>
          </Grid>
        </Paper>
      </Container>
    </Box>
  );
}
