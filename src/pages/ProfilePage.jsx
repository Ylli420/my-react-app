import React, { useEffect, useState } from 'react';
import axios from '../axios';
import { removeToken } from '../auth';
import { useNavigate } from 'react-router-dom';
import ChangePasswordForm from '../components/ChangePasswordForm';
import DashboardLayout from '../components/DashboardLayout';
import { CgProfile } from "react-icons/cg";
import {
  Typography,
  Box,
  List,
  ListItem,
  ListItemText,
  Button,
  Divider,
  CircularProgress,
  TextField,
  Stack,
  useTheme,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Collapse
} from '@mui/material';

const ProfilePage = () => {
  const [user, setUser] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  const [editName, setEditName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMessage, setProfileMessage] = useState('');
  const [profileError, setProfileError] = useState('');

  const [filterType, setFilterType] = useState('all');
  const [showPasswordForm, setShowPasswordForm] = useState(false);

  const navigate = useNavigate();
  const theme = useTheme();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const resUser = await axios.get('/profile');
        setUser(resUser.data);
        setEditName(resUser.data.name);
        setEditEmail(resUser.data.email);

        const resTx = await axios.get('/transactions');
        setTransactions(resTx.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleLogout = () => {
    removeToken();
    navigate('/');
  };

  const handleProfileSave = async () => {
    setSavingProfile(true);
    setProfileMessage('');
    setProfileError('');
    try {
      const res = await axios.put('/profile', {
        name: editName,
        email: editEmail,
      });
      setUser(res.data);
      setProfileMessage('Profile updated successfully!');
    } catch (err) {
      setProfileError(err.response?.data?.message || 'Failed to update profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const filteredTransactions =
  filterType === 'all'
    ? transactions
    : transactions.filter(tx => tx.type.toLowerCase() === filterType.toLowerCase());

  return (
    <DashboardLayout>
      <Box sx={{ maxWidth: 700, mx: 'auto', p: { xs: 2, sm: 3, md: 4 } }}>
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', mt: 8 }}>
            <CircularProgress />
          </Box>
        ) : user ? (
          <>
           <Typography
  mt={{ md: 2, xs: 6, sm: 6 }}
  ml={{ md: 14, xs: 8, sm: 8 }}
  variant="h4"
  fontWeight="bold"
  gutterBottom
  color="text.primary"
  display="flex"
  alignItems="center"
  gap={1}
>
              <CgProfile />
              Profile & User Management
            </Typography>
            {/* Profile Edit Form */}
            <Box component="form" noValidate autoComplete="off" sx={{ mb: 5 }}>
              <Stack spacing={3}>
                <TextField
                  label="Name"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  fullWidth
                  disabled={savingProfile}
                />
                <TextField
                  label="Email"
                  type="email"
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  fullWidth
                  disabled={savingProfile}
                />
                <Stack direction="row" spacing={2} alignItems="center">
                  <Button
                    variant="contained"
                    onClick={handleProfileSave}
                    disabled={savingProfile}
                    size="large"
                    sx={{ flexGrow: 1 }}
                  >
                    {savingProfile ? 'Saving...' : 'Save Profile'}
                  </Button>
                  <Button
                    variant="outlined"
                    color="success"
                    onClick={handleLogout}
                    size="large"
                  >
                    Logout
                  </Button>
                </Stack>

                {profileMessage && (
                  <Typography color="success.main" fontWeight={600}>
                    {profileMessage}
                  </Typography>
                )}
                {profileError && (
                  <Typography color="error.main" fontWeight={600}>
                    {profileError}
                  </Typography>
                )}
              </Stack>
            </Box>

            <Divider sx={{ mb: 4 }} />

            {/* Transactions Dropdown Filter */}
            <FormControl fullWidth sx={{ mb: 2 }}>
              <InputLabel>Filter Transactions</InputLabel>
              <Select
                value={filterType}
                label="Filter Transactions"
                onChange={(e) => setFilterType(e.target.value)}
              >
                <MenuItem value="all">All</MenuItem>
                <MenuItem value="income">Income</MenuItem>
                <MenuItem value="expense">Expense</MenuItem>
              </Select>
            </FormControl>

            {/* Transactions List */}
            <Typography variant="h5" fontWeight="bold" gutterBottom color="text.primary">
              Your Transactions
            </Typography>
            <List disablePadding>
  {filteredTransactions.map((tx) => (
    <ListItem
      key={tx.id}
      sx={{
        bgcolor: tx.type === 'income' ? theme.palette.info.light : theme.palette.warning.light,
        mb: 1,
        borderRadius: 2,
        px: 2,
        boxShadow: 1,
        '&:hover': {
          boxShadow: 4,
          transform: 'scale(1.02)',
          transition: 'all 0.2s ease-in-out',
          cursor: 'default',
        },
      }}
    >
     <ListItemText
  primary={`${tx.type.toUpperCase()} — ${tx.category?.name || 'No category'} — $${Number(tx.amount).toFixed(2)}`}
  secondary={`Date: ${new Date(tx.date).toLocaleDateString()}`}
  primaryTypographyProps={{ fontWeight: 'bold' }}
/>
    </ListItem>
  ))}
</List>
            <Divider sx={{ my: 4 }} />

            {/* Change Password Dropdown */}
            <Button
              variant="outlined"
              fullWidth
              onClick={() => setShowPasswordForm(!showPasswordForm)}
              sx={{ mb: 2 }}
            >
              {showPasswordForm ? 'Hide Change Password' : 'Change Password'}
            </Button>
            <Collapse in={showPasswordForm}>
              <ChangePasswordForm />
            </Collapse>
          </>
        ) : (
          <Typography color="error.main" textAlign="center" mt={4}>
            Unable to load user data.
          </Typography>
        )}
      </Box>
    </DashboardLayout>
  );
};

export default ProfilePage;
