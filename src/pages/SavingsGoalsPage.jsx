import React, { useEffect, useState, useCallback } from 'react';
import axios from '../axios';
import {
  Box,
  Typography,
  TextField,
  Button,
  CircularProgress,
  Stack,
  LinearProgress,
  useTheme,
  useMediaQuery,
  Card,
  CardContent,
  IconButton,
  Grid,
  Divider,
  Pagination,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import { motion, AnimatePresence } from 'framer-motion';

const ITEMS_PER_PAGE = 5;

const SavingsGoalsPage = () => {
  const [goals, setGoals] = useState([]);
  const [form, setForm] = useState({
    goal_name: '',
    target_amount: '',
    current_amount: '',
    target_date: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [editingGoalId, setEditingGoalId] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const resetForm = () => {
    setForm({
      goal_name: '',
      target_amount: '',
      current_amount: '',
      target_date: '',
    });
  };

  const fetchGoals = useCallback(async () => {
    try {
      const res = await axios.get('/savings-goals');
      setGoals(res.data);
    } catch (err) {
      console.error('Error fetching goals:', err);
      setError('Failed to fetch savings goals.');
    } finally {
      setFetching(false);
    }
  }, []);

  useEffect(() => {
    fetchGoals();
  }, [fetchGoals]);

  const handleChange = useCallback((e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  }, []);

  const handleAddOrUpdateGoal = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const { goal_name, target_amount, current_amount, target_date } = form;
    if (!goal_name.trim()) {
      setError('Goal name is required');
      setLoading(false);
      return;
    }
    if (!target_amount || Number(target_amount) <= 0) {
      setError('Target amount must be a positive number');
      setLoading(false);
      return;
    }
    if (current_amount && Number(current_amount) < 0) {
      setError('Current amount cannot be negative');
      setLoading(false);
      return;
    }
    if (!target_date) {
      setError('Target date is required');
      setLoading(false);
      return;
    }
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tDate = new Date(target_date);
    tDate.setHours(0, 0, 0, 0);
    if (tDate < today) {
      setError('Target date cannot be in the past');
      setLoading(false);
      return;
    }

    try {
      let res;
      if (editingGoalId) {
        res = await axios.put(`/savings-goals/${editingGoalId}`, form);
        setGoals((prev) =>
          prev.map((g) => (g.id === editingGoalId ? res.data : g))
        );
        setEditingGoalId(null);
      } else {
        res = await axios.post('/savings-goals', form);
        setGoals((prev) => [...prev, res.data]);
      }
      resetForm();
    } catch (err) {
      const msg =
        err.response?.status === 422
          ? Object.values(err.response.data)[0]
          : 'Failed to save goal.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this goal?')) return;
    try {
      await axios.delete(`/savings-goals/${id}`);
      setGoals((prev) => prev.filter((g) => g.id !== id));
      if (editingGoalId === id) {
        setEditingGoalId(null);
        resetForm();
      }
    } catch {
      alert('Failed to delete goal.');
    }
  };

  const handleEditClick = (goal) => {
    setForm({
      goal_name: goal.goal_name,
      target_amount: goal.target_amount,
      current_amount: goal.current_amount,
      target_date: goal.target_date,
    });
    setEditingGoalId(goal.id);
    setError('');
  };

  const totalPages = Math.ceil(goals.length / ITEMS_PER_PAGE);
  const paginatedGoals = goals.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );
  const handlePageChange = (e, value) => setCurrentPage(value);

  return (
    <Box maxWidth={1100} mx="auto" py={6} px={2} bgcolor={theme.palette.primary.light} minHeight="100vh">
      {/* Header */}
      <Box textAlign="center" mb={6}>
        <Typography variant="h4" fontWeight="bold" color="text.primary">
          💰 Savings Goals
        </Typography>
        <Typography variant="subtitle1" color="text.secondary">
          Track your savings progress and stay motivated
        </Typography>
      </Box>

      {/* Form */}
      <Card sx={{ p: 5, mb: 6, borderRadius: 3, boxShadow: 4, backgroundColor: theme.palette.primary.light }}>
        <Typography variant="h6" fontWeight="bold" mb={2} color="text.primary">
          {editingGoalId ? '✏️ Edit Goal' : '🎯 Add New Goal'}
        </Typography>
        <Divider sx={{ mb: 3 }} />
        <Box component="form" onSubmit={handleAddOrUpdateGoal}>
          <Stack spacing={3}>
            <TextField
              fullWidth
              label="Goal Name"
              name="goal_name"
              value={form.goal_name}
              onChange={handleChange}
              size="medium"
              required
              InputLabelProps={{ style: { color: theme.palette.text.primary } }}
            />
            <TextField
              fullWidth
              label="Target Amount (€)"
              name="target_amount"
              type="number"
              value={form.target_amount}
              onChange={handleChange}
              size="medium"
              required
              inputProps={{ min: 0 }}
            />
            <TextField
              fullWidth
              label="Current Amount (€)"
              name="current_amount"
              type="number"
              value={form.current_amount}
              onChange={handleChange}
              size="medium"
              inputProps={{ min: 0 }}
            />
            <TextField
              fullWidth
              label="Target Date"
              name="target_date"
              type="date"
              value={form.target_date}
              onChange={handleChange}
              size="medium"
              required
              InputLabelProps={{ shrink: true }}
            />
            {error && (
              <Typography color="error" variant="body2">
                {error}
              </Typography>
            )}
            <Stack direction="row" spacing={2} mt={1}>
              <Button
                variant="contained"
                type="submit"
                disabled={loading}
                sx={{ flex: 1, fontWeight: 'bold' }}
              >
                {loading
                  ? <CircularProgress size={24} color="inherit" />
                  : editingGoalId ? 'Update Goal' : 'Add Goal'}
              </Button>
              {editingGoalId && (
                <Button
                  variant="outlined"
                  onClick={() => {
                    setEditingGoalId(null);
                    resetForm();
                    setError('');
                  }}
                  sx={{ flex: 1 }}
                >
                  Cancel
                </Button>
              )}
            </Stack>
          </Stack>
        </Box>
      </Card>

      {/* Goals List */}
      {fetching ? (
        <Box textAlign="center" py={10}>
          <CircularProgress />
        </Box>
      ) : paginatedGoals.length === 0 ? (
        <Box textAlign="center" py={10}>
          <Typography variant="h6" color="text.secondary">
            No savings goals yet. Start saving now! 💡
          </Typography>
        </Box>
      ) : (
        <>
          <Grid container spacing={4}>
            <AnimatePresence>
              {paginatedGoals.map((goal) => {
                const progress = Math.min(
                  100,
                  (Number(goal.current_amount) / Number(goal.target_amount)) * 100 || 0
                );
                const remaining = Math.max(
                  0,
                  Number(goal.target_amount) - Number(goal.current_amount)
                );
                const daysLeft = Math.ceil(
                  (new Date(goal.target_date) - new Date()) / (1000 * 60 * 60 * 24)
                );

                return (
                  <Grid item xs={12} sm={12} md={6} key={goal.id}>
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.3 }}
                      layout
                    >
                      <Card
                        onClick={() => handleEditClick(goal)}
                        sx={{
                          borderRadius: 3,
                          boxShadow: 3,
                          cursor: 'pointer',
                          p: 3,
                          height: '100%',
                          backgroundColor: theme.palette.background.paper,
                          '&:hover': { transform: 'scale(1.02)', boxShadow: 5 },
                        }}
                      >
                        <Stack direction="row" justifyContent="space-between" alignItems="center">
                          <Box flex={1} mr={2}>
                            <Typography variant="h6" fontWeight="bold" color="text.primary">
                              {goal.goal_name}
                            </Typography>
                            <LinearProgress
                              variant="determinate"
                              value={progress}
                              sx={{
                                height: 10,
                                borderRadius: 5,
                                mt: 1,
                                backgroundColor: '#e0e0e0',
                                '& .MuiLinearProgress-bar': { backgroundColor: '#4CAF50' },
                              }}
                            />
                            <Typography variant="body2" color="text.secondary" mt={0.5}>
                              €{goal.current_amount} / €{goal.target_amount} • {remaining} left • {daysLeft} days remaining
                            </Typography>
                          </Box>
                          <IconButton
                            edge="end"
                            aria-label={`Delete goal ${goal.goal_name}`}
                            onClick={(e) => { e.stopPropagation(); handleDelete(goal.id); }}
                            sx={{ color: 'error.main' }}
                          >
                            <DeleteIcon />
                          </IconButton>
                        </Stack>
                      </Card>
                    </motion.div>
                  </Grid>
                );
              })}
            </AnimatePresence>
          </Grid>

          {/* Pagination */}
          {goals.length > ITEMS_PER_PAGE && (
            <Box textAlign="center" mt={4}>
              <Pagination
                count={totalPages}
                page={currentPage}
                onChange={handlePageChange}
                color="primary"
                shape="rounded"
              />
            </Box>
          )}
        </>
      )}
    </Box>
  );
};

export default SavingsGoalsPage;
