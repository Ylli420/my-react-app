import React, { useState, useEffect } from 'react';
import { Container, Box, TextField, Typography, Button, Stack } from '@mui/material';
import { motion } from 'framer-motion';
import axios from '../axios';
import { saveToken, getToken } from '../auth';
import { useNavigate } from 'react-router-dom';

const fadeInUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.8 } },
};

const Register = () => {
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    password_confirmation: '',
  });
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    if (getToken()) {
      navigate('/summary');
    }
  }, [navigate]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const res = await axios.post('/register', form);
      saveToken(res.data.token);
      navigate('/summary');
    } catch (err) {
      if (err.response?.status === 422) {
        const data = err.response?.data;
        if (data && typeof data === 'object') {
          const firstFieldErrors = Object.values(data)[0];
          if (Array.isArray(firstFieldErrors)) {
            setError(firstFieldErrors[0]);
            return;
          }
        }
        setError(err.response?.data?.message || 'Validation error occurred.');
      } else {
        setError(err.response?.data?.message || 'Registration failed');
      }
    }
  };

  const inputSx = {
    '& .MuiOutlinedInput-root': {
      backgroundColor: '#D6E5E3',
      '& fieldset': { borderColor: '#9FD8CB !important' },
      '&:hover fieldset': { borderColor: '#517664 !important' },
      '&.Mui-focused fieldset': { borderColor: '#517664 !important' },
    },
    '& label': { color: '#517664' },
    '& input': { color: '#2D3319' },
  };

  return (
    <Container
      maxWidth="sm"
      component={motion.div}
      initial="hidden"
      animate="visible"
      variants={fadeInUp}
      sx={{
  mt: { xs: 4, sm: 8 },
  p: { xs: 2, sm: 4 },
  bgcolor: '#CACFD6',
  borderRadius: 3,
  boxShadow: 3,
  fontFamily: 'Arial, sans-serif',
  color: '#2D3319',
}}
    >
      <Stack spacing={2} mb={3}>
        <Button
          variant="outlined"
          onClick={() => navigate('/')}
          sx={{
            color: '#517664',
            borderColor: '#517664',
            fontWeight: 'bold',
            '&:hover': {
              bgcolor: '#517664',
              color: '#CACFD6',
              borderColor: '#517664',
            },
            textTransform: 'none',
          }}
        >
          Go Home
        </Button>
     <Typography
  variant="h4"
  component={motion.h1}
  sx={{
    color: '#517664',
    fontWeight: 'bold',
    textAlign: 'center',
    fontSize: { xs: '1.8rem', sm: '2.125rem' },
  }}
>
  Register
</Typography>
      </Stack>

      <Box component="form" onSubmit={handleSubmit} noValidate>
        <TextField
          label="Name"
          name="name"
          value={form.name}
          onChange={handleChange}
          fullWidth
          margin="normal"
          required
          sx={inputSx}
        />

        <TextField
          label="Email"
          name="email"
          value={form.email}
          onChange={handleChange}
          fullWidth
          margin="normal"
          type="email"
          required
          sx={inputSx}
        />

        <TextField
          label="Password"
          name="password"
          value={form.password}
          onChange={handleChange}
          fullWidth
          margin="normal"
          type="password"
          required
          sx={inputSx}
        />

        <TextField
          label="Confirm Password"
          name="password_confirmation"
          value={form.password_confirmation}
          onChange={handleChange}
          fullWidth
          margin="normal"
          type="password"
          required
          sx={inputSx}
        />

        {error && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ marginTop: '10px' }}>
            <Typography variant="body2" sx={{ color: 'red', fontWeight: 'bold', textAlign: 'center' }}>
              {error}
            </Typography>
          </motion.div>
        )}

        <Button
          type="submit"
          variant="contained"
          fullWidth
          sx={{
            mt: 3,
            bgcolor: '#517664',
            color: 'white',
            fontWeight: 'bold',
            '&:hover': { bgcolor: '#2D3319' },
            boxShadow: 3,
            py: { xs: 2, sm: 1.5 },
          }}
        >
          Register
        </Button>
      </Box>
    </Container>
  );
};

export default Register;
