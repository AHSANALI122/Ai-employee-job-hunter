'use client';

import React from 'react';
import { IconButton, Tooltip } from '@mui/material';
import { motion } from 'framer-motion';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import LightModeIcon from '@mui/icons-material/LightMode';
import { useThemeMode } from '@/theme/ThemeContext';

const MotionIconButton = motion(IconButton);

export const ThemeToggle: React.FC = () => {
  const { mode, toggleMode } = useThemeMode();

  return (
    <Tooltip title={`Switch to ${mode === 'dark' ? 'light' : 'dark'} mode`}>
      <MotionIconButton
        onClick={toggleMode}
        size="large"
        sx={{
          bgcolor: 'background.paper',
          boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)',
          '&:hover': {
            bgcolor: 'primary.main',
            color: 'white',
            boxShadow: '0 4px 16px rgba(37, 99, 235, 0.4)',
            transform: 'rotate(15deg) scale(1.1)',
          },
        }}
        initial={false}
        animate={{
          rotate: mode === 'dark' ? 180 : 0,
          scale: 1,
        }}
        whileHover={{ scale: 1.15 }}
        whileTap={{ scale: 0.9 }}
        transition={{
          type: 'spring',
          stiffness: 400,
          damping: 17,
        }}
      >
        {mode === 'dark' ? (
          <LightModeIcon sx={{ fontSize: 24 }} />
        ) : (
          <DarkModeIcon sx={{ fontSize: 24 }} />
        )}
      </MotionIconButton>
    </Tooltip>
  );
};

export default ThemeToggle;
