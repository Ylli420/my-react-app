import React, { useEffect, useState, useCallback } from 'react';
import axios from '../axios';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import TransactionForm from '../components/TransactionForm';
import {
  Box,
  Typography,
  Card,
  CardContent,
  IconButton,
  Stack,
  TextField,
  MenuItem,
  Button,
  CircularProgress,
  useTheme,
} from '@mui/material';
import { motion, AnimatePresence } from 'framer-motion';

const ITEMS_PER_PAGE = 5;

const TransactionsPage = () => {
  const theme = useTheme();
  const [transactions, setTransactions] = useState([]);
  const [categories, setCategories] = useState({ income: [], expense: [] });
  const [loading, setLoading] = useState(false);
  const [rates, setRates] = useState({});
  const [loadingRates, setLoadingRates] = useState(true);
  const [displayCurrency, setDisplayCurrency] = useState('USD');
  const [filterType, setFilterType] = useState('');
  const [filterCategoryId, setFilterCategoryId] = useState('');
  const [editingTransaction, setEditingTransaction] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [shouldAnimate, setShouldAnimate] = useState(true);

  // Fetch categories
  useEffect(() => {
    (async () => {
      try {
        const res = await axios.get('/categories');
        const grouped = { income: [], expense: [] };
        res.data.forEach((c) => grouped[c.type]?.push(c));
        setCategories(grouped);
      } catch (e) {
        console.error('Fetching categories failed:', e);
      }
    })();
  }, []);

  // Fetch transactions on filter change
  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const params = {};
        if (filterType) params.type = filterType;
        if (filterCategoryId) params.category_id = filterCategoryId;
        const res = await axios.get('/transactions', { params });
        setTransactions(res.data);
        setCurrentPage(1); // Reset page on new filter
      } catch (e) {
        console.error('Fetching transactions failed:', e);
      } finally {
        setLoading(false);
      }
    })();
  }, [filterType, filterCategoryId]);

  // Fetch exchange rates on currency change
  useEffect(() => {
    (async () => {
      setLoadingRates(true);
      try {
        const res = await axios.get(`/exchange-rates?base=${displayCurrency}`);
        setRates(res.data?.rates || {});
      } catch (e) {
        console.error('Fetching rates failed:', e);
      } finally {
        setLoadingRates(false);
      }
    })();
  }, [displayCurrency]);

  const handleAddTransaction = useCallback((newTx) => {
    setTransactions((prev) =>
      editingTransaction
        ? prev.map((t) => (t.id === newTx.id ? newTx : t))
        : [newTx, ...prev]
    );
    setEditingTransaction(null);
    setCurrentPage(1);
    setShouldAnimate(true);
  }, [editingTransaction]);

  const handleEditClick = useCallback((tx) => {
    setEditingTransaction(tx);
    setShouldAnimate(true);
  }, []);

  const handleCancelEdit = useCallback(() => {
    setEditingTransaction(null);
  }, []);

  const handleDelete = useCallback(async (id) => {
    if (!window.confirm('Delete this transaction?')) return;
    try {
      await axios.delete(`/transactions/${id}`);
      const updated = transactions.filter((t) => t.id !== id);
      setTransactions(updated);
      setCurrentPage(1);
      setShouldAnimate(true);
    } catch {
      alert('Failed to delete transaction.');
    }
  }, [transactions]);

  const clearFilters = useCallback(() => {
    setFilterType('');
    setFilterCategoryId('');
  }, []);

  const currencyOptions = Object.keys(rates).length ? Object.keys(rates) : ['USD'];

  const totalPages = Math.ceil(transactions.length / ITEMS_PER_PAGE);
  const paginatedTransactions = transactions.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      setShouldAnimate(false);
      setCurrentPage((prev) => prev + 1);
    }
  };

  const handlePrevPage = () => {
    if (currentPage > 1) {
      setShouldAnimate(false);
      setCurrentPage((prev) => prev - 1);
    }
  };

  return (
    <Box maxWidth={720} mx="auto" p={2} mt={4} borderRadius={3}
      boxShadow={3} bgcolor="primary.light">
      <Typography variant="h4" fontWeight="bold" ml={30} mb={3}  gutterBottom
       sx={{ color: 'text.primary', fontWeight: 'bold' }}>
        Transactions
      </Typography>
      

      <TransactionForm
        onAdd={handleAddTransaction}
        categories={categories}
        editingTransaction={editingTransaction}
        onCancel={handleCancelEdit}
      />

      {/* Filters */}
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems="center" ml={12} mt={4} mb={2}>
        <TextField
          select
          label="Type"
          value={filterType}
          onChange={(e) => {
            setFilterType(e.target.value);
            setFilterCategoryId('');
          }}
          size="small"
          sx={{ minWidth: 150 }}
        >
          <MenuItem value="">All</MenuItem>
          <MenuItem value="income">Income</MenuItem>
          <MenuItem value="expense">Expense</MenuItem>
        </TextField>

        <TextField
          select
          label="Category"
          value={filterCategoryId}
          onChange={(e) => setFilterCategoryId(e.target.value)}
          size="small"
          disabled={!filterType}
          sx={{ minWidth: 150 }}
        >
          <MenuItem value="">All</MenuItem>
          {filterType && categories[filterType]?.map((c) => (
            <MenuItem key={c.id} value={c.id}>{c.name}</MenuItem>
          ))}
        </TextField>

        <TextField
          select
          label="Currency"
          value={displayCurrency}
          onChange={(e) => setDisplayCurrency(e.target.value)}
          size="small"
          sx={{ minWidth: 100 }}
        >
          {currencyOptions.map((cur) => (
            <MenuItem key={cur} value={cur}>{cur}</MenuItem>
          ))}
        </TextField>

        <Button variant="outlined" onClick={clearFilters}>
          Clear
        </Button>
      </Stack>

      {/* Transactions List */}
      {(loading || loadingRates) ? (
        <Box textAlign="center" p={4}><CircularProgress /></Box>
      ) : (
        <>
          {paginatedTransactions.length === 0 ? (
            <Typography textAlign="center" color="text.secondary" p={2}>
              No transactions found.
            </Typography>
          ) : (
            <AnimatePresence>
              {paginatedTransactions.map((tx) => {
                const rate = rates[tx.currency] || 1;
                const converted = (Number(tx.amount) / rate).toFixed(2);

                return (
                  <motion.div
                    key={tx.id}
                    initial={shouldAnimate ? { opacity: 0, y: 10 } : false}
                    animate={shouldAnimate ? { opacity: 1, y: 0 } : false}
                    exit={shouldAnimate ? { opacity: 0, y: -10 } : false}
                    transition={{ duration: 0.3 }}
                    layout
                  >
                    <Card
                      sx={{
                        mb: 2,
                        borderRadius: 2,
                        boxShadow: 3,
                        '&:hover': { boxShadow: 6 },
                        transition: 'none',
                      }}
                    >
                      <CardContent>
                        <Stack direction="row" alignItems="center" spacing={2}>
                          <Box flexGrow={1}>
                            <Typography fontWeight="bold" color={tx.type === 'income' ? 'success.main' : 'error.main'}>
                              {tx.type === 'income' ? '+' : '-'} {tx.currency} {Number(tx.amount).toFixed(2)}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              {displayCurrency} {converted}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {tx.category?.name || 'No category'}
                            </Typography>
                          </Box>

                          <Stack direction="row" spacing={1}>
                            <IconButton onClick={() => handleEditClick(tx)} aria-label="Edit transaction">
                              <EditIcon color="primary" />
                            </IconButton>
                            <IconButton onClick={() => handleDelete(tx.id)} aria-label="Delete transaction">
                              <DeleteIcon color="error" />
                            </IconButton>
                          </Stack>
                        </Stack>
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          )}

          {/* Pagination Controls */}
          {transactions.length > ITEMS_PER_PAGE && (
            <Stack direction="row" justifyContent="center" spacing={2} mt={3}>
              <Button variant="outlined" onClick={handlePrevPage} disabled={currentPage === 1}>
                Previous
              </Button>
              <Typography variant="body2" color="text.secondary" alignSelf="center">
                Page {currentPage} of {totalPages}
              </Typography>
              <Button variant="outlined" onClick={handleNextPage} disabled={currentPage === totalPages}>
                Next
              </Button>
            </Stack>
          )}
        </>
      )}
    </Box>
  );
};

export default TransactionsPage;
