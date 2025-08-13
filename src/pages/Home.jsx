import React from 'react';
import { Box, Button, Container, Typography, Stack, Paper } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { FaPiggyBank, FaChartPie, FaExchangeAlt } from 'react-icons/fa';
import { motion } from 'framer-motion';

const fadeInUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.8 } },
};

const Home = () => {
  const navigate = useNavigate();
  const isLoggedIn = Boolean(localStorage.getItem('token'));

  return (
    <Container
      maxWidth="sm"
      component={motion.div}
      initial="hidden"
      animate="visible"
      variants={fadeInUp}
      sx={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        bgcolor: 'background.paper', 
        p: 4,
        borderRadius: 3,
        boxShadow: 3,
        fontFamily: 'Arial, sans-serif',
        color: 'text.primary', 
      }}
    >
      <Typography
        variant="h3"
        component={motion.h1}
        sx={{ color: 'primary.main', mb: 2, fontWeight: 'bold', textAlign: 'center' }} 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3, duration: 1 }}
      >
        Personal Finance Tracker
      </Typography>

      <Typography
        variant="subtitle1"
        component={motion.p}
        sx={{ color: '#3b2a2aff', mb: 5, textAlign: 'center' }} 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6, duration: 1 }}
      >
        Easily track your income and expenses, set savings goals, and manage your finances like a pro.
      </Typography>

      {!isLoggedIn ? (
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={3}
          component={motion.div}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9, duration: 0.8 }}
          sx={{ mb: 6, width: '100%', justifyContent: 'center' }}
        >
          <Button
            variant="contained"
            size="large"
            onClick={() => navigate('/login')}
            sx={{
              flexGrow: 1,
              bgcolor: 'primary.main',
              ':hover': { bgcolor: 'primary.dark' },
              fontWeight: 'bold',
              boxShadow: 3,
            }}
          >
            Login
          </Button>
          <Button
            variant="contained"
            size="large"
            onClick={() => navigate('/register')}
            sx={{
              flexGrow: 1,
              bgcolor: 'primary.light',
              color: 'text.primary',
              ':hover': { bgcolor: 'primary.dark', color: 'common.white' },
              fontWeight: 'bold',
              boxShadow: 3,
            }}
          >
            Register
          </Button>
        </Stack>
      ) : (
        <Stack
          direction="row"
          spacing={2}
          sx={{ mb: 6, width: '100%', justifyContent: 'center' }}
          component={motion.div}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9, duration: 0.8 }}
        >
          <Button
            variant="contained"
            size="large"
            onClick={() => navigate('/summary')}
            sx={{
              flexGrow: 1,
              bgcolor: 'primary.main',
              ':hover': { bgcolor: 'primary.dark' },
              fontWeight: 'bold',
              boxShadow: 3,
            }}
          >
            See your profile
          </Button>
        </Stack>
      )}

      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={3}
        sx={{ width: '100%', justifyContent: 'center' }}
        component={motion.div}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.2, duration: 0.8 }}
      >
        {[
          { icon: <FaChartPie size={50} color="#517664" />, label: 'Financial Summaries' },
          { icon: <FaPiggyBank size={50} color="#517664" />, label: 'Savings Goals' },
          { icon: <FaExchangeAlt size={50} color="#517664" />, label: 'Currency Conversion' },
        ].map(({ icon, label }) => (
          <Paper
            key={label}
            elevation={4}
            sx={{
              flex: 1,
              p: 3,
              textAlign: 'center',
              borderRadius: 2,
              cursor: 'default',
              color: 'text.primary',
              fontWeight: 600,
              userSelect: 'none',
              ':hover': {
                boxShadow: 6,
                transform: 'scale(1.05)',
                transition: 'all 0.3s ease-in-out',
              },
              transition: 'all 0.3s ease-in-out',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 2,
              bgcolor: 'background.default', 
            }}
          >
            {icon}
            <Typography variant="subtitle1" sx={{ color: 'primary.main' }}>
              {label}
            </Typography>
          </Paper>
        ))}
      </Stack>

      <Typography
        variant="caption"
        sx={{ mt: 8, color: 'primary.dark', opacity: 0.7, userSelect: 'none', textAlign: 'center' }}
      >
        — Track your money, stress less.
      </Typography>
    </Container>
  );
};

export default Home;
