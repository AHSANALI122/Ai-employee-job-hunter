'use client';

import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Typography,
  Paper,
  Grid,
  Button,
  Switch,
  FormControlLabel,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Alert,
  IconButton,
  CircularProgress,
} from '@mui/material';
import { motion } from 'framer-motion';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import NotificationsIcon from '@mui/icons-material/Notifications';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ErrorIcon from '@mui/icons-material/Error';
import { alertsAPI } from '@/lib/api';
import { Alert as AlertType } from '@/lib/types';

const MotionPaper = motion(Paper);
const MotionBox = motion(Box);

export default function AlertsPage() {
  const [alerts, setAlerts] = useState<AlertType[]>([]);
  const [loading, setLoading] = useState(false);
  const [openDialog, setOpenDialog] = useState(false);
  const [editingAlert, setEditingAlert] = useState<AlertType | null>(null);
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    query: '',
    location: '',
    frequency: 'daily',
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadAlerts();
  }, []);

  const loadAlerts = async () => {
    try {
      setLoading(true);
      const response = await alertsAPI.getAll();
      setAlerts(response.alerts || []);
    } catch (err: any) {
      showNotification('error', 'Failed to load alerts');
      console.error('Failed to load alerts:', err);
    } finally {
      setLoading(false);
    }
  };

  const showNotification = (type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 4000);
  };

  const handleOpenDialog = (alert?: AlertType) => {
    if (alert) {
      setEditingAlert(alert);
      setFormData({
        name: alert.name,
        query: alert.search_criteria?.query || '',
        location: alert.search_criteria?.location || '',
        frequency: alert.frequency,
      });
    } else {
      setEditingAlert(null);
      setFormData({ name: '', query: '', location: '', frequency: 'daily' });
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingAlert(null);
    setFormData({ name: '', query: '', location: '', frequency: 'daily' });
  };

  const handleSave = async () => {
    if (!formData.name.trim()) {
      showNotification('error', 'Please enter an alert name');
      return;
    }
    if (!formData.query.trim()) {
      showNotification('error', 'Please enter job keywords');
      return;
    }

    try {
      setSaving(true);
      const searchCriteria = {
        query: formData.query,
        location: formData.location,
      };

      if (editingAlert) {
        await alertsAPI.update(editingAlert.id, {
          name: formData.name,
          frequency: formData.frequency,
          searchCriteria,
        });
        showNotification('success', 'Alert updated successfully!');
      } else {
        await alertsAPI.create(formData.name, searchCriteria, formData.frequency);
        showNotification('success', 'Alert created successfully!');
      }

      handleCloseDialog();
      loadAlerts();
    } catch (err: any) {
      console.error('Failed to save alert:', err);
      showNotification('error', err.response?.data?.detail || 'Failed to save alert. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (alertId: number) => {
    try {
      await alertsAPI.toggle(alertId);
      showNotification('success', 'Alert status updated');
      loadAlerts();
    } catch (err: any) {
      console.error('Failed to toggle alert:', err);
      showNotification('error', 'Failed to update alert status');
    }
  };

  const handleDelete = async (alertId: number) => {
    if (!confirm('Are you sure you want to delete this alert?')) return;

    try {
      await alertsAPI.delete(alertId);
      showNotification('success', 'Alert deleted successfully');
      loadAlerts();
    } catch (err: any) {
      console.error('Failed to delete alert:', err);
      showNotification('error', 'Failed to delete alert');
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default', pt: 4, pb: 4 }}>
      <Container maxWidth="lg">
        {/* Header */}
        <Box sx={{ mb: 4 }}>
          <MotionBox
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Typography variant="h3" fontWeight={700} gutterBottom>
              Job Alerts
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Get notified when new jobs matching your criteria are posted
            </Typography>
          </MotionBox>
        </Box>

        {/* Notification */}
        {notification && (
          <MotionBox
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            sx={{ mb: 3 }}
          >
            <Alert
              severity={notification.type}
              onClose={() => setNotification(null)}
              icon={notification.type === 'success' ? <CheckCircleIcon /> : <ErrorIcon />}
            >
              {notification.message}
            </Alert>
          </MotionBox>
        )}

        {/* Create Alert Button */}
        <MotionBox
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => handleOpenDialog()}
            sx={{ mb: 4 }}
          >
            Create Alert
          </Button>
        </MotionBox>

        {/* Alerts List */}
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
            <CircularProgress />
          </Box>
        ) : alerts.length === 0 ? (
          <MotionPaper
            elevation={0}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            sx={{ p: 6, textAlign: 'center', borderRadius: 3 }}
          >
            <NotificationsIcon sx={{ fontSize: 80, color: 'text.secondary', opacity: 0.3, mb: 2 }} />
            <Typography variant="h5" gutterBottom>
              No alerts yet
            </Typography>
            <Typography variant="body2" color="text.secondary" mb={3}>
              Create your first job alert to get notified about new opportunities
            </Typography>
            <Button variant="contained" onClick={() => handleOpenDialog()}>
              Create Alert
            </Button>
          </MotionPaper>
        ) : (
          <Grid container spacing={3}>
            {alerts.map((alert, index) => (
              <Grid item xs={12} md={6} key={alert.id}>
                <MotionPaper
                  elevation={0}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  sx={{
                    p: 3,
                    borderRadius: 3,
                    border: 1,
                    borderColor: alert.is_active ? 'primary.main' : 'divider',
                    position: 'relative',
                    overflow: 'hidden',
                    '&::before': {
                      content: '""',
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      width: 4,
                      height: '100%',
                      bgcolor: alert.is_active ? 'primary.main' : 'divider',
                    },
                  }}
                >
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                    <Box>
                      <Typography variant="h6" fontWeight={600}>
                        {alert.name}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {alert.search_criteria?.query || 'All jobs'}
                        {alert.search_criteria?.location && ` • ${alert.search_criteria.location}`}
                      </Typography>
                    </Box>
                    <FormControlLabel
                      control={
                        <Switch
                          checked={alert.is_active}
                          onChange={() => handleToggle(alert.id)}
                          color="primary"
                        />
                      }
                      label={alert.is_active ? 'Active' : 'Inactive'}
                    />
                  </Box>

                  <Box sx={{ display: 'flex', gap: 1, mb: 2, flexWrap: 'wrap' }}>
                    <Chip label={alert.frequency} size="small" variant="outlined" />
                    {alert.last_job_count > 0 && (
                      <Chip
                        label={`${alert.last_job_count} jobs found`}
                        size="small"
                        color="success"
                        icon={<CheckCircleIcon />}
                      />
                    )}
                  </Box>

                  <Typography variant="caption" color="text.secondary">
                    {alert.last_run
                      ? `Last run: ${new Date(alert.last_run).toLocaleString()}`
                      : 'Never run'}
                  </Typography>

                  <Box sx={{ display: 'flex', gap: 1, mt: 2 }}>
                    <IconButton size="small" onClick={() => handleOpenDialog(alert)} color="primary">
                      <EditIcon />
                    </IconButton>
                    <IconButton size="small" onClick={() => handleDelete(alert.id)} color="error">
                      <DeleteIcon />
                    </IconButton>
                  </Box>
                </MotionPaper>
              </Grid>
            ))}
          </Grid>
        )}

        {/* Create/Edit Dialog */}
        <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
          <DialogTitle>
            {editingAlert ? 'Edit Alert' : 'Create Job Alert'}
          </DialogTitle>
          <DialogContent>
            <TextField
              autoFocus
              fullWidth
              label="Alert Name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              sx={{ mt: 2 }}
              placeholder="e.g., Remote Software Engineer Jobs"
            />
            <TextField
              fullWidth
              label="Job Keywords"
              value={formData.query}
              onChange={(e) => setFormData({ ...formData, query: e.target.value })}
              sx={{ mt: 2 }}
              placeholder="e.g., Software Engineer, Frontend Developer"
              required
            />
            <TextField
              fullWidth
              label="Location"
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              sx={{ mt: 2 }}
              placeholder="e.g., Remote, New York, San Francisco"
            />
            <TextField
              select
              fullWidth
              label="Frequency"
              value={formData.frequency}
              onChange={(e) => setFormData({ ...formData, frequency: e.target.value })}
              sx={{ mt: 2 }}
            >
              <MenuItem value="hourly">Hourly</MenuItem>
              <MenuItem value="daily">Daily</MenuItem>
              <MenuItem value="weekly">Weekly</MenuItem>
            </TextField>
          </DialogContent>
          <DialogActions sx={{ p: 2 }}>
            <Button onClick={handleCloseDialog} disabled={saving}>
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              variant="contained"
              disabled={saving || !formData.name || !formData.query}
              startIcon={saving ? <CircularProgress size={20} /> : <AddIcon />}
            >
              {saving ? 'Saving...' : editingAlert ? 'Save Changes' : 'Create Alert'}
            </Button>
          </DialogActions>
        </Dialog>
      </Container>
    </Box>
  );
}
