import { createTheme } from '@mui/material/styles';

const SetTheme  = (mode = 'light') => 
  createTheme({
    palette: {
      mode,
      ...(mode === 'light'
        ? {
            background: {
              default: '#CACFD6',
              paper: '#D6E5E3',
            },
            primary: {
              main: '#517664',    // green
              light: '#9FD8CB',
              dark: '#2D3319',
              contrastText: '#fff',
            },
            text: {
              primary: '#2D3319',
              secondary: '#517664',
            },
          }
        : {
            background: {
              default: '#121212',
              paper: '#1E1E1E',
            },
            primary: {
              main: '#35513A', 
              light: '#4C7156',
              dark: '#223322',
              contrastText: '#ddd',
            },
            text: {
              primary: '#ddd',  
              secondary: '#8AB4A8',
            },
          }),
    },
    typography: {
      fontFamily: 'Arial, sans-serif',
    },
  });

export default SetTheme;