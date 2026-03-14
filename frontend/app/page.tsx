'use client';

import React from 'react';
import { Box, Container, Typography, Button, Grid, Paper } from '@mui/material';
import { motion } from 'framer-motion';
import Link from 'next/link';
import Logo from '@/components/Logo';
import CVUpload from '@/components/CVUpload';

export default function HomePage() {
  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      {/* Hero Section */}
      <Container maxWidth="lg" sx={{ py: 8 }}>
        <Grid container spacing={6} alignItems="center">
          <Grid item xs={12} md={6}>
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
            >
              <Typography variant="h2" gutterBottom sx={{ fontWeight: 700 }}>
                Find Your Dream Job with{' '}
                <Box component="span" sx={{ color: 'primary.main' }}>
                  AI
                </Box>
              </Typography>
              <Typography variant="h5" color="text.secondary" gutterBottom>
                Upload your CV and let AI find perfect job matches, generate cover letters, and help you apply smarter.
              </Typography>

              <Box sx={{ mt: 4, display: 'flex', gap: 2 }}>
                <Button component={Link} href="/chat" variant="contained" size="large" color="primary">
                  Start Chat Search
                </Button>
                <Button component={Link} href="/jobs" variant="outlined" size="large">
                  Browse Jobs
                </Button>
              </Box>

              <Grid container spacing={3} sx={{ mt: 4 }}>
                <Grid item xs={6}>
                  <Box sx={{ textAlign: 'center', p: 2, bgcolor: 'background.paper', borderRadius: 2, boxShadow: 1 }}>
                    <Typography variant="h4" sx={{ color: 'primary.main', fontWeight: 700 }}>
                      1000+
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Jobs Found Daily
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={6}>
                  <Box sx={{ textAlign: 'center', p: 2, bgcolor: 'background.paper', borderRadius: 2, boxShadow: 1 }}>
                    <Typography variant="h4" sx={{ color: 'success.main', fontWeight: 700 }}>
                      85%
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Match Accuracy
                    </Typography>
                  </Box>
                </Grid>
              </Grid>
            </motion.div>
          </Grid>

          <Grid item xs={12} md={6}>
            <motion.div
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              <Paper
                elevation={3}
                sx={{
                  p: 4,
                  borderRadius: 3,
                  bgcolor: 'background.paper',
                  textAlign: 'center',
                }}
              >
                <Typography variant="h5" gutterBottom fontWeight={600}>
                  Upload Your CV
                </Typography>
                <Typography variant="body2" color="text.secondary" mb={3}>
                  Supported formats: PDF, DOCX, TXT (Max 10MB)
                </Typography>
                <CVUpload />
              </Paper>
            </motion.div>
          </Grid>
        </Grid>

        {/* Features Section */}
        <Box sx={{ mt: 12 }}>
          <Typography variant="h3" textAlign="center" gutterBottom fontWeight={700}>
            How It Works
          </Typography>
          <Typography variant="body1" color="text.secondary" textAlign="center" mb={6}>
            Three simple steps to your dream job
          </Typography>

          <Grid container spacing={4}>
            <Grid item xs={12} md={4}>
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                viewport={{ once: true }}
              >
                <Paper
                  elevation={0}
                  sx={{
                    p: 4,
                    textAlign: 'center',
                    borderRadius: 3,
                    bgcolor: 'background.paper',
                    height: '100%',
                    border: 1,
                    borderColor: 'divider',
                  }}
                >
                  <Box
                    sx={{
                      width: 80,
                      height: 80,
                      borderRadius: '50%',
                      bgcolor: 'primary.light',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      mx: 'auto',
                      mb: 2,
                    }}
                  >
                    <Typography variant="h4" sx={{ color: 'primary.main' }}>
                      📄
                    </Typography>
                  </Box>
                  <Typography variant="h6" gutterBottom>
                    1. Upload CV
                  </Typography>
                  <Typography color="text.secondary">
                    Upload your CV and our AI will parse your skills, experience, and qualifications
                  </Typography>
                </Paper>
              </motion.div>
            </Grid>

            <Grid item xs={12} md={4}>
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
                viewport={{ once: true }}
              >
                <Paper
                  elevation={0}
                  sx={{
                    p: 4,
                    textAlign: 'center',
                    borderRadius: 3,
                    bgcolor: 'background.paper',
                    height: '100%',
                    border: 1,
                    borderColor: 'divider',
                  }}
                >
                  <Box
                    sx={{
                      width: 80,
                      height: 80,
                      borderRadius: '50%',
                      bgcolor: 'success.light',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      mx: 'auto',
                      mb: 2,
                    }}
                  >
                    <Typography variant="h4" sx={{ color: 'success.main' }}>
                      🔍
                    </Typography>
                  </Box>
                  <Typography variant="h6" gutterBottom>
                    2. Find Matches
                  </Typography>
                  <Typography color="text.secondary">
                    AI searches LinkedIn and job boards to find perfect matches for your profile
                  </Typography>
                </Paper>
              </motion.div>
            </Grid>

            <Grid item xs={12} md={4}>
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                viewport={{ once: true }}
              >
                <Paper
                  elevation={0}
                  sx={{
                    p: 4,
                    textAlign: 'center',
                    borderRadius: 3,
                    bgcolor: 'background.paper',
                    height: '100%',
                    border: 1,
                    borderColor: 'divider',
                  }}
                >
                  <Box
                    sx={{
                      width: 80,
                      height: 80,
                      borderRadius: '50%',
                      bgcolor: 'info.light',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      mx: 'auto',
                      mb: 2,
                    }}
                  >
                    <Typography variant="h4" sx={{ color: 'info.main' }}>
                      ✉️
                    </Typography>
                  </Box>
                  <Typography variant="h6" gutterBottom>
                    3. Apply Smart
                  </Typography>
                  <Typography color="text.secondary">
                    Generate personalized cover letters and apply with confidence
                  </Typography>
                </Paper>
              </motion.div>
            </Grid>
          </Grid>
        </Box>
      </Container>

      {/* Footer */}
      <Box sx={{ bgcolor: 'text.primary', color: 'white', py: 4, mt: 12 }}>
        <Container maxWidth="lg">
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Box sx={{ color: 'white' }}>
              <Logo size="small" showText={true} />
            </Box>
            <Typography variant="body2" sx={{ opacity: 0.7 }}>
              © 2024 AI Employee. All rights reserved.
            </Typography>
          </Box>
        </Container>
      </Box>
    </Box>
  );
}
