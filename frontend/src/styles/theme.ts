import { createTheme } from '@mui/material/styles';

export const theme = createTheme({
  palette: {
    primary: {
      main: 'rgb(45, 51, 107)', // En koyu mavi
      light: 'rgb(120, 134, 199)', // Orta mavi
      dark: 'rgb(45, 51, 107)', // En koyu mavi
    },
    secondary: {
      main: 'rgb(169, 181, 223)', // Açık mavi
      light: 'rgb(255, 242, 242)', // En açık mavi
      dark: 'rgb(120, 134, 199)', // Orta mavi
    },
    background: {
      default: 'rgb(255, 242, 242)', // En açık mavi
      paper: '#ffffff',
    },
    text: {
      primary: 'rgb(45, 51, 107)', // En koyu mavi
      secondary: 'rgb(120, 134, 199)', // Orta mavi
    }
  },
  typography: {
    fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
    h1: {
      fontWeight: 700,
      color: 'rgb(45, 51, 107)',
    },
    h2: {
      fontWeight: 600,
      color: 'rgb(45, 51, 107)',
    },
    h3: {
      fontWeight: 600,
      color: 'rgb(45, 51, 107)',
    },
    h4: {
      fontWeight: 500,
      color: 'rgb(45, 51, 107)',
    }
  }
});
