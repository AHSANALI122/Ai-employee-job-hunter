'use client';

import React from 'react';
import { Box, Typography, useTheme } from '@mui/material';

interface LogoProps {
  size?: 'small' | 'medium' | 'large';
  showText?: boolean;
}

export const Logo: React.FC<LogoProps> = ({ 
  size = 'medium', 
  showText = true 
}) => {
  const theme = useTheme();
  
  const sizeMap = {
    small: 32,
    medium: 48,
    large: 120,
  };
  
  const iconSize = sizeMap[size];
  const fontSize = size === 'small' ? '1rem' : size === 'medium' ? '1.25rem' : '2rem';
  
  return (
    <Box 
      sx={{ 
        display: 'flex', 
        alignItems: 'center', 
        gap: 1,
        flexDirection: size === 'large' ? 'column' : 'row'
      }}
    >
      {/* AI + Briefcase Icon */}
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Briefcase Body */}
        <rect
          x="8"
          y="14"
          width="32"
          height="26"
          rx="3"
          fill={theme.palette.primary.main}
          opacity="0.9"
        />
        
        {/* Briefcase Handle */}
        <path
          d="M18 14V10C18 8.34315 19.3431 7 21 7H27C28.6569 7 30 8.34315 30 10V14"
          stroke={theme.palette.primary.main}
          strokeWidth="3"
          strokeLinecap="round"
        />
        
        {/* AI Circuit Pattern */}
        <circle cx="16" cy="24" r="3" fill={theme.palette.common.white} />
        <circle cx="32" cy="24" r="3" fill={theme.palette.common.white} />
        <circle cx="24" cy="30" r="3" fill={theme.palette.common.white} />
        
        {/* Circuit Lines */}
        <path
          d="M16 24L24 30L32 24"
          stroke={theme.palette.common.white}
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        
        {/* AI Spark/Dot */}
        <circle cx="24" cy="18" r="2" fill={theme.palette.success.main} />
      </svg>
      
      {/* Logo Text */}
      {showText && (
        <Typography
          variant="h5"
          sx={{
            fontSize,
            fontWeight: 700,
            background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
            backgroundClip: 'text',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            letterSpacing: '-0.02em',
          }}
        >
          AI Employee
        </Typography>
      )}
    </Box>
  );
};

export default Logo;
