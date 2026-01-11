import { configureStore } from '@reduxjs/toolkit';
import weatherReducer from './weatherSlice';
import settingsReducer from './settingsSlice';

export const store = configureStore({
  reducer: {
    weather: weatherReducer,
    settings: settingsReducer,
  },
});

export default store;