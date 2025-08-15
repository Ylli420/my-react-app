import React, { useEffect, useState, useCallback } from 'react';
import axios from '../axios';
import { FaMoneyBillWave, FaMoneyCheckAlt } from "react-icons/fa";
import { GrTransaction } from "react-icons/gr";
import { MdEdit, MdDelete } from "react-icons/md";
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
  Grid,
  useTheme
} from '@mui/material';
import { motion, AnimatePresence } from 'framer-motion';
import transactionsImg from './transactions.png';

const ITEMS_PER_PAGE = 4;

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
        res.data.forEach(c => grouped[c.type]?.push(c));
        setCategories(grouped);
      } catch (e) {
        console.error('Fetching categories failed:', e);
      }
    })();
  }, []);

  // Fetch transactions
  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const params = {};
        if (filterType) params.type = filterType;
        if (filterCategoryId) params.category_id = filterCategoryId;
        const res = await axios.get('/transactions', { params });
        setTransactions(res.data);
        setCurrentPage(1);
      } catch (e) {
        console.error('Fetching transactions failed:', e);
      } finally {
        setLoading(false);
      }
    })();
  }, [filterType, filterCategoryId]);

  // Fetch exchange rates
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
    setTransactions(prev =>
      editingTransaction
        ? prev.map(t => (t.id === newTx.id ? newTx : t))
        : [newTx, ...prev]
    );
    setEditingTransaction(null);
    setCurrentPage(1);
    setShouldAnimate(true);
  }, [editingTransaction]);

  const handleEditClick = (tx) => setEditingTransaction(tx);
  const handleCancelEdit = () => setEditingTransaction(null);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this transaction?')) return;
    try {
      await axios.delete(`/transactions/${id}`);
      setTransactions(prev => prev.filter(t => t.id !== id));
      setCurrentPage(1);
      setShouldAnimate(true);
    } catch {
      alert('Failed to delete transaction.');
    }
  };

  const clearFilters = () => {
    setFilterType('');
    setFilterCategoryId('');
  };

  const currencyOptions = Object.keys(rates).length ? Object.keys(rates) : ['USD'];
  const totalPages = Math.ceil(transactions.length / ITEMS_PER_PAGE);
  const paginatedTransactions = transactions.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  return (
    <Box p={{ xs: 2, md: 4 }}>
      <Grid container spacing={2}>
        {/* Left: Illustration */}
        <Grid item xs={12} md={4}>
          <Box
            display={{ xs: 'none', md: 'block' }}
            borderRadius={3}
            boxShadow={3}
            bgcolor="background.paper"
            mt={-4}
            p={2}
          >
            <Box
              component="img"
              src={transactionsImg}
              alt="Transactions Illustration"
              sx={{ width: 720, height:'100%', borderRadius: 2 }}
            />
            <Typography variant="h6" fontWeight="bold" sx={{mt:{md:2, sm:4, xs:4}}}>
              Transactions
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Track your income and expenses in one place.
            </Typography>
          </Box>
        </Grid>

        {/* Right: Form + Filters + List */}
        <Grid item xs={12} md={8}>
          <Box borderRadius={4} boxShadow={3} bgcolor="background.paper" p={3} sx={{
            mt:{md:-4}, minWidth:{md:"640px" , sm:"350px" , xs:"350px"}, minHeight:{md:"540px"}
          }}>
            <Stack direction="row" alignItems="center" spacing={2} mb={3}>
              <GrTransaction size={36} />
              <Typography variant="h5" fontWeight="bold">
                Transactions
              </Typography>
            </Stack>

            {/* Transaction Form */}
            <TransactionForm
              onAdd={handleAddTransaction}
              categories={categories}
              editingTransaction={editingTransaction}
              onCancel={handleCancelEdit}
            />

            {/* Filters */}
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={2}
              alignItems={{ xs: 'stretch', sm: 'center' }}
              mt={3}
              mb={2}
            >
              <TextField
                select
                label="Type"
                value={filterType}
                onChange={(e) => { setFilterType(e.target.value); setFilterCategoryId(''); }}
                size="small"
                sx={{
                  minWidth:{md:200}
                }}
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
                sx={{
                  minWidth:{md:200}
                }}
                disabled={!filterType}
              >
                <MenuItem value="">All</MenuItem>
                {filterType && categories[filterType]?.map(c => (
                  <MenuItem key={c.id} value={c.id}>{c.name}</MenuItem>
                ))}
              </TextField>

              <TextField
                select
                label="Currency"
                value={displayCurrency}
                onChange={(e) => setDisplayCurrency(e.target.value)}
                size="small"
              >
                {currencyOptions.map(cur => (
                  <MenuItem key={cur} value={cur}>{cur}</MenuItem>
                ))}
              </TextField>

              <Button variant="outlined" onClick={clearFilters}>
                Clear
              </Button>
            </Stack>
          </Box>
        </Grid>

      <Box borderRadius={4} boxShadow={3} bgcolor="background.paper" p={2} mt={2}>
  {loading || loadingRates ? (
    <Box textAlign="center" p={4}><CircularProgress /></Box>
  ) : (
    <>
      {paginatedTransactions.length === 0 ? (
        <Typography textAlign="center" color="text.secondary" p={2}>
          No transactions found.
        </Typography>
      ) : (
        <Grid container spacing={1.5}>
          <AnimatePresence>
            {paginatedTransactions.map(tx => {
              const rate = rates[tx.currency] || 1;
              const converted = (Number(tx.amount) / rate).toFixed(2);

              return (
                <Grid item xs={12} key={tx.id}>
                  <motion.div
                    initial={shouldAnimate ? { opacity: 0, y: 10 } : false}
                    animate={shouldAnimate ? { opacity: 1, y: 0 } : false}
                    exit={shouldAnimate ? { opacity: 0, y: -10 } : false}
                    transition={{ duration: 0.3 }}
                    layout
                  >
              
  <Card
    sx={{
      minWidth:{md:340, sm:360, xs:360},
      borderRadius: 2,
      boxShadow: 2,
      borderLeft: `6px solid ${tx.type === 'income' ? 'green' : 'red'}`,
      '&:hover': { boxShadow: 5, transform: 'scale(1.01)' },
      transition: 'all 0.2s ease-in-out',
    }}
  >

                      <CardContent>
                        <Stack direction="row" alignItems="center" spacing={2} >
                          {tx.type === 'income' ? (
                            <FaMoneyBillWave size={24} color="green" />
                          ) : (
                            <FaMoneyCheckAlt size={24} color="red" />
                          )}

                          <Box flexGrow={1}>
                            <Typography fontWeight="bold" color={tx.type === 'income' ? 'green' : 'red'}>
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
                            <IconButton onClick={() => handleEditClick(tx)}>
                              <MdEdit size={20} />
                            </IconButton>
                            <IconButton onClick={() => handleDelete(tx.id)}>
                              <MdDelete size={20} color="red" />
                            </IconButton>
                          </Stack>
                        </Stack>
                      </CardContent>
                    </Card>
                  </motion.div>
                </Grid>
              );
            })}
          </AnimatePresence>
        </Grid>
      )}

      {/* Pagination */}
      {transactions.length > ITEMS_PER_PAGE && (
        <Stack direction="row" justifyContent="center" spacing={2} mt={3}>
          <Button
            variant="outlined"
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            disabled={currentPage === 1}
          >
            Previous
          </Button>
          <Typography variant="body2" color="text.secondary" alignSelf="center">
            Page {currentPage} of {totalPages}
          </Typography>
          <Button
            variant="outlined"
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
          >
            Next
          </Button>
        </Stack>
      )}
    </>
  )}
</Box>
      </Grid>
    </Box>
  );
};

export default TransactionsPage;
