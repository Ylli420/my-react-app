import { useState } from 'react';
import axios from '../axios';
import { TextField, Button, Typography, Box } from '@mui/material';

const ChangePasswordForm = () => {
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Basic client-side validation
    if (newPassword !== confirmPassword) {
      setError("New passwords don't match.");
      setMessage('');
      return;
    }

    setLoading(true);
    setError('');
    setMessage('');

    try {
      const res = await axios.post('/change-password', {
        old_password: oldPassword,
        new_password: newPassword,
        new_password_confirmation: confirmPassword,
      });

      setMessage(res.data.message || 'Password updated successfully!');
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setError(err.response?.data?.error || 'Something went wrong.');
      setMessage('');
    } finally {
      setLoading(false);
    }
  };

  // Clear messages on input change
  const handleInputChange = (setter) => (e) => {
    setter(e.target.value);
    setError('');
    setMessage('');
  };

  const isSubmitDisabled =
    !oldPassword || !newPassword || !confirmPassword || newPassword !== confirmPassword || loading;

  return (
    <Box component="form" onSubmit={handleSubmit} sx={{ mt: 4 }}>
      <Typography variant="h5" fontWeight="bold" gutterBottom  color="text.primary">
        Change Password
      </Typography>

      <TextField
        label="Old Password"
        type="password"
        fullWidth
        margin="normal"
        value={oldPassword}
        onChange={handleInputChange(setOldPassword)}
        required
        aria-label="Old Password"
        disabled={loading}
      />

      <TextField
        label="New Password"
        type="password"
        fullWidth
        margin="normal"
        value={newPassword}
        onChange={handleInputChange(setNewPassword)}
        required
        aria-label="New Password"
        disabled={loading}
      />

      <TextField
        label="Confirm New Password"
        type="password"
        fullWidth
        margin="normal"
        value={confirmPassword}
        onChange={handleInputChange(setConfirmPassword)}
        required
        aria-label="Confirm New Password"
        disabled={loading}
        error={confirmPassword && newPassword !== confirmPassword}
        helperText={
          confirmPassword && newPassword !== confirmPassword ? "Passwords don't match." : ''
        }
      />

      <Button
        type="submit"
        variant="contained"
        color="primary"
        sx={{ mt: 2 }}
        disabled={isSubmitDisabled}
      >
        {loading ? 'Updating...' : 'Update Password'}
      </Button>

      {message && (
        <Typography color="success.main" sx={{ mt: 2 }}>
          {message}
        </Typography>
      )}
      {error && (
        <Typography color="error.main" sx={{ mt: 2 }}>
          {error}
        </Typography>
      )}
    </Box>
  );
};

export default ChangePasswordForm;
