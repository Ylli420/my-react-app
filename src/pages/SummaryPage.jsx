import React, { useEffect, useState, useRef, useMemo } from 'react';
import axios from '../axios';
import { useTheme } from '@mui/material/styles';
import DownloadIcon from '@mui/icons-material/Download';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import {
  Box,
  Typography,
  CircularProgress,
  Alert,
  Paper,
  Stack,
  LinearProgress,
  MenuItem,
  Select,
  FormControl,
  Button,
  Tabs,
  Tab,
  useMediaQuery,
  Divider,

} from '@mui/material';

import {
  Chart as ChartJS,
  ArcElement,
  BarElement,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  Filler,
  TimeScale,
} from 'chart.js';

import 'chartjs-adapter-date-fns';

import zoomPlugin from 'chartjs-plugin-zoom';
import ChartDataLabels from 'chartjs-plugin-datalabels';

import { Doughnut, Bar, Line } from 'react-chartjs-2';

import chroma from 'chroma-js';

import { motion, AnimatePresence } from 'framer-motion';

ChartJS.register(
  ArcElement,
  BarElement,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  Filler,
  TimeScale,
  zoomPlugin,
  ChartDataLabels
);

const formatCurrency = (num) =>
  num.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const downloadImage = (chartRef, filename) => {
  if (!chartRef.current) return;
  const url = chartRef.current.toBase64Image();
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
};

function TabPanel(props) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`summary-tabpanel-${index}`}
      aria-labelledby={`summary-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  );
}

const generateCategoryColors = (count, baseColors) => {
  if (count === 0) return [];
  if (count === 1) return [baseColors[0]];
  return chroma.scale(baseColors).mode('lab').colors(count);
};

const SummaryPage = () => {
  const theme = useTheme();
  const isSmUp = useMediaQuery(theme.breakpoints.up('sm'));

  // State per section loading
  const [loadingSummary, setLoadingSummary] = useState(true);
  const [loadingDetailed, setLoadingDetailed] = useState(true);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [loadingTransactions, setLoadingTransactions] = useState(true);

  const [summary, setSummary] = useState(null);
  const [monthlySummary, setMonthlySummary] = useState(null);
  const [errorSummary, setErrorSummary] = useState('');
  const [errorDetailed, setErrorDetailed] = useState('');
  const [errorCategories, setErrorCategories] = useState('');
  const [errorTransactions, setErrorTransactions] = useState('');

  const [lineFilter, setLineFilter] = useState('both');
  const [incomeCategories, setIncomeCategories] = useState([]);
  const [expenseCategories, setExpenseCategories] = useState([]);

  const [tab, setTab] = useState(0);

  // Date selectors - let user pick month/year dynamically
  const currentDate = new Date();
  const [selectedYear, setSelectedYear] = useState(currentDate.getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(currentDate.getMonth());

  const lineChartRef = useRef();

  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];

  // Year range for selector: currentYear -5 to currentYear +1 (adjust as needed)
  const yearRange = Array.from(
    { length: 7 },
    (_, i) => currentDate.getFullYear() - 5 + i
  );

  // Fetch summary
  const fetchSummary = async () => {
    setLoadingSummary(true);
    setErrorSummary('');
    try {
      const res = await axios.get('/summary');
      setSummary(res.data);
    } catch {
      setErrorSummary('Failed to load summary. Please try again later.');
    } finally {
      setLoadingSummary(false);
    }
  };

  // Fetch detailed monthly summary for selected month/year
  const fetchDetailedSummary = async () => {
    setLoadingDetailed(true);
    setErrorDetailed('');
    try {
      const res = await axios.get('/summary/detailed', {
        params: {
          interval: 'monthly',
          year: selectedYear,
          month: selectedMonth + 1,
        },
      });
      setMonthlySummary(res.data.monthly || []);
    } catch {
      setErrorDetailed('Failed to load detailed summary.');
    } finally {
      setLoadingDetailed(false);
    }
  };

  const fetchCategories = async () => {
    setLoadingCategories(true);
    setErrorCategories('');
    try {
      const res = await axios.get('/categories');
      const cats = res.data;

      // Generate distinct colors for income/expense categories
      const incomeCount = cats.filter((c) => c.type === 'income').length;
      const expenseCount = cats.filter((c) => c.type === 'expense').length;

      const incomeColors = generateCategoryColors(incomeCount, [
        theme.palette.success.main,
        theme.palette.success.light,
        theme.palette.success.dark,
      ]);
      const expenseColors = generateCategoryColors(expenseCount, [
        theme.palette.error.main,
        theme.palette.error.light,
        theme.palette.error.dark,
      ]);

      setIncomeCategories(
        cats
          .filter((c) => c.type === 'income')
          .map((c, idx) => ({
            label: c.name,
            value: 0,
            color: incomeColors[idx],
          }))
      );

      setExpenseCategories(
        cats
          .filter((c) => c.type === 'expense')
          .map((c, idx) => ({
            label: c.name,
            value: 0,
            color: expenseColors[idx],
          }))
      );
    } catch (err) {
      setErrorCategories('Failed to load categories.');
      console.error('Failed to load categories', err);
    } finally {
      setLoadingCategories(false);
    }
  };

  const fetchCategoryTotals = async () => {
    setLoadingTransactions(true);
    setErrorTransactions('');
    try {
      const res = await axios.get('/transactions');
      const transactions = res.data;

      const sumByCategory = (type) =>
        transactions
          .filter((t) => t.type === type)
          .reduce((acc, t) => {
            const catName = t.category?.name || 'Uncategorized';
            const amount = parseFloat(t.amount) || 0;
            acc[catName] = (acc[catName] || 0) + amount;
            return acc;
          }, {});

      const incomeTotals = sumByCategory('income');
      const expenseTotals = sumByCategory('expense');

      setIncomeCategories((prev) =>
        prev.map((c) => ({ ...c, value: incomeTotals[c.label] || 0 }))
      );

      setExpenseCategories((prev) =>
        prev.map((c) => ({ ...c, value: expenseTotals[c.label] || 0 }))
      );
    } catch (err) {
      setErrorTransactions('Failed to load transactions.');
      console.error('Failed to load transactions', err);
    } finally {
      setLoadingTransactions(false);
    }
  };

  useEffect(() => {
    fetchSummary();
    fetchCategories();
    fetchCategoryTotals();
  }, []);

  useEffect(() => {
    fetchDetailedSummary();
  }, [selectedMonth, selectedYear]);

  const handleTabChange = (e, newValue) => setTab(newValue);

  const doughnutIncomeData = useMemo(() => ({
    labels: incomeCategories.map((c) => c.label),
    datasets: [
      {
        data: incomeCategories.map((c) => c.value),
        backgroundColor: incomeCategories.map((c) => c.color),
        hoverOffset: 30,
hoverBorderColor: theme.palette.primary.main,
      },
    ],
  }), [incomeCategories]);

  const doughnutExpenseData = useMemo(() => ({
    labels: expenseCategories.map((c) => c.label),
    datasets: [
      {
        data: expenseCategories.map((c) => c.value),
        backgroundColor: expenseCategories.map((c) => c.color),
        hoverOffset: 30,
      },
    ],
  }), [expenseCategories]);

  const doughnutOptions = useMemo(() => ({
  cutout: '60%',
  maintainAspectRatio: false,
  animation: {
    animateScale: true,
    animateRotate: true,
  },
  plugins: {
    legend: { position: 'right', labels: { color: theme.palette.text.primary } },
    datalabels: {
      color: theme.palette.text.primary,
      formatter: (value, ctx) => {
        const label = ctx.chart.data.labels[ctx.dataIndex];
        return `${label}\n€${formatCurrency(value)}`;
      },
      font: { weight: 'bold' },
    },
  },
}), [theme.palette.text.primary]);

  const { totalIncome = 0, totalExpense = 0, totalSavings = 0, savingsGoalTotal = 0 } = summary || {};
  const balance = totalIncome - totalExpense;
  const savingsPercent = savingsGoalTotal > 0 ? Math.min(100, (totalSavings / savingsGoalTotal) * 100) : 0;

  const barData = useMemo(() => ({
    labels: ['Savings Goal'],
    datasets: [
      {
        label: 'Saved',
        data: [totalSavings],
        backgroundColor: theme.palette.info.main,
        barThickness: 30,
      },
      {
        label: 'Remaining',
        data: [Math.max(savingsGoalTotal - totalSavings, 0)],
        backgroundColor: theme.palette.grey[300],
        barThickness: 26,
      },
    ],
  }), [totalSavings, savingsGoalTotal, theme.palette]);

  const barOptions = useMemo(() => ({
    indexAxis: 'y',
    responsive: true,
    plugins: {
      legend: { position: 'top', labels: { color: theme.palette.text.primary } },
      tooltip: {
        callbacks: {
          label: (ctx) => `€${formatCurrency(ctx.parsed.x)}`,
        },
      },
    },
    scales: {
      x: {
        stacked: true,
        ticks: {
          color: theme.palette.text.primary,
          callback: (val) => `€${formatCurrency(val)}`,
        },
        grid: { color: theme.palette.divider },
      },
      y: {
        stacked: true,
        ticks: { color: theme.palette.text.primary },
        grid: { color: theme.palette.divider },
      },
    },
  }), [theme.palette]);

  const prepareLineData = (data) => {
    if (!data) return null;

    const datasets = [];
    if (lineFilter === 'both' || lineFilter === 'income') {
      datasets.push({
        label: 'Income',
        data: data.map((d) => d.income),
        borderColor: theme.palette.success.main,
        backgroundColor: theme.palette.success.light,
        fill: true,
        tension: 0.3,
        pointRadius: 3,
      });
    }
    if (lineFilter === 'both' || lineFilter === 'expense') {
      datasets.push({
        label: 'Expense',
        data: data.map((d) => d.expense),
        borderColor: theme.palette.error.main,
        backgroundColor: theme.palette.error.light,
        fill: true,
        tension: 0.3,
        pointRadius: 3,
      });
    }
    return {
      labels: data.map((d) => new Date(d.date)),
      datasets,
    };
  };

  const lineOptions = useMemo(() => ({
    responsive: true,
    interaction: {
      mode: 'nearest',
      intersect: false,
    },
    animation: {
      duration: 700,
      easing: 'easeOutQuart',
    },
    plugins: {
      zoom: {
        zoom: {
          wheel: { enabled: false },
          pinch: { enabled: false },
          mode: 'x',
        },
        pan: {
          enabled: false,
        },
      },
    },
    scales: {
      x: {
        type: 'time',
        time: {
          unit: 'month',
          tooltipFormat: 'PP',
        },
        title: {
          display: true,
          text: 'Date',
          color: theme.palette.text.primary,
        },
        ticks: { color: theme.palette.text.primary },
        grid: { color: theme.palette.divider },
      },
      y: {
        beginAtZero: true,
        title: {
          display: true,
          text: 'Amount (€)',
          color: theme.palette.text.primary,
        },
        ticks: { color: theme.palette.text.primary },
        grid: { color: theme.palette.divider },
      },
    },
  }), [theme.palette]);

  const chartData = useMemo(() => prepareLineData(monthlySummary), [monthlySummary, lineFilter]);


 const SummaryCards = ({ summary = {} }) => {
  const theme = useTheme();
  const isSmUp = useMediaQuery(theme.breakpoints.up('sm'));

 const {
    totalIncome = 0,
    totalExpense = 0,
    totalSavings = 0,
    savingsGoalTotal = 0,
  } = summary;

  const balance = totalIncome - totalExpense;
  const savingsPercent = savingsGoalTotal > 0
    ? (totalSavings / savingsGoalTotal) * 100
    : 0;

  const cards = [
    {
      title: 'Income',
      value: totalIncome,
      color: theme.palette.success.main,
      trend: totalIncome >= 0 ? 'up' : 'down',
    },
    {
      title: 'Expenses',
      value: totalExpense,
      color: theme.palette.error.light,
      trend: totalExpense >= 0 ? 'up' : 'down',
    },
    {
      title: 'Balance',
      value: balance,
      color: balance >= 0
        ? theme.palette.primary.lightBlue
        : theme.palette.primary.blue,
      trend: balance >= 0 ? 'up' : 'down',
    },
    {
      title: 'Savings',
      value: `${savingsPercent.toFixed(1)}%`,
      isProgress: true,
      progressValue: savingsPercent,
      progressLabel: `€${formatCurrency(totalSavings)} / €${formatCurrency(savingsGoalTotal)}`,
      color: theme.palette.info.main,
    },
  ];

  return (
    <Stack
      direction={isSmUp ? 'row' : 'column'}
      spacing={3}
      justifyContent="center"
      mb={6}
    >
      {cards.map(
        ({ title, value, color, isProgress, progressValue, progressLabel, trend }) => (
          <Paper
            key={title}
            elevation={3}
            sx={{
              flex: 1,
              p: 3,
              borderRadius: 2,
              backgroundColor: theme.palette.background.paper,
              minWidth: 220,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              boxShadow: theme.shadows[3],
            }}
          >
            <Typography
              variant="subtitle2"
              color="text.secondary"
              sx={{ letterSpacing: 0.5 }}
              gutterBottom
            >
              {title}
            </Typography>

            <Divider sx={{ my: 1 }} />

            {!isProgress ? (
              <Stack direction="row" alignItems="center" justifyContent="center" spacing={1}>
                <Typography variant="h4" fontWeight="bold" color={color}>
                  €{formatCurrency(value)}
                </Typography>
                {trend === 'up' ? (
                  <ArrowUpwardIcon sx={{ color, fontSize: 24 }} />
                ) : (
                  <ArrowDownwardIcon sx={{ color, fontSize: 24 }} />
                )}
              </Stack>
            ) : (
              <>
                <Typography variant="h4" fontWeight="bold" color={color} mb={1}>
                  {value}
                </Typography>
                <Typography variant="body2" color="text.secondary" mb={1}>
                  {progressLabel}
                </Typography>
                <LinearProgress
                  variant="determinate"
                  value={progressValue}
                  sx={{ height: 10, borderRadius: 5 }}
                  color="info"
                />
              </>
            )}
          </Paper>
        )
      )}
    </Stack>
  );
};


  const ChartsTabs = () => {
    const isXs = useMediaQuery(theme.breakpoints.down('sm'));

    return (
      <>
        <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
          <Tabs
            value={tab}
            onChange={handleTabChange}
            centered={!isXs}
            variant={isXs ? 'scrollable' : 'standard'}
            scrollButtons="auto"
            allowScrollButtonsMobile
            aria-label="summary tabs"
          >
            <Tab label="Income & Expense Breakdown" />
            <Tab label="Savings Goal Progress" />
            <Tab label="Income & Expenses Over Time" />
          </Tabs>
        </Box>

        <AnimatePresence exitBeforeEnter>
          <motion.div
            key={tab}
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            transition={{ duration: 0.4 }}
          >
            <TabPanel value={tab} index={0}>
              {(loadingCategories || loadingTransactions) && (
                <Box textAlign="center" py={10}>
                  <CircularProgress />
                  <Typography mt={2} color="text.secondary">
                    Loading categories...
                  </Typography>
                </Box>
              )}

              {!loadingCategories && !loadingTransactions && (
                <Stack
                  direction={isSmUp ? 'row' : 'column'}
                  spacing={4}
                  justifyContent="center"
                  alignItems="center"
                >
                  <Paper
                    elevation={5}
                    sx={{
                      width: 530,
                      height: 300,
                      borderRadius: 2,
                      p: 4,
                      backgroundColor: theme.palette.background.paper,
                      boxShadow: theme.shadows[5],
                    }}
                  >
                    <Typography variant="h6" textAlign="center" mb={3} color="text.primary">
                      Income Breakdown
                    </Typography>
                    <Box sx={{ height: 230 }}>
                      <Doughnut data={doughnutIncomeData} options={doughnutOptions} />
                    </Box>
                  </Paper>

                  <Paper
                    elevation={5}
                    sx={{
                      width: 530,
                      height: 300,
                      borderRadius: 2,
                      p: 4,
                      backgroundColor: theme.palette.background.paper,
                      boxShadow: theme.shadows[5],
                    }}
                  >
                    <Typography variant="h6" textAlign="center" mb={3} color="text.primary">
                      Expense Breakdown
                    </Typography>
                    <Box sx={{ height: 230 }}>
                      <Doughnut data={doughnutExpenseData} options={doughnutOptions} />
                    </Box>
                  </Paper>
                </Stack>
              )}
            </TabPanel>

            <TabPanel value={tab} index={1}>
              {loadingSummary ? (
                <Box textAlign="center" py={10}>
                  <CircularProgress />
                  <Typography mt={2} color="text.secondary">
                    Loading savings goal...
                  </Typography>
                </Box>
              ) : (
                <Paper
                  elevation={5}
                  sx={{
                    maxWidth: 600,
                    mx: 'auto',
                    p: 3,
                    borderRadius: 4,
                    backgroundColor: theme.palette.background.paper,
                    boxShadow: theme.shadows[5],
                  }}
                >
                  <Typography variant="h6" textAlign="center" mb={4} color="text.primary">
                    Savings Goal Progress
                  </Typography>
                  <Box sx={{ height: 180 }}>
                    <Bar data={barData} options={barOptions} />
                  </Box>
                </Paper>
              )}
            </TabPanel>

            <TabPanel value={tab} index={2}>
              <Paper
                elevation={5}
                sx={{
                  maxWidth: 1200,
                  mx: 'auto',
                  p: 3,
                  borderRadius: 4,
                  backgroundColor: theme.palette.background.paper,
                  boxShadow: theme.shadows[5],
                }}
              >
                <Stack
                  direction={{ xs: 'column', sm: 'row' }}
                  spacing={3}
                  mb={3}
                  justifyContent="space-between"
                  alignItems="center"
                  sx={{ backgroundColor: theme.palette.action.hover, p: 2, borderRadius: 2 }}
                >
                  <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems="center">
                    <Typography
                      variant="subtitle1"
                      fontWeight="600"
                      minWidth={160}
                      textAlign="center"
                      sx={{ userSelect: 'none' }}
                    >
                      {months[selectedMonth]} {selectedYear}
                    </Typography>

                    <FormControl size="small" sx={{ minWidth: 100 }}>
                      <Select
                        labelId="month-select-label"
                        id="month-select"
                        value={selectedMonth}
                        onChange={(e) => setSelectedMonth(Number(e.target.value))}
                        aria-label="Select month"
                      >
                        {months.map((m, idx) => (
                          <MenuItem key={m} value={idx}>
                            {m}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>

                    <FormControl size="small" sx={{ minWidth: 100 }}>
                      <Select
                        labelId="year-select-label"
                        id="year-select"
                        value={selectedYear}
                        onChange={(e) => setSelectedYear(Number(e.target.value))}
                        aria-label="Select year"
                      >
                        {yearRange.map((y) => (
                          <MenuItem key={y} value={y}>
                            {y}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Stack>

                  <Stack direction="row" spacing={2} alignItems="center">
                    <FormControl size="small" sx={{ minWidth: 160 }}>
                      <Select
                        labelId="line-filter-label"
                        value={lineFilter}
                        label="Show Data"
                        onChange={(e) => setLineFilter(e.target.value)}
                      >
                        <MenuItem value="both">Income & Expense</MenuItem>
                        <MenuItem value="income">Income Only</MenuItem>
                        <MenuItem value="expense">Expense Only</MenuItem>
                      </Select>
                    </FormControl>

                    <Button
                      variant="contained"
                      startIcon={<DownloadIcon />}
                      onClick={() =>
                        downloadImage(
                          lineChartRef,
                          `financial_summary_${lineFilter}_${selectedYear}_${selectedMonth + 1}.png`
                        )
                      }
                      disabled={!monthlySummary || monthlySummary.length === 0}
                    >
                      Export PNG
                    </Button>
                  </Stack>
                </Stack>

                <Box
                  sx={{
                    minHeight: 360,
                    border: `1px solid ${theme.palette.divider}`,
                    borderRadius: 3,
                    p: 2,
                    width: '97%',
                  }}
                >
                  {loadingDetailed ? (
                    <Box textAlign="center" py={10}>
                      <CircularProgress />
                      <Typography mt={2} color="text.secondary">
                        Loading monthly data...
                      </Typography>
                    </Box>
                  ) : monthlySummary && monthlySummary.length > 0 ? (
                    <Line ref={lineChartRef} data={chartData} options={lineOptions} />
                  ) : (
                    <Typography color="text.secondary" textAlign="center" pt={6} fontWeight={600}>
                      No data available for this month.
                    </Typography>
                  )}
                </Box>
              </Paper>
            </TabPanel>
          </motion.div>
        </AnimatePresence>
      </>
    );
  };
  if (errorSummary) {
    return (
      <Box maxWidth={480} mx="auto" mt={10}>
        <Alert severity="error">{errorSummary}</Alert>
      </Box>
    );
  }
  if (loadingSummary) {
    return (
      <Box textAlign="center" mt={12}>
        <CircularProgress color="primary" />
        <Typography mt={2} color="text.secondary">
          Loading summary...
        </Typography>
      </Box>
    );
  }
  if (!summary) return null;
  return (
    <Box
      maxWidth="lg"
      mx="auto"
      px={{ xs: 2, sm: 4 }}
      mt={6}
      mb={8}
      sx={{ minHeight: '100vh', backgroundColor: theme.palette.primary.light }}
    >
      <Typography
        variant="h4"
        fontWeight="bold"
        textAlign="center"
        mb={4}
        sx={{ color: theme.palette.text.primary }}
      >
        Financial Summary
      </Typography>

      <SummaryCards summary={summary} />
<ChartsTabs summary={summary} />

    </Box>
  );
};

export default SummaryPage;
