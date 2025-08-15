import React, { useEffect, useMemo, useRef, useState } from "react";
import axios from "../axios";
import {
  Box,
  Typography,
  CircularProgress,
  Paper,
  Stack,
  LinearProgress,
  Divider,
  useMediaQuery,
  Alert,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Chip,
  Tooltip as MuiTooltip,
  Grid,
  IconButton,
  TableContainer,
  TablePagination,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";

import {
  Chart as ChartJS,
  ArcElement,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";
import { Bar, Doughnut, Line } from "react-chartjs-2";

import {
  ArrowUpward,
  ArrowDownward,
  TrendingUp,
  Savings,
  AttachMoney,
  CreditCard,
  PieChartOutline,
  QueryStats,
  FileDownload,
} from "@mui/icons-material";

ChartJS.register(
  ArcElement,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  Filler
);

const formatCurrency = (n) =>
  (Number(n) || 0).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

const clamp = (v, min, max) => Math.max(min, Math.min(max, v || 0));

const downloadChart = (chartRef, filename) => {
  if (!chartRef?.current) return;
  const url = chartRef.current.toBase64Image();
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
};

function Sparkline({ values = [] }) {
  const data = {
    labels: values.map((_, i) => i + 1),
    datasets: [
      {
        data: values,
        borderWidth: 2,
        tension: 0.35,
        fill: true,
        borderColor: "rgba(59,130,246,1)",
        backgroundColor: "rgba(59,130,246,0.15)",
        pointRadius: 0,
      },
    ],
  };
  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false }, tooltip: { enabled: false } },
    scales: {
      x: { display: false, grid: { display: false } },
      y: { display: false, grid: { display: false } },
    },
  };
  return <Line data={data} options={options} />;
}

export default function SummaryPage() {
  const theme = useTheme();
  const isSm = useMediaQuery(theme.breakpoints.down("sm"));


  const [summary, setSummary] = useState(null);
  const [monthlySummary, setMonthlySummary] = useState([]);
  const [categories, setCategories] = useState([]);
  const [transactions, setTransactions] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const barRef = useRef(null);
  const donutExpenseRef = useRef(null);
  const donutIncomeRef = useRef(null);
  const cashFlowRef = useRef(null);
  const stackedAreaRef = useRef(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const [sumRes, monthlyRes, catRes, txRes] = await Promise.all([
          axios.get("/summary"),
          axios.get("/summary/detailed", { params: { interval: "monthly" } }),
          axios.get("/categories"),
          axios.get("/transactions"),
        ]);
        if (!mounted) return;
        setSummary(sumRes.data || {});
        setMonthlySummary(monthlyRes.data?.monthly || []);
        setCategories(catRes.data || []);
        setTransactions(txRes.data || []);
      } catch (e) {
        setError("Failed to load dashboard data.");
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const {
    totalIncome = 0,
    totalExpense = 0,
    totalSavings = 0,
    savingsGoalTotal = 0,
  } = summary || {};
  const balance = totalIncome - totalExpense;
  const savingsPercent = savingsGoalTotal
    ? clamp((totalSavings / savingsGoalTotal) * 100, 0, 100)
    : 0;

  const monthLabels = useMemo(
    () => monthlySummary.map((d) => d.month || ""),
    [monthlySummary]
  );
  const monthlyIncome = useMemo(
    () => monthlySummary.map((d) => d.income || 0),
    [monthlySummary]
  );
  const monthlyExpense = useMemo(
    () => monthlySummary.map((d) => d.expense || 0),
    [monthlySummary]
  );
  const monthlyBalance = useMemo(
    () => monthlySummary.map((d) => (d.income || 0) - (d.expense || 0)),
    [monthlySummary]
  );

  const expenseCategoryTotals = useMemo(() => {
    const map = new Map();
    transactions
      .filter((t) => t.type === "expense")
      .forEach((t) => {
        const key = t.category?.name || "Uncategorized";
        const amt = parseFloat(t.amount || 0) || 0;
        map.set(key, (map.get(key) || 0) + amt);
      });
    return Array.from(map.entries())
      .map(([label, value]) => ({ label, value }))
      .sort((a, b) => b.value - a.value);
  }, [transactions]);

  const incomeCategoryTotals = useMemo(() => {
    const map = new Map();
    transactions
      .filter((t) => t.type === "income")
      .forEach((t) => {
        const key = t.category?.name || "Uncategorized";
        const amt = parseFloat(t.amount || 0) || 0;
        map.set(key, (map.get(key) || 0) + amt);
      });
    return Array.from(map.entries())
      .map(([label, value]) => ({ label, value }))
      .sort((a, b) => b.value - a.value);
  }, [transactions]);

  const sparkIncome = useMemo(() => monthlyIncome.slice(-8), [monthlyIncome]);
  const sparkExpense = useMemo(() => monthlyExpense.slice(-8), [monthlyExpense]);
  const sparkBalance = useMemo(() => monthlyBalance.slice(-8), [monthlyBalance]);
  const sparkSavings = useMemo(() => {
    const steps = 8;
    const end = Number(totalSavings) || 0;
    const start = Math.max(0, end * 0.5);
    const inc = (end - start) / (steps - 1 || 1);
    return Array.from({ length: steps }, (_, i) => start + i * inc);
  }, [totalSavings]);

  const barStackedIncomeExpense = useMemo(
    () => ({
      labels: monthLabels,
      datasets: [
        {
          label: "Income",
          data: monthlyIncome,
          backgroundColor: "rgba(34,197,94,0.75)",
          borderRadius: 6,
          barPercentage: 0.8,
          categoryPercentage: 0.7,
        },
        {
          label: "Expenses",
          data: monthlyExpense,
          backgroundColor: "rgba(239,68,68,0.75)",
          borderRadius: 6,
          barPercentage: 0.8,
          categoryPercentage: 0.7,
        },
      ],
    }),
    [monthLabels, monthlyIncome, monthlyExpense]
  );
  const optionsBarStacked = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { position: "top" },
        tooltip: {
          callbacks: { label: (ctx) => `€${formatCurrency(ctx.parsed.y)}` },
        },
      },
      scales: {
        x: {
          stacked: true,
          grid: { display: false },
          ticks: { color: theme.palette.text.primary },
        },
        y: {
          stacked: true,
          grid: { color: theme.palette.divider },
          ticks: {
            color: theme.palette.text.primary,
            callback: (v) => `€${formatCurrency(v)}`,
          },
        },
      },
    }),
    [theme.palette.text.primary, theme.palette.divider]
  );
  
  const cashFlowLine = useMemo(
    () => ({
      labels: monthLabels,
      datasets: [
        {
          label: "Cash Flow (Balance)",
          data: monthlyBalance,
          fill: true,
          borderColor: "rgba(59,130,246,1)",
          backgroundColor: "rgba(59,130,246,0.20)",
          tension: 0.35,
          pointRadius: 3,
        },
      ],
    }),
    [monthLabels, monthlyBalance]
  );
  const optionsCashFlow = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: { label: (ctx) => `€${formatCurrency(ctx.parsed.y)}` },
        },
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { color: theme.palette.text.primary },
        },
        y: {
          grid: { color: theme.palette.divider },
          ticks: {
            color: theme.palette.text.primary,
            callback: (v) => `€${formatCurrency(v)}`,
          },
        },
      },
    }),
    [theme.palette.text.primary, theme.palette.divider]
  );


  const donutExpense = useMemo(
    () => ({
      labels: expenseCategoryTotals.map((c) => c.label),
      datasets: [
        {
          data: expenseCategoryTotals.map((c) => c.value),
          backgroundColor: [
            "#ef4444",
            "#f59e0b",
            "#10b981",
            "#3b82f6",
            "#8b5cf6",
            "#06b6d4",
            "#f472b6",
            "#84cc16",
            "#a855f7",
            "#f97316",
          ],
          borderWidth: 1,
        },
      ],
    }),
    [expenseCategoryTotals]
  );
  const donutIncome = useMemo(
    () => ({
      labels: incomeCategoryTotals.map((c) => c.label),
      datasets: [
        {
          data: incomeCategoryTotals.map((c) => c.value),
          backgroundColor: [
            "#22c55e",
            "#3b82f6",
            "#14b8a6",
            "#a855f7",
            "#84cc16",
            "#06b6d4",
            "#f59e0b",
            "#10b981",
            "#8b5cf6",
            "#0ea5e9",
          ],
          borderWidth: 1,
        },
      ],
    }),
    [incomeCategoryTotals]
  );
const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

const optionsDonut = useMemo(() => ({
  responsive: true,
  maintainAspectRatio: false,
  cutout: "62%",
  plugins: {
    legend: {
      position: "bottom",
      labels: {
        font: {
          size: isMobile ? 10 : 14,
        },
        boxWidth: isMobile ? 10 : 14,
        padding: isMobile ? 6 : 10,
      },
    },
    tooltip: {
      bodyFont: {
        size: isMobile ? 10 : 12,
      },
      padding: isMobile ? 6 : 8,
    },
  },
}), [isMobile]);


  const transactionsSorted = useMemo(() => {
    const parsed = transactions
      .map((t) => ({ ...t, _date: new Date(t.date || t.createdAt || "") }))
      .filter((t) => !isNaN(t._date))
      .sort((a, b) => b._date - a._date);
    return parsed;
  }, [transactions]);
  const pagedTx = useMemo(
    () =>
      transactionsSorted.slice(
        page * rowsPerPage,
        page * rowsPerPage + rowsPerPage
      ),
    [transactionsSorted, page, rowsPerPage]
  );

 
  const kpiCards = useMemo(
    () => [
      {
        label: "Income",
        value: `€${formatCurrency(totalIncome)}`,
        color: "rgba(34,197,94,1)",
        icon: <AttachMoney />,
        trendUp: true,
        spark: sparkIncome,
      },
      {
        label: "Expenses",
        value: `€${formatCurrency(totalExpense)}`,
        color: "rgba(239,68,68,1)",
        icon: <CreditCard />,
        trendUp: false,
        spark: sparkExpense,
      },
      {
        label: "Balance",
        value: `€${formatCurrency(balance)}`,
        color: "rgba(59,130,246,1)",
        icon: <TrendingUp />,
        trendUp: balance >= 0,
        spark: sparkBalance,
      },
      {
        label: "Savings",
        value: `${savingsPercent.toFixed(1)}%`,
        sub: `€${formatCurrency(totalSavings)} / €${formatCurrency(
          savingsGoalTotal
        )}`,
        progress: savingsPercent,
        color: "rgba(168,85,247,1)",
        icon: <Savings />,
        spark: sparkSavings,
      },
    ],
    [
      totalIncome,
      totalExpense,
      balance,
      savingsPercent,
      totalSavings,
      savingsGoalTotal,
      sparkIncome,
      sparkExpense,
      sparkBalance,
      sparkSavings,
    ]
  );

  if (loading) {
    return (
      <Box textAlign="center" py={10}>
        <CircularProgress />
        <Typography mt={2}>Loading dashboard...</Typography>
      </Box>
    );
  }
  if (error) {
    return (
      <Box maxWidth={520} mx="auto" mt={10}>
        <Alert severity="error">{error}</Alert>
      </Box>
    );
  }
  if (!summary) return null;

return (
  <Box
    sx={{
      p: isSm ? 2 : 4,
      minHeight: "100vh",
      minWidth: "100vw",
      background: "rgba(30, 40, 30, 0.6)",
    }}
  >
    {/* Header */}
    <Box sx={{ mb: 6, textAlign: "center", mt: { xs: 8, sm: 8, md: 6 } , mr: { xs: 2, sm: 2,}}}>
      <Typography
        variant="h3"
        fontWeight={900}
        color="white"
        sx={{
          fontFamily: "'Montserrat', 'Roboto', sans-serif'",
          fontSize: { xs: 20, sm: 28, md: "inherit" },
          mt: {md: -5}
        }}
      >
        Financial Dashboard
      </Typography>
      <Typography
        variant="subtitle1"
        color="white"
        sx={{
          mt: 1,
          fontFamily: "'Montserrat', 'Roboto', sans-serif'",
          fontSize: { xs: 12, sm: 14, md: "inherit" },
        }}
      >
        Sleek. Smart. Your finances, simplified.
      </Typography>
    </Box>

    {/* KPI Cards */}
    <Grid
  container
  rowSpacing={{ xs: 2, sm: 3, md: 4 }} 
  columnSpacing={{ xs: 1, sm: 2, md: 3 }} 
  mb={6}
  ml={{ xs: 0.5, sm: 0.5, md: 8 }}
>

      {kpiCards.map((k) => (
        <Grid key={k.label} item xs={12} sm={6} md={3}>
          <Paper
            sx={{
              p: 2,
              mb: { xs: 2, sm: 0 },
              borderRadius: 3,
              height: "100%",
              backdropFilter: "blur(10px)",
              background: "primary.light",
              boxShadow: "0 12px 28px rgba(0,0,0,0.06)",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
          >
            <Box sx={{ flexGrow: 1 }}>
              <Stack
                direction={{ xs: "column", sm: "row" }}
                alignItems="center"
                spacing={1.5}
              >
                <Box
                  sx={{
                    width: { xs: 30, sm: 35, md: 40 },
                    height: { xs: 30, sm: 35, md: 40 },
                    borderRadius: "50%",
                    background: k.color,
                    color: "#fff",
                    display: "grid",
                    placeItems: "center",
                  }}
                >
                  {k.icon}
                </Box>
                <Typography variant="subtitle2" color="text.secondary">
                  {k.label}
                </Typography>
              </Stack>

              <Stack
                direction={{ xs: "column", sm: "row" }}
                alignItems="center"
                spacing={1}
                mt={1}
              >
                <Typography variant="h5" fontWeight={800}>
                  {k.value}
                </Typography>
                {"trendUp" in k ? (
                  k.trendUp ? (
                    <ArrowUpward sx={{ color: k.color, fontSize: 18 }} />
                  ) : (
                    <ArrowDownward sx={{ color: k.color, fontSize: 18 }} />
                  )
                ) : null}
              </Stack>

              {k.sub ? (
                <Typography variant="caption" color="text.secondary">
                  {k.sub}
                </Typography>
              ) : null}
            </Box>

            {/* Bottom section */}
            <Box>
              {typeof k.progress === "number" ? (
                <LinearProgress
                  value={k.progress}
                  variant="determinate"
                  sx={{ borderRadius: 6, height: 8, mb: 1 }}
                />
              ) : null}

              <Box sx={{ height: 46 }}>
                <Sparkline values={k.spark} />
              </Box>
            </Box>
          </Paper>
        </Grid>
      ))}
    </Grid>

    {/* Charts */}
    <Grid container spacing={3} mb={3} ml={{ xs: 0, sm: 0, md: 8 }}>
      {/* Monthly Income vs Expenses */}
      <Grid item xs={12} md={4}>
        <Paper
          sx={{
            p: 2.5,
            height: { xs: 150, sm: 150, md: 420 },
            width: { xs: 300, sm: 300, md: 550 },
            maxWidth: { xs: 300, md: 550 },
            borderRadius: 3,
            display: "flex",
            flexDirection: "column",
            gap: 1.5,
          }}
        >
          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={1}
            alignItems="center"
          >
            <QueryStats fontSize="small" />
            <Typography variant="h6" fontWeight={700}>
              Monthly Income vs Expenses
            </Typography>
            <Box flexGrow={1} />
            <MuiTooltip title="Export PNG">
              <IconButton
                size="small"
                onClick={() => downloadChart(barRef, "income_vs_expenses.png")}
              >
                <FileDownload fontSize="small" />
              </IconButton>
            </MuiTooltip>
          </Stack>
          <Box sx={{ flex: 1 }}>
            <Bar ref={barRef} data={barStackedIncomeExpense} options={optionsBarStacked} />
          </Box>
        </Paper>
      </Grid>

     <Grid item xs={12} md={4}>
  <Paper
    sx={{
      p: 2.5,
      width: "100%",
      maxWidth: { xs: 300, md: 340 },
      borderRadius: 3,
      display: "flex",
      flexDirection: "column",
      gap: 1.5,
      height: "auto", 
      minHeight: { xs: 320, sm: 360, md: 420 }, 
    }}
  >
    <Stack
      direction={{ xs: "column", sm: "row" }}
      spacing={1}
      alignItems="center"
    >
      <PieChartOutline fontSize="small" />
      <Typography variant="h6" fontWeight={700}>
        Income Sources
      </Typography>
      <Box flexGrow={1} />
      <MuiTooltip title="Export PNG">
        <IconButton
          size="small"
          onClick={() => downloadChart(donutIncomeRef, "income_sources.png")}
        >
          <FileDownload fontSize="small" />
        </IconButton>
      </MuiTooltip>
    </Stack>

    {/* Chart Container */}
    <Box
      sx={{
        position: "relative",
        width: "100%",
        height: { xs: 240, sm: 280, md: 320 }, 
      }}
    >
      <Doughnut
        ref={donutIncomeRef}
        data={donutIncome}
        options={optionsDonut}
      />

      {/* Center Overlay */}
      <Box
        sx={{
          position: "absolute",
          inset: 0,
          display: "grid",
          placeItems: "center",
          pointerEvents: "none",
          px: 1,
        }}
      >
        <Box sx={{ textAlign: "center" }}>
          <Typography
            variant="subtitle2"
            color="text.secondary"
            fontSize={{ xs: 12, sm: 13 }}
          >
            Total
          </Typography>
          <Typography
            variant="h6"
            fontWeight={800}
            fontSize={{ xs: 16, sm: 18 }}
          >
            €{formatCurrency(
              incomeCategoryTotals.reduce((a, b) => a + b.value, 0)
            )}
          </Typography>
        </Box>
      </Box>
    </Box>
  </Paper>
</Grid>

      {/* Expense Breakdown */}
      <Grid item xs={12} md={4}>
<Paper
    sx={{
      p: 2.5,
      width: "100%",
      maxWidth: { xs: 300, md: 340 },
      borderRadius: 3,
      display: "flex",
      flexDirection: "column",
      gap: 1.5,
      minHeight: { xs: 320, sm: 360, md: 420 },
    }}
  >
    <Stack
      direction={{ xs: "column", sm: "row" }}
      spacing={1}
      alignItems="center"
    >
      <PieChartOutline fontSize="small" />
      <Typography variant="h6" fontWeight={700}>
        Expense Breakdown
      </Typography>
      <Box flexGrow={1} />
      <MuiTooltip title="Export PNG">
        <IconButton
          size="small"
          onClick={() =>
            downloadChart(donutExpenseRef, "expense_breakdown.png")
          }
        >
          <FileDownload fontSize="small" />
        </IconButton>
      </MuiTooltip>
    </Stack>

    {/* Chart Container */}
    <Box
      sx={{
        position: "relative",
        width: "100%",
        height: { xs: 240, sm: 280, md: 320 },
      }}
    >
      <Doughnut
        ref={donutExpenseRef}
        data={donutExpense}
        options={optionsDonut}
      />

      {/* Center Overlay */}
      <Box
        sx={{
          position: "absolute",
          inset: 0,
          display: "grid",
          placeItems: "center",
          pointerEvents: "none",
          px: 1,
        }}
      >
        <Box sx={{ textAlign: "center" }}>
          <Typography
            variant="subtitle2"
            color="text.secondary"
            fontSize={{ xs: 12, sm: 13 }}
          >
            Total
          </Typography>
          <Typography
            variant="h6"
            fontWeight={800}
            fontSize={{ xs: 16, sm: 18 }}
          >
            €{formatCurrency(
              expenseCategoryTotals.reduce((a, b) => a + b.value, 0)
            )}
          </Typography>
        </Box>
      </Box>
    </Box>
  </Paper>
</Grid>
</Grid>

    {/* Cash Flow */}
<Paper
  sx={{
    p: 2.5,
    mb: 3,
    width: "100%",
    ml: { xs: 0, sm: 0, md: 8 },
    maxWidth: { xs: 300, sm: 300, md: 1360 },
    borderRadius: 3,
    display: "flex",
    flexDirection: "column",
  }}
>
  <Stack
    direction={{ xs: "column", sm: "row" }}
    spacing={1}
    alignItems="center"
    mb={1.5}
  >
    <TrendingUp fontSize="small" />
    <Typography variant="h6" fontWeight={700}>
      Cash Flow Trend
    </Typography>
    <Box flexGrow={1} />
    <MuiTooltip title="Export PNG">
      <IconButton
        size="small"
        onClick={() => downloadChart(cashFlowRef, "cash_flow_trend.png")}
      >
        <FileDownload fontSize="small" />
      </IconButton>
    </MuiTooltip>
  </Stack>

  <Box sx={{ height: { xs: 250, sm: 300, md: 360 } }}>
    <Line ref={cashFlowRef} data={cashFlowLine} options={optionsCashFlow} />
  </Box>
</Paper>
  {/* Transactions Table */}
<Paper
  sx={{
    p: 2,
    borderRadius: 3,
    ml: { xs: 0, sm: 0, md: 8 }, 
    maxWidth: {sm: 310, xs: 310, md: 1370 }, 
  }}
>
  <Stack
    direction="row"
    alignItems="center"
    justifyContent="space-between"
    mb={1.5}
  >
    <Typography variant="h6" fontWeight={700}>
      Recent Transactions
    </Typography>
    <Chip
      label={`${transactionsSorted.length} total`}
      variant="outlined"
      size="small"
    />
  </Stack>
  <Divider sx={{ mb: 1.5 }} />
  <TableContainer sx={{ overflowX: "auto" }}>
    <Table size="small">
      <TableHead>
        <TableRow>
          <TableCell style={{ whiteSpace: "nowrap" }}>Date</TableCell>
          <TableCell>Category</TableCell>
          <TableCell>Type</TableCell>
          <TableCell align="right" style={{ whiteSpace: "nowrap" }}>
            Amount (€)
          </TableCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {pagedTx.map((t) => (
          <TableRow key={t.id || `${t._date?.toISOString()}-${t.amount}`}>
            <TableCell>
              {t._date instanceof Date && !isNaN(t._date)
                ? t._date.toLocaleDateString()
                : t.date || "-"}
            </TableCell>
            <TableCell>
              <Stack direction={{ xs: "column", sm: "row" }} spacing={1} alignItems="center">
                <MuiTooltip title={t.category?.type || ""}>
                  <Box
                    sx={{
                      width: 4,
                      height: 8,
                      borderRadius: "50%",
                      background:
                        t.type === "income"
                          ? theme.palette.success.main
                          : theme.palette.error.main,
                    }}
                  />
                </MuiTooltip>
                <Typography variant="body2">
                  {t.category?.name || "Uncategorized"}
                </Typography>
              </Stack>
            </TableCell>
            <TableCell>
              <Typography
                variant="body2"
                sx={{
                  color:
                    t.type === "income"
                      ? theme.palette.success.main
                      : theme.palette.error.main,
                  fontWeight: 600,
                  textTransform: "capitalize",
                }}
              >
                {t.type}
              </Typography>
            </TableCell>
            <TableCell align="right">
              {formatCurrency(parseFloat(t.amount || 0))}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  </TableContainer>

  <TablePagination
    component="div"
    count={transactionsSorted.length}
    page={page}
    onPageChange={(_, p) => setPage(p)}
    rowsPerPage={rowsPerPage}
    onRowsPerPageChange={(e) => {
      setRowsPerPage(parseInt(e.target.value, 10));
      setPage(0);
    }}
    rowsPerPageOptions={[5, 10, 25, 50]}
  />
</Paper>


    <Box height={24} />
  </Box>
);
}