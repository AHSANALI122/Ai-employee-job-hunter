'use client';

import React from 'react';
import { Box, Container, Typography } from '@mui/material';
import ChatInterface from '@/components/ChatInterface';
import Logo from '@/components/Logo';

export default function ChatPage() {
  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <ChatInterface />
    </Box>
  );
}
