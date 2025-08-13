import React, { useEffect, useState } from 'react';
import axios from '../axios';
import {
  Box,
  Card,
  CardHeader,
  List,
  ListItem,
  ListItemAvatar,
  Avatar,
  ListItemText,
  Divider,
  IconButton,
  Snackbar,
  Alert,
  CircularProgress,
  Button,
  Typography,
} from '@mui/material';
import NotificationsIcon from '@mui/icons-material/Notifications';
import CloseIcon from '@mui/icons-material/Close';

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [snackbarOpen, setSnackbarOpen] = useState(false);

  const fetchNotifications = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const { data } = await axios.get('/notifications');
      setNotifications(data);
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to load notifications.');
      setSnackbarOpen(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const handleDismiss = (index) => {
    setNotifications((prev) => prev.filter((_, i) => i !== index));
  };

  const handleMarkAllRead = () => {
    setNotifications([]);
  };

  return (
    <Box display="flex" justifyContent="center" p={4} mt={5}>
      <Card sx={{ width: 500 }}>
        <CardHeader
          avatar={<NotificationsIcon color="primary" />}
          title="Notifications"
          action={
            notifications.length > 0 && (
              <Button onClick={handleMarkAllRead}>Mark all as read</Button>
            )
          }
        />
        <Divider />

        {loading ? (
          <Box textAlign="center" p={4}>
            <CircularProgress />
          </Box>
        ) : (
          <>
            {notifications.length === 0 ? (
              <Box textAlign="center" p={3}>
                <Typography color="text.secondary">
                  No notifications to show.
                </Typography>
              </Box>
            ) : (
              <List>
                {notifications.map((note, index) => (
                  <React.Fragment key={index}>
                    <ListItem
                      secondaryAction={
                        <IconButton edge="end" onClick={() => handleDismiss(index)}>
                          <CloseIcon fontSize="small" />
                        </IconButton>
                      }
                    >
                      <ListItemAvatar>
                        <Avatar sx={{ bgcolor: 'primary.main' }}>
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText primary={note} />
                    </ListItem>
                    {index < notifications.length - 1 && <Divider component="li" />}
                  </React.Fragment>
                ))}
              </List>
            )}
          </>
        )}
      </Card>

      <Snackbar
        open={snackbarOpen}
        autoHideDuration={6000}
        onClose={() => setSnackbarOpen(false)}
      >
        <Alert
          onClose={() => setSnackbarOpen(false)}
          severity="error"
          sx={{ width: '100%' }}
        >
          {errorMsg}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default Notifications;