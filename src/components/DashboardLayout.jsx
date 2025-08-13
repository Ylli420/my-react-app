import React, { useState, useMemo, useEffect } from 'react';
import {
  Box,
  Drawer,
  List,
  ListItemButton,
  ListItemText,
  ListItemIcon,
  Typography,
  IconButton,
  AppBar,
  Toolbar,
  useMediaQuery,
  Tooltip,
  Fade,
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import LogoutIcon from '@mui/icons-material/Logout';
import DashboardIcon from '@mui/icons-material/Dashboard';
import SavingsIcon from '@mui/icons-material/Savings';
import ListAltIcon from '@mui/icons-material/ListAlt';
import CurrencyExchangeIcon from '@mui/icons-material/CurrencyExchange';
import CategoryIcon from '@mui/icons-material/Category';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import LightModeIcon from '@mui/icons-material/LightMode';
import NotificationsIcon from '@mui/icons-material/Notifications';

import { useTheme, ThemeProvider } from '@mui/material/styles';
import { useNavigate, useLocation } from 'react-router-dom';
import { removeToken } from '../auth';
import SetTheme from '../theme';

const sidebarItems = [
  { label: 'Dashboard', path: '/summary', icon: <DashboardIcon /> },
  { label: 'Savings Goals', path: '/savings-goals', icon: <SavingsIcon /> },
  { label: 'Transactions', path: '/transactions', icon: <ListAltIcon /> },
  { label: 'Currency Selector', path: '/exchange-rates', icon: <CurrencyExchangeIcon /> },
  { label: 'Categories', path: '/categories', icon: <CategoryIcon /> },
  { label: 'Profile', path: '/profilePage', icon: <AccountCircleIcon /> },
  { label: 'Notifications', path: '/notifications', icon: <NotificationsIcon /> }
];

const drawerWidth = 280;
const collapsedWidth = 70;

const DashboardLayout = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const [mode, setMode] = useState(() => {
    const savedMode = localStorage.getItem('mode');
    return savedMode === 'dark' ? 'dark' : 'light';
  });

  const theme = useMemo(() => SetTheme(mode), [mode]);

  useEffect(() => {
    localStorage.setItem('mode', mode);
  }, [mode]);

  const toggleMode = () => {
    setMode((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const muiTheme = useTheme();
  const isMobile = useMediaQuery(muiTheme.breakpoints.down('md'));
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(true);

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const drawer = (
    <Box
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        bgcolor: 'background.default',
        borderRight: `1px solid ${theme.palette.divider}`,
        boxShadow: '2px 0 8px rgba(0,0,0,0.1)',
        userSelect: 'none',
        fontFamily: "'Roboto', sans-serif",
        overflowX: 'hidden',
        transition: 'width 0.4s ease-in-out',
        width: collapsed ? collapsedWidth : drawerWidth,
      }}
    >
      {/* Navigation List */}
      <List sx={{ flexGrow: 1, mt: 10 }}>
        {sidebarItems.map(({ label, path, icon }, index) => {
          const selected = location.pathname === path;
          return (
            <Tooltip
              title={collapsed ? label : ''}
              placement="right"
              key={path}
            >
              <ListItemButton
                selected={selected}
                onClick={() => {
                  navigate(path);
                  if (isMobile) setMobileOpen(false);
                }}
                sx={{
                  mx: 1,
                  mb: 1,
                  borderRadius: 2,
                  fontWeight: selected ? 'bold' : 'normal',
                  color: selected ? 'primary.main' : 'text.primary',
                  bgcolor: selected
                    ? mode === 'light'
                      ? 'primary.lighter'
                      : theme.palette.primary.dark
                    : 'transparent',
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    bgcolor: 'primary.light',
                    color: 'primary.main',
                    boxShadow:
                      mode === 'light'
                        ? '0 4px 12px rgba(81,118,100,0.6)'
                        : '0 4px 12px rgba(53,81,58,0.9)',
                  },
                }}
              >
                <ListItemIcon
                  sx={{
                    color: selected ? 'primary.main' : 'text.secondary',
                    minWidth: collapsed ? 'auto' : 40,
                    mr: collapsed ? 0 : 2,
                    justifyContent: 'center',
                  }}
                >
                  {icon}
                </ListItemIcon>
                <Fade in={!collapsed} timeout={collapsed ? 100 : 400}>
                 <ListItemText
  primary={
    <Typography
      variant="body2"
      fontWeight={600}
      sx={{
        opacity: collapsed ? 0 : 1,
        transition: 'opacity 0.3s ease-in-out',
        whiteSpace: 'nowrap',
      }}
    >
      {label}
    </Typography>
  }
/>
                </Fade>
              </ListItemButton>
            </Tooltip>
          );
        })}
      </List>

      {/* Logout Button */}
      <Box sx={{ p: 3, borderTop: `1px solid ${theme.palette.divider}` }}>
        <ListItemButton
          onClick={() => {
            removeToken();
            navigate('/');
          }}
          sx={{
            borderRadius: 2,
            px: 3,
            py: 1.5,
            color: 'error.main',
            fontWeight: 'bold',
            '&:hover': {
              bgcolor: 'error.light',
              color: 'error.dark',
            },
            justifyContent: collapsed ? 'center' : 'flex-start',
          }}
        >
          <LogoutIcon sx={{ mr: collapsed ? 0 : 1 }} />
          <Fade in={!collapsed} timeout={300}>
            <ListItemText primary="Logout" />
          </Fade>
        </ListItemButton>
      </Box>
    </Box>
  );

  return (
    <ThemeProvider theme={theme}>
      <Box sx={{ display: 'flex', height: '100vh', bgcolor: 'primary.light' }}>
        {/* Mobile AppBar */}
        {isMobile && (
          <AppBar
            position="fixed"
            sx={{ bgcolor: 'primary.main', zIndex: theme.zIndex.drawer + 1 }}
            elevation={4}
          >
            <Toolbar>
              <IconButton
                edge="start"
                onClick={handleDrawerToggle}
                aria-label="open drawer"
                sx={{ color: theme.palette.primary.contrastText, mr: 2 }}
              >
                <MenuIcon />
              </IconButton>

              <Typography
                variant="h6"
                noWrap
                sx={{ fontWeight: 'bold', flexGrow: 1, color: theme.palette.primary.contrastText }}
              >
                Finance Tracker
              </Typography>

              <IconButton
                onClick={toggleMode}
                aria-label="toggle dark mode"
                sx={{
                  color:
                    mode === 'light'
                      ? theme.palette.primary.contrastText
                      : theme.palette.text.primary,
                }}
              >
                {mode === 'light' ? <DarkModeIcon /> : <LightModeIcon />}
              </IconButton>
            </Toolbar>
          </AppBar>
        )}

        {/* Desktop AppBar */}
        {!isMobile && (
          <AppBar
            position="fixed"
            sx={{ bgcolor: 'primary.main', zIndex: theme.zIndex.drawer + 1 }}
            elevation={4}
          >
            <Toolbar>
              <Typography
                variant="h6"
                noWrap
                sx={{ fontWeight: 'bold', flexGrow: 1, color: 'white' }}
              >
                <a href='/' style={{ color: 'inherit', textDecoration: 'none' }}>Finance Tracker</a>
              </Typography>
              <IconButton
                onClick={toggleMode}
                aria-label="toggle dark mode"
                sx={{
                  color:
                    mode === 'light'
                      ? theme.palette.primary.contrastText
                      : theme.palette.text.primary,
                }}
              >
                {mode === 'light' ? <DarkModeIcon /> : <LightModeIcon />}
              </IconButton>
            </Toolbar>
          </AppBar>
        )}

        {/* Sidebar */}
        <Box
          component="nav"
          sx={{
            width: { md: collapsed ? collapsedWidth : drawerWidth },
            flexShrink: { md: 0 },
          }}
          onMouseEnter={() => setCollapsed(false)}
          onMouseLeave={() => setCollapsed(true)}
        >
          {/* Mobile Drawer */}
          <Drawer
            variant="temporary"
            open={mobileOpen}
            onClose={handleDrawerToggle}
            ModalProps={{ keepMounted: true }}
            sx={{
              display: { xs: 'block', md: 'none' },
              '& .MuiDrawer-paper': {
                width: drawerWidth,
                boxSizing: 'border-box',
              },
            }}
          >
            {drawer}
          </Drawer>

          {/* Desktop Drawer */}
          <Drawer
            variant="permanent"
            sx={{
              display: { xs: 'none', md: 'block' },
              '& .MuiDrawer-paper': {
                width: collapsed ? collapsedWidth : drawerWidth,
                transition: 'width 0.4s ease-in-out',
                overflowX: 'hidden',
                boxSizing: 'border-box',
              },
            }}
            open
          >
            {drawer}
          </Drawer>
        </Box>

        {/* Main Content */}
        <Box
          component="main"
          sx={{
            flexGrow: 1,
            p: { xs: 2, md: 4 },
            width: {
              md: `calc(100% - ${collapsed ? collapsedWidth : drawerWidth}px)`,
            },
            mt: { xs: 7, md: 0 },
            transition: 'width 0.4s ease-in-out',
            overflowY: 'auto',
          }}
        >
          {children}
        </Box>
      </Box>
    </ThemeProvider>
  );
};

export default DashboardLayout;
