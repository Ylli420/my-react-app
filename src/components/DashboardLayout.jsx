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
import {
  Menu as MenuIcon,
  Logout as LogoutIcon,
  Dashboard as DashboardIcon,
  Savings as SavingsIcon,
  ListAlt as ListAltIcon,
  CurrencyExchange as CurrencyExchangeIcon,
  Category as CategoryIcon,
  AccountCircle as AccountCircleIcon,
  DarkMode as DarkModeIcon,
  LightMode as LightModeIcon,
  Notifications as NotificationsIcon,
} from '@mui/icons-material';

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
  { label: 'Notifications', path: '/notifications', icon: <NotificationsIcon /> },
];

const drawerWidth = 280;
const collapsedWidth = 70;

const DashboardLayout = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [mode, setMode] = useState(() => localStorage.getItem('mode') || 'light');

  const theme = useMemo(() => SetTheme(mode), [mode]);

  useEffect(() => {
    localStorage.setItem('mode', mode);
  }, [mode]);

  const toggleMode = () => setMode((prev) => (prev === 'light' ? 'dark' : 'light'));

  const muiTheme = useTheme();
  const isMobile = useMediaQuery(muiTheme.breakpoints.down('md'));

  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(true);

  const handleDrawerToggle = () => setMobileOpen(!mobileOpen);

  const drawer = (
    <Box
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        overflowX: 'hidden',
        transition: 'width 0.3s ease',
        width: collapsed && !isMobile ? collapsedWidth : drawerWidth,
        bgcolor: 'transparent',
      }}
    >
      {/* Navigation List */}
      <List sx={{ flexGrow: 1, mt: 10 }}>
        {sidebarItems.map(({ label, path, icon }) => {
          const selected = location.pathname === path;
          return (
            <Tooltip title={collapsed && !isMobile ? label : ''} placement="right" key={path}>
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
                  },
                }}
              >
                <ListItemIcon
                  sx={{
                    color: selected ? 'primary.main' : 'text.secondary',
                    minWidth: collapsed && !isMobile ? 'auto' : 40,
                    mr: collapsed && !isMobile ? 0 : 2,
                    justifyContent: 'center',
                  }}
                >
                  {icon}
                </ListItemIcon>
                <Fade in={!collapsed || isMobile} timeout={300}>
                  <ListItemText
                    primary={
                      <Typography
                        variant="body2"
                        fontWeight={600}
                        sx={{
                          opacity: collapsed && !isMobile ? 0 : 1,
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

      {/* Logout */}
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
            justifyContent: collapsed && !isMobile ? 'center' : 'flex-start',
          }}
        >
          <LogoutIcon sx={{ mr: collapsed && !isMobile ? 0 : 1 }} />
          <Fade in={!collapsed || isMobile} timeout={300}>
            <ListItemText primary="Logout" />
          </Fade>
        </ListItemButton>
      </Box>
    </Box>
  );

  return (
    <ThemeProvider theme={theme}>
      <Box sx={{ display: 'flex', height: '100vh', width: '100vw' }}>
        {/* AppBar */}
        <AppBar
          position="fixed"
          sx={{ zIndex: theme.zIndex.drawer + 1, bgcolor: 'primary.main' }}
        >
          <Toolbar>
            {isMobile && (
              <IconButton
                edge="start"
                onClick={handleDrawerToggle}
                sx={{ mr: 2, color: 'inherit' }}
              >
                <MenuIcon />
              </IconButton>
            )}
            <Typography variant="h6" sx={{ flexGrow: 1, fontWeight: 'bold', color: 'white' }}>
<a href="/" style={{ color: 'white', outline: 'none', textDecoration: 'none' }}>
  Finance Tracker
</a>            </Typography>
            <IconButton onClick={toggleMode} sx={{ color: 'inherit' }}>
              {mode === 'light' ? <DarkModeIcon /> : <LightModeIcon />}
            </IconButton>
          </Toolbar>
        </AppBar>

        {/* Sidebar */}
        <Box
          component="nav"
          onMouseEnter={() => !isMobile && setCollapsed(false)}
          onMouseLeave={() => !isMobile && setCollapsed(true)}
          sx={{ flexShrink: 0 }}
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
                backdropFilter: 'blur(12px)',
                backgroundColor:
                  mode === 'light'
                    ? 'rgba(255,255,255,0.85)'
                    : 'rgba(30,30,30,0.85)',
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
                transition: 'width 0.3s ease',
                overflowX: 'hidden',
                backdropFilter: 'blur(12px)',
                backgroundColor:
                  mode === 'light'
                    ? 'rgba(255,255,255,0.6)'
                    : 'rgba(30,30,30,0.6)',
                borderRight: `1px solid ${theme.palette.divider}`,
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
    pt: { xs: 0, md: 8 }, 
    px: { xs: 0, md: 4 },
    overflowX: 'hidden',
    overflowY: 'auto',
    minHeight: '100vh',  
    boxSizing: 'border-box',
    bgcolor: theme.palette.background.paper,
  }}
>
  {children}
</Box>
      </Box>
    </ThemeProvider>
  );
};

export default DashboardLayout;
