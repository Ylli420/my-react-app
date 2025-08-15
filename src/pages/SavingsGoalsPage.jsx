import React, { useEffect, useState, useCallback } from 'react';
import axios from '../axios';
import { GrEdit } from 'react-icons/gr';
import { MdCreateNewFolder, MdDelete } from 'react-icons/md';
import {
  Box,
  Typography,
  TextField,
  Button,
  CircularProgress,
  Stack,
  LinearProgress,
  useMediaQuery,
  Card,
  IconButton,
  Grid,
  Divider,
  Pagination,
} from '@mui/material';
import { FaPiggyBank } from 'react-icons/fa';
import { motion, AnimatePresence } from 'framer-motion';
import SavingsIcon from './finance.svg';
import { useTheme } from '@mui/material/styles';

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

  // helpers
  const fmtMoney = (n) => `€${(Number(n) || 0).toLocaleString()}`;
  const clamp = (n, min, max) => Math.min(Math.max(n, min), max);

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
      setGoals(res.data || []);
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
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  }, []);

  const handleAddOrUpdateGoal = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const { goal_name, target_amount, current_amount, target_date } = form;

    // validations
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
    if (current_amount !== '' && Number(current_amount) < 0) {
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

    // payload (ensure numbers go as numbers)
    const payload = {
      goal_name: goal_name.trim(),
      target_amount: Number(target_amount),
      current_amount: current_amount === '' ? 0 : Number(current_amount),
      target_date,
    };

    try {
      if (editingGoalId) {
        const res = await axios.put(`/savings-goals/${editingGoalId}`, payload);
        setGoals((prev) => prev.map((g) => (g.id === editingGoalId ? res.data : g)));
        setEditingGoalId(null);
      } else {
        const res = await axios.post('/savings-goals', payload);
        setGoals((prev) => [...prev, res.data]);
        // jump to last page if new item overflows current page
        const totalAfter = prevLengthToPages(goals.length + 1);
        setCurrentPage(totalAfter);
      }
      resetForm();
    } catch (err) {
      const msg =
        err?.response?.status === 422
          ? // Attempt to extract first validation error message shape { errors: {field: [msg]} } or plain map
            (() => {
              const data = err.response.data;
              if (data?.errors) {
                const firstKey = Object.keys(data.errors)[0];
                return data.errors[firstKey]?.[0] || 'Validation error.';
              }
              const vals = Object.values(data || {});
              return typeof vals[0] === 'string' ? vals[0] : 'Validation error.';
            })()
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
      setGoals((prev) => {
        const next = prev.filter((g) => g.id !== id);
        const totalPagesAfter = Math.max(1, Math.ceil(next.length / ITEMS_PER_PAGE));
        setCurrentPage((p) => Math.min(p, totalPagesAfter));
        return next;
      });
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
      goal_name: goal.goal_name ?? '',
      target_amount: goal.target_amount ?? '',
      current_amount: goal.current_amount ?? '',
      target_date: (goal.target_date || '').slice(0, 10), 
    });
    setEditingGoalId(goal.id);
    setError('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const prevLengthToPages = (len) => Math.max(1, Math.ceil(len / ITEMS_PER_PAGE));

  const totalPages = prevLengthToPages(goals.length);
  const paginatedGoals = goals.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const handlePageChange = (_e, value) => setCurrentPage(value);

  return (
  <Box
    width="100%"
    height="100%"
    minHeight="100vh"
    py={isMobile ? 3 : 6}
    px={isMobile ? 2 : 3}
    bgcolor={theme.palette.background.paper}
    sx={{
      fontFamily: 'Roboto, sans-serif',
      overflowX: 'hidden',
    }}
  >
    <Box maxWidth={1000} mx="auto">
      {/* Header */}
      <Box
        textAlign="center"
        mb={isMobile ? 3 : 5}
        sx={{ mt: { md: -4, xs: 6, sm: 6 }}}
      >
       <Box
  component="img"
  src={SavingsIcon}
  alt="Savings Icon"
  sx={{
    width: { xs: '72px', md: '90px' },
    height: 'auto',
    ml: { md: 8 },
    mr: { xs: 1, md: 2 },  
  }}
/>

        <FaPiggyBank
          size={isMobile ? 44 : 56}
          color={theme.palette.primary.main}
        />
        <Typography
          variant={isMobile ? 'h4' : 'h3'}
          fontWeight="700"
          color={theme.palette.text.primary}
          sx={{ ml: { sm: -4, xs: -4 , md: 8} }}
          mt={1}
        >
          Savings Goals
        </Typography>
        <Typography
          variant="subtitle1"
          color={theme.palette.text.secondary}
          mt={0.5}
          sx={{ ml: { sm: -4, xs: -4 , md: 8} }}
        >
          Track your savings progress and stay motivated
        </Typography>
      </Box>

      {/* Form */}
      <Card
        sx={{
          p: isMobile ? 2 : 4,
          mb: isMobile ? 3 : 5,
          borderRadius: 3,
          width: '100%',
          mt: {md: -4},
          boxShadow: 3,
          backgroundColor: theme.palette.background.paper,
        }}
      >
        <Typography
          variant="h6"
          fontWeight="700"
          mb={2}
          color={theme.palette.text.primary}
        >
          {editingGoalId ? (
            <>
              <GrEdit /> Edit Goal
            </>
          ) : (
            <>
              <MdCreateNewFolder /> Add New Goal
            </>
          )}
        </Typography>
        <Divider sx={{ mb: 3, borderColor: theme.palette.primary.light }} />
        <Box component="form" onSubmit={handleAddOrUpdateGoal}>
          <Grid container spacing={isMobile ? 2 : 2}>
            <Grid item xs={12} sm={6} md={3}>
              <TextField
                fullWidth
                label="Goal Name"
                name="goal_name"
                value={form.goal_name}
                onChange={handleChange}
                sx={{
                  width:{md:343}
                }}
                size="medium"
                InputLabelProps={{
                  style: { color: theme.palette.text.primary },
                }}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <TextField
                fullWidth
                label="Target Amount (€)"
                name="target_amount"
                type="number"
                value={form.target_amount}
                onChange={handleChange}
                size="medium"
                inputProps={{ min: 0, step: '0.01' }}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <TextField
                fullWidth
                label="Current Amount (€)"
                name="current_amount"
                type="number"
                value={form.current_amount}
                onChange={handleChange}
                size="medium"
                inputProps={{ min: 0, step: '0.01' }}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <TextField
                fullWidth
                label="Target Date"
                name="target_date"
                type="date"
                value={form.target_date}
                onChange={handleChange}
                size="medium"
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
          </Grid>

          {error && (
            <Typography
              color={theme.palette.error.main}
              variant="body2"
              mt={2}
            >
              {error}
            </Typography>
          )}

          <Stack
            direction={isMobile ? 'column' : 'row'}
            spacing={2}
            mt={3}
          >
            <Button
              variant="contained"
              type="submit"
              disabled={loading}
              sx={{
                flex: 1,
                fontWeight: 'bold',
                backgroundColor: theme.palette.primary.main,
                '&:hover': {
                  backgroundColor: theme.palette.primary.dark,
                },
              }}
            >
              {loading ? (
                <CircularProgress size={24} color="inherit" />
              ) : editingGoalId ? (
                'Update Goal'
              ) : (
                'Add Goal'
              )}
            </Button>
            {editingGoalId && (
              <Button
                variant="outlined"
                onClick={() => {
                  setEditingGoalId(null);
                  resetForm();
                  setError('');
                }}
                sx={{
                  flex: 1,
                  borderColor: theme.palette.primary.main,
                  color: theme.palette.primary.main,
                  '&:hover': {
                    backgroundColor: theme.palette.primary.light,
                    borderColor: theme.palette.primary.dark,
                  },
                }}
              >
                Cancel
              </Button>
            )}
          </Stack>
        </Box>
      </Card>

      {/* Goals List */}
      {fetching ? (
        <Box textAlign="center" py={10}>
          <CircularProgress sx={{ color: theme.palette.primary.main }} />
        </Box>
      ) : goals.length === 0 ? (
        <Box
          textAlign="center"
          py={8}
          px={3}
          borderRadius={3}
          sx={{
            backgroundColor: theme.palette.background.paper,
            border: `1px solid ${theme.palette.primary.light}`,
          }}
        >
          <Typography variant="h6" color={theme.palette.text.secondary}>
            No savings goals yet. Start saving now! 💡
          </Typography>
          <Button
            variant="contained"
            sx={{
              mt: 2,
              backgroundColor: theme.palette.primary.main,
              '&:hover': { backgroundColor: theme.palette.primary.dark },
            }}
            onClick={() =>
              window.scrollTo({ top: 0, behavior: 'smooth' })
            }
          >
            Add your first goal
          </Button>
        </Box>
      ) : (
        <>
      <Grid 
      sx={{
        ml:{md:8},
      }}
  container
  spacing={3} 
  justifyContent="center" 
  alignItems="stretch"
>
            <AnimatePresence>
              {paginatedGoals.map((goal) => {
                const target = Number(goal.target_amount) || 0;
                const current = Number(goal.current_amount) || 0;
                const rawPct =
                  target > 0 ? (current / target) * 100 : 0;
                const progress = clamp(
                  Math.round(rawPct),
                  0,
                  100
                );
                const remaining = Math.max(0, target - current);

                const today = new Date();
                today.setHours(0, 0, 0, 0);
                const goalDate = goal.target_date
                  ? new Date(goal.target_date)
                  : null;
                if (goalDate) goalDate.setHours(0, 0, 0, 0);
                const diffMs =
                  goalDate && !isNaN(goalDate)
                    ? goalDate.getTime() - today.getTime()
                    : 0;
                const daysLeft = Math.max(
                  0,
                  Math.ceil(diffMs / (1000 * 60 * 60 * 24))
                );

                return (
                  <Grid
                    item
                    xs={12}
                    sm={6}
                    md={3}
                    key={goal.id}
                    sx={{ display: 'flex' }}
                  >
                    <motion.div style={{ width: '100%' }}>
                      <Card
                        onClick={() => handleEditClick(goal)}
                        sx={{
                          height: '100%',
                          width: {md:'250px'},
                          borderRadius: 3,
                          boxShadow: 4,
                          p: 2.5,
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'space-between',
                          transition:
                            'transform .2s, box-shadow .2s',
                          '&:hover': {
                            transform: 'translateY(-2px)',
                            boxShadow: 6,
                          },
                          backgroundColor:
                            theme.palette.background.paper,
                          border: `1px solid ${theme.palette.primary.light}`,
                        }}
                      >
                        <Stack
                          direction="row"
                          alignItems="center"
                          justifyContent="space-between"
                          mb={1}
                        >
                          <Typography
                            variant="subtitle1"
                            fontWeight="700"
                            noWrap
                          >
                            {goal.goal_name}
                          </Typography>
                          <IconButton
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDelete(goal.id);
                            }}
                            sx={{
                              color: theme.palette.error.main,
                            }}
                            size={
                              isMobile ? 'small' : 'medium'
                            }
                          >
                            <MdDelete />
                          </IconButton>
                        </Stack>

                        <Box
                          sx={{
                            position: 'relative',
                            mt: 1,
                          }}
                        >
                          <LinearProgress
                            variant="determinate"
                            value={progress}
                            sx={{
                              height: 10,
                              borderRadius: 5,
                              backgroundColor:
                                theme.palette.primary.light,
                              '& .MuiLinearProgress-bar': {
                                backgroundColor:
                                  theme.palette.success.main,
                              },
                            }}
                          />
                          <Box
                            sx={{
                              position: 'absolute',
                              top: -22,
                              right: 0,
                              px: 1,
                              py: 0.25,
                              borderRadius: 1,
                              fontSize: 12,
                              fontWeight: 700,
                              backgroundColor:
                                theme.palette.primary.light,
                            }}
                          >
                            {progress}%
                          </Box>
                        </Box>

                        <Typography variant="body2" mt={1}>
                          {fmtMoney(current)} /{' '}
                          {fmtMoney(target)}
                        </Typography>
                        <Typography variant="caption">
                          {fmtMoney(remaining)} left • {daysLeft}{' '}
                          {daysLeft === 1 ? 'day' : 'days'} left
                        </Typography>
                      </Card>
                    </motion.div>
                  </Grid>
                );
              })}
            </AnimatePresence>
          </Grid>

          {/* Pagination */}
          {totalPages > 1 && (
            <Stack alignItems="center" mb={2}>
              <Pagination
                count={totalPages}
                page={currentPage}
                onChange={handlePageChange}
                color="primary"
                shape="rounded"
              />
            </Stack>
          )}
        </>
      )}
    </Box>
  </Box>
);

}
export default SavingsGoalsPage;
