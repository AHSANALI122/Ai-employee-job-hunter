'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  Box,
  Container,
  Paper,
  Typography,
  TextField,
  IconButton,
  Avatar,
  CircularProgress,
  Alert,
  Chip,
  useTheme,
  alpha,
} from '@mui/material';
import { motion, AnimatePresence } from 'framer-motion';
import SendIcon from '@mui/icons-material/Send';
import SmartToyIcon from '@mui/icons-material/SmartToy';
import PersonIcon from '@mui/icons-material/Person';
import AutoFixHighIcon from '@mui/icons-material/AutoFixHigh';
import { chatAPI } from '@/lib/api';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

const MotionPaper = motion(Paper);
const MotionBox = motion(Box);
const MotionChip = motion(Chip);
const MotionAvatar = motion(Avatar);
const MotionIconButton = motion(IconButton);
const MotionAlert = motion(Alert);

export const ChatInterface: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cvId, setCvId] = useState<number | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const theme = useTheme();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    const storedCvId = localStorage.getItem('activeCvId');
    if (storedCvId) {
      setCvId(parseInt(storedCvId));
    }
  }, []);

  const sendMessage = async () => {
    if (!input.trim() || loading) return;

    const userMessage: Message = {
      role: 'user',
      content: input.trim(),
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setLoading(true);
    setError(null);

    try {
      const response = await chatAPI.sendMessage(userMessage.content, cvId || undefined);

      const assistantMessage: Message = {
        role: 'assistant',
        content: response.response,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (err: any) {
      setError('Failed to get response. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const suggestedQuestions = [
    "Find me remote software engineer jobs",
    "Show jobs matching my CV",
    "What skills are most in demand?",
    "Generate a cover letter for a senior developer position",
  ];

  const isDarkMode = theme.palette.mode === 'dark';

  return (
    <Box
      sx={{
        minHeight: '100vh',
        bgcolor: 'background.default',
        py: 4,
        transition: 'all 0.3s ease',
      }}
    >
      <Container maxWidth="lg">
        {/* Header */}
        <Box sx={{ mb: 4 }}>
          <MotionBox
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Typography
              variant="h4"
              sx={{
                mt: 2,
                mb: 1,
                fontWeight: 700,
                background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
                backgroundClip: 'text',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              AI Job Search Assistant
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Ask me anything about jobs, careers, or your job search
            </Typography>
          </MotionBox>
        </Box>

        {/* Chat Area */}
        <MotionPaper
          elevation={3}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          sx={{
            height: '600px',
            display: 'flex',
            flexDirection: 'column',
            borderRadius: 4,
            overflow: 'hidden',
            bgcolor: alpha(theme.palette.background.paper, 0.8),
            backdropFilter: 'blur(10px)',
            boxShadow: isDarkMode
              ? '0 8px 32px rgba(0, 0, 0, 0.4)'
              : '0 8px 32px rgba(0, 0, 0, 0.1)',
          }}
        >
          {/* Messages */}
          <Box
            sx={{
              flex: 1,
              overflow: 'auto',
              p: 3,
              display: 'flex',
              flexDirection: 'column',
              gap: 2,
              '&::-webkit-scrollbar': {
                width: 6,
              },
              '&::-webkit-scrollbar-track': {
                bgcolor: theme.palette.background.default,
              },
              '&::-webkit-scrollbar-thumb': {
                bgcolor: theme.palette.divider,
                borderRadius: 3,
              },
            }}
          >
            <AnimatePresence>
              {messages.length === 0 ? (
                <MotionBox
                  key="empty"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.3 }}
                  sx={{ textAlign: 'center', py: 8 }}
                >
                  <MotionBox
                    animate={{
                      y: [0, -10, 0],
                    }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                  >
                    <AutoFixHighIcon
                      sx={{
                        fontSize: 80,
                        color: 'primary.main',
                        mb: 2,
                        opacity: 0.6,
                        filter: `drop-shadow(0 0 20px ${alpha(theme.palette.primary.main, 0.5)})`,
                      }}
                    />
                  </MotionBox>
                  <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                    Start a conversation
                  </Typography>
                  <Typography variant="body2" color="text.secondary" mb={3}>
                    Ask me to find jobs, review your CV, or help with your job search
                  </Typography>
                  <Box
                    sx={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: 1,
                      justifyContent: 'center',
                    }}
                  >
                    {suggestedQuestions.map((question, index) => (
                      <MotionChip
                        key={index}
                        label={question}
                        onClick={() => setInput(question)}
                        clickable
                        color="primary"
                        variant="outlined"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        whileHover={{ scale: 1.05, y: -2 }}
                        whileTap={{ scale: 0.95 }}
                        sx={{
                          borderRadius: 2,
                          fontWeight: 500,
                        }}
                      />
                    ))}
                  </Box>
                </MotionBox>
              ) : (
                <>
                  {messages.map((message, index) => (
                    <MotionBox
                      key={index}
                      initial={{ opacity: 0, y: 20, scale: 0.9 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      transition={{
                        type: 'spring',
                        stiffness: 500,
                        damping: 30,
                      }}
                      sx={{
                        display: 'flex',
                        gap: 2,
                        justifyContent: message.role === 'user' ? 'flex-end' : 'flex-start',
                      }}
                    >
                      {message.role === 'assistant' && (
                        <MotionAvatar
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          transition={{ delay: 0.2, type: 'spring' }}
                        >
                          <Avatar
                            sx={{
                              bgcolor: theme.palette.primary.main,
                              boxShadow: `0 4px 12px ${alpha(theme.palette.primary.main, 0.4)}`,
                            }}
                          >
                            <SmartToyIcon />
                          </Avatar>
                        </MotionAvatar>
                      )}
                      <MotionPaper
                        elevation={0}
                        initial={{ opacity: 0, x: message.role === 'user' ? 20 : -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.1 }}
                        sx={{
                          p: 2,
                          borderRadius: 3,
                          bgcolor:
                            message.role === 'user'
                              ? theme.palette.primary.main
                              : alpha(theme.palette.primary.main, 0.08),
                          color: message.role === 'user' ? 'white' : 'text.primary',
                          maxWidth: '70%',
                          position: 'relative',
                          '&::before': {
                            content: '""',
                            position: 'absolute',
                            width: 12,
                            height: 12,
                            bgcolor:
                              message.role === 'user'
                                ? theme.palette.primary.main
                                : alpha(theme.palette.primary.main, 0.08),
                            bottom: 0,
                            left: message.role === 'user' ? 'auto' : -6,
                            right: message.role === 'user' ? -6 : 'auto',
                            transform:
                              message.role === 'user'
                                ? 'rotate(45deg) translateY(50%)'
                                : 'rotate(45deg) translateY(50%)',
                            borderRadius: 2,
                          },
                        }}
                      >
                        <Typography
                          variant="body1"
                          sx={{
                            lineHeight: 1.6,
                            '& strong': {
                              fontWeight: 700,
                              color: message.role === 'user' ? 'white' : 'primary.main',
                            },
                          }}
                        >
                          {message.content}
                        </Typography>
                        <Typography
                          variant="caption"
                          sx={{
                            display: 'block',
                            mt: 1,
                            opacity: 0.7,
                            fontSize: '0.75rem',
                          }}
                        >
                          {message.timestamp.toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </Typography>
                      </MotionPaper>
                      {message.role === 'user' && (
                        <MotionAvatar
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          transition={{ delay: 0.2, type: 'spring' }}
                        >
                          <Avatar sx={{ bgcolor: alpha(theme.palette.secondary.main, 0.8) }}>
                            <PersonIcon />
                          </Avatar>
                        </MotionAvatar>
                      )}
                    </MotionBox>
                  ))}
                  {loading && (
                    <MotionBox
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      sx={{ display: 'flex', gap: 2 }}
                    >
                      <Avatar sx={{ bgcolor: 'primary.main' }}>
                        <SmartToyIcon />
                      </Avatar>
                      <Paper
                        elevation={0}
                        sx={{
                          p: 2,
                          borderRadius: 3,
                          bgcolor: alpha(theme.palette.primary.main, 0.08),
                          display: 'flex',
                          alignItems: 'center',
                          gap: 1,
                        }}
                      >
                        <CircularProgress size={20} thickness={5} />
                        <Typography variant="body2" color="text.secondary">
                          Thinking...
                        </Typography>
                      </Paper>
                    </MotionBox>
                  )}
                  <div ref={messagesEndRef} />
                </>
              )}
            </AnimatePresence>
          </Box>

          {/* Error Alert */}
          <AnimatePresence>
            {error && (
              <MotionBox
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                sx={{ mx: 3 }}
              >
                <Alert severity="error" onClose={() => setError(null)}>
                  {error}
                </Alert>
              </MotionBox>
            )}
          </AnimatePresence>

          {/* Input Area */}
          <Box
            sx={{
              p: 2,
              borderTop: 1,
              borderColor: 'divider',
              display: 'flex',
              gap: 2,
              bgcolor: alpha(theme.palette.background.default, 0.5),
            }}
          >
            <Box
              flex={1}
              sx={{ transition: 'transform 0.2s ease' }}
            >
              <TextField
                fullWidth
                multiline
                maxRows={4}
                placeholder="Type your message..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={handleKeyPress}
                disabled={loading}
                variant="outlined"
                size="medium"
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 3,
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      '& .MuiOutlinedInput-notchedOutline': {
                        borderColor: theme.palette.primary.main,
                        borderWidth: 2,
                      },
                    },
                    '&.Mui-focused': {
                      boxShadow: `0 0 0 3px ${alpha(theme.palette.primary.main, 0.2)}`,
                    },
                  },
                }}
              />
            </Box>
            <MotionIconButton
              color="primary"
              onClick={sendMessage}
              disabled={loading || !input.trim()}
              whileHover={{ scale: 1.1, rotate: -10 }}
              whileTap={{ scale: 0.9 }}
              sx={{
                width: 56,
                height: 56,
                bgcolor: theme.palette.primary.main,
                color: 'white',
                boxShadow: `0 4px 14px ${alpha(theme.palette.primary.main, 0.4)}`,
                '&:hover': {
                  bgcolor: theme.palette.primary.dark,
                  boxShadow: `0 6px 20px ${alpha(theme.palette.primary.main, 0.5)}`,
                },
                '&.Mui-disabled': {
                  bgcolor: theme.palette.action.disabled,
                  color: theme.palette.action.disabled,
                },
              }}
            >
              <SendIcon sx={{ fontSize: 24 }} />
            </MotionIconButton>
          </Box>
        </MotionPaper>

        {/* CV Status */}
        {!cvId && (
          <MotionAlert
            severity="info"
            sx={{ mt: 3 }}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Typography variant="body2">
              <strong>No CV selected.</strong> Upload a CV to get personalized job recommendations.
            </Typography>
          </MotionAlert>
        )}
      </Container>
    </Box>
  );
};

export default ChatInterface;
