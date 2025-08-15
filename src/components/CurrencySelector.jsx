import React, { useEffect, useState, useRef } from 'react';
import axios from '../axios';
import { PiTreasureChestFill } from 'react-icons/pi';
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
  Card,
  Avatar,
} from '@mui/material';
import CurrencyExchangeImage from '../pages/currency.png'; 

const CurrencyDashboard = () => {
  const [currencies, setCurrencies] = useState([]);
  const [rates, setRates] = useState({});
  const [baseCurrency, setBaseCurrency] = useState('');
  const [targetCurrency, setTargetCurrency] = useState('');
  const [amount, setAmount] = useState(1);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState('');

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const fetchIdRef = useRef(0);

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
        setLastUpdated(new Date().toLocaleTimeString());
      } catch (error) {
        console.error('Error fetching initial rates:', error);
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
            const newTarget = Object.keys(res.data?.rates || {}).find(c => c !== baseCurrency) || '';
            setTargetCurrency(newTarget);
          }
          setLastUpdated(new Date().toLocaleTimeString());
        }
      } catch (error) {
        if (fetchIdRef.current === currentFetchId) {
          console.error('Error fetching rates:', error);
          setRates({});
          setTargetCurrency('');
        }
      } finally {
        if (fetchIdRef.current === currentFetchId) setLoading(false);
      }
    };
    fetchRates();
  }, [baseCurrency, targetCurrency]);

  const handleBaseCurrencyChange = (e) => setBaseCurrency(e.target.value);
  const handleTargetCurrencyChange = (e) => setTargetCurrency(e.target.value);
  const handleAmountChange = (e) => {
    const value = e.target.value;
    if (value === '') return setAmount('');
    const num = Number(value);
    if (!isNaN(num) && num >= 0) setAmount(num);
  };

  const popularConversions = ['USD/EUR', 'USD/GBP', 'USD/JPY', 'EUR/GBP', 'AUD/USD', 'CAD/JPY', 'GBP/JPY'];

  return (
    <Paper
      elevation={4}
      sx={{
        maxWidth: 800,
        mx: 'auto',
        mt: 0,
        p: isMobile ? 3 : 4,
        borderRadius: 4,
        bgcolor: 'background.paper',
        boxShadow: 3,
      }}
    >
      {/* Hero Image */}
      <Box display="flex" justifyContent="center" mb={4} mt={-2}>
        <Avatar
          variant="rounded"
          src={CurrencyExchangeImage}
          sx={{ width: isMobile ? 400 : 800, height: isMobile ? 250 : 330 }}
        />
      </Box>

      {/* Header */}
      <Box display="flex" alignItems="center" mb={3} flexDirection={isMobile ? 'column' : 'row'}>
  <Box
    sx={{
      mr: isMobile ? 0 : 23, // 184px / 8 = 23 spacing units
      mb: isMobile ? 1 : 0
    }}
  >
    <PiTreasureChestFill size={36} />
  </Box>
  <Typography
    variant="h4"
    fontWeight="bold"
    textAlign="center"
  >
    Currency Dashboard
  </Typography>
</Box>

      {/* Description */}
      <Typography mb={2} color="text.secondary" textAlign="center">
        Quickly convert currencies and track popular exchange rates. Stay informed and make smarter financial decisions every day.
      </Typography>

      {/* Last Updated */}
      {lastUpdated && (
        <Typography variant="caption" color="text.secondary" textAlign="center" mb={4} display="block">
          Rates last updated: {lastUpdated}
        </Typography>
      )}

      {loading ? (
        <Box display="flex" justifyContent="center" alignItems="center" height={200}>
          <CircularProgress />
        </Box>
      ) : (
        <>
          {/* Currency Selectors */}
          <Box display="flex" flexDirection={isMobile ? 'column' : 'row'} gap={3} mb={3}>
            <Box flex={1}>
              <Typography variant="subtitle2" mb={1}>Base Currency</Typography>
              <Select value={baseCurrency} onChange={handleBaseCurrencyChange} fullWidth size="small">
                {currencies.map(c => <MenuItem key={c} value={c}>{c}</MenuItem>)}
              </Select>
            </Box>

            <Box flex={1}>
              <Typography variant="subtitle2" mb={1}>Convert To</Typography>
              <Select
                value={targetCurrency}
                onChange={handleTargetCurrencyChange}
                fullWidth
                size="small"
                disabled={!targetCurrency}
              >
                {currencies.filter(c => c !== baseCurrency).map(c => (
                  <MenuItem key={c} value={c}>{c}</MenuItem>
                ))}
              </Select>
            </Box>
          </Box>

          {/* Amount input */}
          <Box mb={3}>
            <Typography variant="subtitle2" mb={1}>Amount</Typography>
            <TextField
              type="number"
              value={amount}
              onChange={handleAmountChange}
              fullWidth
              size="small"
              inputProps={{ min: 0, step: 'any' }}
            />
          </Box>

          {/* Conversion Result */}
          <Box mt={2} p={3} bgcolor="primary.light" borderRadius={2} mb={4}>
            <Typography variant="subtitle1" fontWeight="medium">Converted Amount:</Typography>
            <Typography variant="h6" fontWeight="bold" mt={1}>
              {amount || 0} {baseCurrency} ={' '}
              {rates[targetCurrency] && amount !== '' ? (amount * rates[targetCurrency]).toFixed(2) : 'N/A'} {targetCurrency}
            </Typography>
          </Box>

          {/* Info Cards */}
          <Box display="flex" flexWrap="wrap" gap={2} mb={4}>
            <Card sx={{ flex: '1 1 120px', p: 2, textAlign: 'center' }}>
              <Typography>Total Currencies</Typography>
              <Typography fontWeight="bold">{currencies.length}</Typography>
            </Card>
            <Card sx={{ flex: '1 1 120px', p: 2, textAlign: 'center' }}>
              <Typography>Base Currency</Typography>
              <Typography fontWeight="bold">{baseCurrency}</Typography>
            </Card>
          </Box>

          {/* Popular Conversions */}
          <Typography variant="h6" mb={2}>Popular Conversions</Typography>
          <Box display="flex" flexWrap="wrap" gap={2} mb={4}>
            {popularConversions.map((pair) => {
              const [from, to] = pair.split('/');
              const converted = rates[to] ? (1 * rates[to]).toFixed(2) : 'N/A';
              return (
                <Card
                  key={pair}
                  sx={{
                    flex: '1 1 150px',
                    p: 2,
                    textAlign: 'center',
                    bgcolor: 'primary.light',
                    transition: 'transform 0.2s',
                    '&:hover': { transform: 'scale(1.05)' },
                  }}
                >
                  <Typography fontWeight="bold">{from} → {to}</Typography>
                  <Typography mt={1}>{converted} {to}</Typography>
                </Card>
              );
            })}
          </Box>

          {/* Footer Tip */}
          <Box mt={4} p={2} bgcolor="grey.100" borderRadius={2}>
            <Typography variant="body2" textAlign="center" color="text.secondary">
              Tip: Exchange rates fluctuate daily. Always double-check before making financial decisions.
            </Typography>
          </Box>
        </>
      )}
    </Paper>
  );
};

export default CurrencyDashboard;
