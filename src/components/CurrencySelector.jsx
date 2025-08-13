import React, { useEffect, useState, useRef } from 'react';
import axios from '../axios';
import {
  Box,
  Typography,
  Select,
  MenuItem,
  TextField,
  CircularProgress,
  Paper,
  useTheme,
  useMediaQuery,
} from '@mui/material';

const CurrencyDashboard = () => {
  const [currencies, setCurrencies] = useState([]);
  const [rates, setRates] = useState({});
  const [baseCurrency, setBaseCurrency] = useState('');
  const [targetCurrency, setTargetCurrency] = useState('');
  const [amount, setAmount] = useState(1);
  const [loading, setLoading] = useState(true);

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  // Use ref to track latest fetch for race condition prevention
  const fetchIdRef = React.useRef(0);

  useEffect(() => {
    const fetchInitialRates = async () => {
      setLoading(true);
      try {
        const res = await axios.get('/exchange-rates?base=USD');
        const currencyList = Object.keys(res.data?.rates || {}).sort();
        setCurrencies(currencyList);
        setRates(res.data.rates);
        setBaseCurrency('USD');
        setTargetCurrency(currencyList.includes('EUR') ? 'EUR' : currencyList[0] || '');
      } catch (error) {
        console.error('Error fetching initial rates:', error);
        setCurrencies([]);
        setRates({});
      } finally {
        setLoading(false);
      }
    };

    fetchInitialRates();
  }, []);

  useEffect(() => {
    if (!baseCurrency) return;

    const fetchRates = async () => {
      const currentFetchId = ++fetchIdRef.current;
      setLoading(true);
      try {
        const res = await axios.get(`/exchange-rates?base=${baseCurrency}`);
        if (fetchIdRef.current === currentFetchId) {
          setRates(res.data?.rates || {});
          if (!res.data?.rates[targetCurrency]) {
            const newTarget =
              Object.keys(res.data?.rates || {}).find((c) => c !== baseCurrency) || '';
            setTargetCurrency(newTarget);
          }
        }
      } catch (error) {
        if (fetchIdRef.current === currentFetchId) {
          console.error('Error fetching rates:', error);
          setRates({});
          setTargetCurrency('');
        }
      } finally {
        if (fetchIdRef.current === currentFetchId) {
          setLoading(false);
        }
      }
    };

    fetchRates();
  }, [baseCurrency, targetCurrency]);

  const handleBaseCurrencyChange = (e) => {
    setBaseCurrency(e.target.value);
  };

  const handleTargetCurrencyChange = (e) => {
    setTargetCurrency(e.target.value);
  };

  const handleAmountChange = (e) => {
    const value = e.target.value;
    if (value === '') {
      setAmount('');
      return;
    }
    const num = Number(value);
    if (!isNaN(num) && num >= 0) {
      setAmount(num);
    }
  };

  return (
    <>
    <Paper
  elevation={3}
  sx={{
    p: 6,
    maxWidth: 600,
    borderRadius: 3,
    boxShadow: 3,
    margin: 'auto',
    mt: 4,
    bgcolor: 'primary.light',
  }}
>
  <Typography
    variant="h4"
    ml={16}
    gutterBottom
    sx={{ color: 'text.primary', fontWeight: 'bold' }}
  >
    Currency Dashboard
  </Typography>

  {loading && (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: 200,
      }}
    >
      <CircularProgress />
    </Box>
      )}

      {!loading && (
        <>
          <Box
            sx={{
              display: 'flex',
              flexDirection: isMobile ? 'column' : 'row',
              gap: 2,
              mb: 2,
            }}
          >
            <Box sx={{ flex: 1 }}>
              <Typography variant="subtitle1" gutterBottom>
                Base Currency:
              </Typography>
              <Select
                aria-label="Select base currency"
                value={baseCurrency}
                onChange={handleBaseCurrencyChange}
                fullWidth
                size="small"
              >
                {currencies.map((currency) => (
                  <MenuItem key={currency} value={currency}>
                    {currency}
                  </MenuItem>
                ))}
              </Select>
            </Box>

            <Box sx={{ flex: 1 }}>
              <Typography variant="subtitle1" gutterBottom>
                Convert To:
              </Typography>
              <Select
                aria-label="Select target currency"
                value={targetCurrency}
                onChange={handleTargetCurrencyChange}
                fullWidth
                size="small"
                disabled={!targetCurrency}
              >
                {currencies
                  .filter((currency) => currency !== baseCurrency)
                  .map((currency) => (
                    <MenuItem key={currency} value={currency}>
                      {currency}
                    </MenuItem>
                  ))}
              </Select>
            </Box>
          </Box>

          <Box sx={{ mb: 2 }}>
            <Typography variant="subtitle1" gutterBottom>
              Amount:
            </Typography>
            <TextField
              type="number"
              value={amount}
              onChange={handleAmountChange}
              fullWidth
              size="small"
              inputProps={{ min: 0, step: 'any' }}
              aria-label="Amount to convert"
              disabled={loading}
            />
          </Box>

          <Typography variant="h6" gutterBottom aria-live="polite" aria-atomic="true">
            Converted Amount:
          </Typography>
          <Typography>
            {amount || 0} {baseCurrency} ={' '}
            {rates[targetCurrency] && amount !== '' ? (amount * rates[targetCurrency]).toFixed(2) : 'N/A'}{' '}
            {targetCurrency}
          </Typography>
        </>
      )}
    </Paper>
    </>
  );
};

export default CurrencyDashboard;
