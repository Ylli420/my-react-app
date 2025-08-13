import React, { useState, useEffect, useCallback } from 'react';
import { TextField, Button, MenuItem, Box, Typography } from '@mui/material';
import axios from '../axios';

const TransactionForm = ({ onAdd, categories, editingTransaction, onCancel }) => {
  const [form, setForm] = useState({
    type: 'income',
    amount: '',
    category_id: '',
    date: '',
    currency: 'USD',
  });
  const [currencies, setCurrencies] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (editingTransaction) {
      setForm({
        type: editingTransaction.type,
        amount: editingTransaction.amount.toString(),
        category_id: editingTransaction.category_id || '',
        date: editingTransaction.date?.slice(0, 10) || '',
        currency: editingTransaction.currency || 'USD',
      });
    } else {
      setForm({ type: 'income', amount: '', category_id: '', date: '', currency: 'USD' });
    }
  }, [editingTransaction]);

  useEffect(() => {
    const fetchCurrencies = async () => {
      try {
        const res = await axios.get('/exchange-rates?base=USD');
        const currencyList = Object.keys(res.data?.rates || {}).sort();
        setCurrencies(currencyList);
      } catch (err) {
        console.error('Failed to fetch currencies', err);
      }
    };
    fetchCurrencies();
  }, []);

  const handleChange = useCallback(
    (e) => {
      setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
      setError(''); // clear errors on input change
    },
    []
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!form.amount || !form.category_id || !form.date || !form.currency) {
      setError('Please fill in all required fields.');
      setLoading(false);
      return;
    }

    try {
      let res;
      if (editingTransaction) {
        res = await axios.put(`/transactions/${editingTransaction.id}`, form);
      } else {
        res = await axios.post('/transactions', form);
      }
      onAdd(res.data);
      setForm({ type: 'income', amount: '', category_id: '', date: '', currency: 'USD' });
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to save transaction.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      component="form"
      onSubmit={handleSubmit}
      sx={{
        maxWidth: 480,
        mx: 'auto',
        color: 'text.secondary',
        p: 3,
        borderRadius: 2,
        boxShadow: 3,
        display: 'flex',
        flexDirection: 'column',
        gap: 2,
      }}
    >
      <TextField
        select
        label="Type"
        name="type"
        value={form.type}
        onChange={handleChange}
        fullWidth
        size="small"
        disabled={!!editingTransaction}
        aria-label="Transaction Type"
      >
        <MenuItem value="income">Income</MenuItem>
        <MenuItem value="expense">Expense</MenuItem>
      </TextField>

      <TextField
        label="Amount"
        type="number"
        name="amount"
        value={form.amount}
        onChange={handleChange}
        fullWidth
        size="small"
        inputProps={{ min: 0, step: '0.01' }}
        required
        aria-label="Amount"
      />

      <TextField
        select
        label="Category"
        name="category_id"
        value={form.category_id}
        onChange={handleChange}
        fullWidth
        size="small"
        required
        aria-label="Category"
      >
        <MenuItem value="">
          <em>Select category</em>
        </MenuItem>
        {categories[form.type]?.map((cat) => (
          <MenuItem key={cat.id} value={cat.id}>
            {cat.name}
          </MenuItem>
        ))}
      </TextField>

      <TextField
        label="Date"
        type="date"
        name="date"
        value={form.date}
        onChange={handleChange}
        fullWidth
        size="small"
        InputLabelProps={{ shrink: true }}
        required
        aria-label="Date"
      />

      <TextField
        select
        label="Currency"
        name="currency"
        value={form.currency}
        onChange={handleChange}
        fullWidth
        size="small"
        required
        aria-label="Currency"
      >
        {currencies.map((cur) => (
          <MenuItem key={cur} value={cur}>
            {cur}
          </MenuItem>
        ))}
      </TextField>

      {error && (
        <Typography
          color="error"
          variant="body2"
          sx={{ mt: 1 }}
          role="alert"
          aria-live="assertive"
          aria-atomic="true"
        >
          {error}
        </Typography>
      )}

      <Box sx={{ display: 'flex', gap: 2, mt: 1 }}>
        <Button
          type="submit"
          variant="contained"
          sx={{
            bgcolor: '#517664',
            '&:hover': { bgcolor: '#2d3319' },
            fontWeight: 'bold',
            flex: 1,
          }}
          disabled={loading}
          aria-label={editingTransaction ? 'Save changes' : 'Add transaction'}
        >
          {loading ? (editingTransaction ? 'Saving...' : 'Adding...') : editingTransaction ? 'Save Changes' : 'Add Transaction'}
        </Button>
        {editingTransaction && (
          <Button
            variant="outlined"
            sx={{ flex: 1 }}
            onClick={() => {
              onCancel();
              setError('');
            }}
            disabled={loading}
            aria-label="Cancel editing"
          >
            Cancel
          </Button>
        )}
      </Box>
    </Box>
  );
};

export default TransactionForm;