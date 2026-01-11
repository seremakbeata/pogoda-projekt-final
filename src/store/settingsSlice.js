import { createSlice } from '@reduxjs/toolkit';

const getInitialTheme = () => {
  const savedTheme = localStorage.getItem('theme');
  if (savedTheme) return savedTheme;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
};

const getInitialUnit = () => {
  return localStorage.getItem('temperatureUnit') || 'C';
};

const settingsSlice = createSlice({
  name: 'settings',
  initialState: {
    theme: getInitialTheme(),
    temperatureUnit: getInitialUnit(),
  },
  reducers: {
    toggleTheme: (state) => {
      state.theme = state.theme === 'light' ? 'dark' : 'light';
      localStorage.setItem('theme', state.theme);
      document.documentElement.setAttribute('data-theme', state.theme);
    },
    setTemperatureUnit: (state, action) => {
      state.temperatureUnit = action.payload;
      localStorage.setItem('temperatureUnit', action.payload);
    },
  },
});

export const { toggleTheme, setTemperatureUnit } = settingsSlice.actions;
export default settingsSlice.reducer;