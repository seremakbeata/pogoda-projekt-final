import { createSlice } from '@reduxjs/toolkit';

const getInitialFavorites = () => {
  try {
    const saved = localStorage.getItem('weatherFavorites');
    return saved ? JSON.parse(saved) : [];
  } catch (error) {
    console.error('Błąd ładowania ulubionych:', error);
    return [];
  }
};

const weatherSlice = createSlice({
  name: 'weather',
  initialState: {
    cities: {},
    loading: false,
    error: null,
    favorites: getInitialFavorites(),
  },
  reducers: {
    setWeatherData: (state, action) => {
      const { cityName, data } = action.payload;
      state.cities[cityName] = data;
    },
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    setError: (state, action) => {
      state.error = action.payload;
    },
    addFavorite: (state, action) => {
      const cityName = action.payload;
      if (!state.favorites.includes(cityName)) {
        state.favorites.push(cityName);
        localStorage.setItem('weatherFavorites', JSON.stringify(state.favorites));
      }
    },
    removeFavorite: (state, action) => {
      const cityName = action.payload;
      state.favorites = state.favorites.filter(fav => fav !== cityName);
      localStorage.setItem('weatherFavorites', JSON.stringify(state.favorites));
    },
    toggleFavorite: (state, action) => {
      const cityName = action.payload;
      const index = state.favorites.indexOf(cityName);
      if (index === -1) {
        state.favorites.push(cityName);
      } else {
        state.favorites.splice(index, 1);
      }
      localStorage.setItem('weatherFavorites', JSON.stringify(state.favorites));
    },
  },
});

export const { 
  setWeatherData, 
  setLoading, 
  setError, 
  addFavorite, 
  removeFavorite,
  toggleFavorite 
} = weatherSlice.actions;

export default weatherSlice.reducer;