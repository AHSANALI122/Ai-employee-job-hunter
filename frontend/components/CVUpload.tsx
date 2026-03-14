'use client';

import React, { useState } from 'react';
import {
  Box,
  Container,
  Typography,
  Paper,
  Grid,
  TextField,
  Button,
  Chip,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  CircularProgress,
} from '@mui/material';
import { useDropzone } from 'react-dropzone';
import { cvAPI } from '@/lib/api';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';

export const CVUpload: React.FC = () => {
  const [uploading, setUploading] = useState(false);
  const [uploaded, setUploaded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cvData, setCvData] = useState<any>(null);

  const onDrop = async (acceptedFiles: File[]) => {
    if (acceptedFiles.length === 0) return;

    const file = acceptedFiles[0];
    setUploading(true);
    setError(null);

    try {
      const response = await cvAPI.upload(file);
      setCvData(response);
      setUploaded(true);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/msword': ['.doc'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'text/plain': ['.txt'],
    },
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024, // 10MB
  });

  if (uploaded && cvData) {
    return (
      <Paper
        elevation={0}
        sx={{
          p: 3,
          borderRadius: 3,
          bgcolor: 'success.light',
          color: 'success.dark',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
          <CheckCircleIcon sx={{ fontSize: 40 }} />
          <Typography variant="h6" fontWeight={600}>
            CV Uploaded Successfully!
          </Typography>
        </Box>

        <Typography variant="body2" gutterBottom>
          <strong>File:</strong> {cvData.file_name}
        </Typography>
        <Typography variant="body2" gutterBottom>
          <strong>Skills Found:</strong> {cvData.skills_found}
        </Typography>

        {cvData.parsed_data?.skills && (
          <Box sx={{ mt: 2, display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            {cvData.parsed_data.skills.slice(0, 10).map((skill: string, index: number) => (
              <Chip
                key={index}
                label={skill}
                size="small"
                sx={{ bgcolor: 'white', color: 'success.dark' }}
              />
            ))}
          </Box>
        )}

        <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
          <Button variant="contained" href="/jobs" size="small">
            Find Jobs
          </Button>
          <Button variant="outlined" onClick={() => setUploaded(false)} size="small">
            Upload Another
          </Button>
        </Box>
      </Paper>
    );
  }

  return (
    <Box>
      <div
        {...getRootProps()}
        style={{
          border: `2px dashed ${isDragActive ? '#2563EB' : '#E2E8F0'}`,
          borderRadius: '12px',
          padding: '32px',
          textAlign: 'center',
          cursor: 'pointer',
          backgroundColor: isDragActive ? '#DBEAFE' : 'transparent',
          transition: 'all 0.2s ease',
        }}
      >
        <input {...getInputProps()} />
        <CloudUploadIcon sx={{ fontSize: 64, color: 'primary.main', mb: 2 }} />
        <Typography variant="h6" gutterBottom>
          {isDragActive ? 'Drop your CV here' : 'Drag & drop your CV'}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          or click to browse (PDF, DOCX, TXT)
        </Typography>
        <Typography variant="caption" color="text.secondary" display="block" mt={1}>
          Maximum file size: 10MB
        </Typography>
      </div>

      {uploading && (
        <Box sx={{ mt: 3, textAlign: 'center' }}>
          <CircularProgress size={24} sx={{ mr: 1 }} />
          <Typography variant="body2" color="text.secondary">
            Uploading and parsing your CV...
          </Typography>
        </Box>
      )}

      {error && (
        <Alert severity="error" sx={{ mt: 2 }}>
          {error}
        </Alert>
      )}
    </Box>
  );
};

export default CVUpload;
