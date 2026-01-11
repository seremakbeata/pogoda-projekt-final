import axios from 'axios';

const API_KEY = process.env.REACT_APP_WEATHER_API_KEY || 'demo_key';

const api = axios.create({
  baseURL: 'https://api.openweathermap.org/data/2.5',
  timeout: 10000,
});

const cache = {
  weather: {},
  forecast: {}
};

export const getWeatherData = async (city) => {
  const cacheKey = city.toLowerCase();
  const now = Date.now();
  const CACHE_TIME = 10 * 60 * 1000;

  if (cache.weather[cacheKey] && (now - cache.weather[cacheKey].timestamp < CACHE_TIME)) {
    return cache.weather[cacheKey].data;
  }

  if (!API_KEY || API_KEY === 'twój_klucz_api_tutaj') {
    return getMockWeatherData(city);
  }

  try {
    const response = await api.get('/weather', {
      params: {
        q: encodeURIComponent(city),
        appid: API_KEY,
        units: 'metric',
        lang: 'pl'
      }
    });

    const weatherData = {
      name: response.data.name,
      temp: Math.round(response.data.main.temp),
      feels_like: Math.round(response.data.main.feels_like),
      humidity: response.data.main.humidity,
      pressure: response.data.main.pressure,
      wind_speed: Math.round(response.data.wind.speed * 3.6),
      wind_deg: response.data.wind.deg,
      clouds: response.data.clouds?.all || 0,
      condition: response.data.weather[0].description,
      icon: response.data.weather[0].icon,
      visibility: response.data.visibility ? (response.data.visibility / 1000).toFixed(1) : 10,
      coord: response.data.coord,
      dt: response.data.dt,
      sunrise: response.data.sys?.sunrise,
      sunset: response.data.sys?.sunset,
      country: response.data.sys?.country,
    };

    cache.weather[cacheKey] = {
      data: weatherData,
      timestamp: now
    };

    return weatherData;

  } catch (error) {
    console.error('Błąd API:', error.response?.data || error.message);
    return getMockWeatherData(city);
  }
};

export const getForecastData = async (city) => {
  const cacheKey = city.toLowerCase();
  const now = Date.now();
  const CACHE_TIME = 30 * 60 * 1000;

  if (cache.forecast[cacheKey] && (now - cache.forecast[cacheKey].timestamp < CACHE_TIME)) {
    return cache.forecast[cacheKey].data;
  }

  if (!API_KEY || API_KEY === 'twój_klucz_api_tutaj') {
    return getMockForecastData(city);
  }

  try {
    const response = await api.get('/forecast', {
      params: {
        q: encodeURIComponent(city),
        appid: API_KEY,
        units: 'metric',
        lang: 'pl',
        cnt: 40
      }
    });

    const forecastsByDay = {};
    response.data.list.forEach(item => {
      const date = new Date(item.dt * 1000);
      const dayKey = date.toLocaleDateString('pl-PL');
      
      if (!forecastsByDay[dayKey] || Math.abs(date.getHours() - 12) < Math.abs(new Date(forecastsByDay[dayKey].dt * 1000).getHours() - 12)) {
        forecastsByDay[dayKey] = item;
      }
    });

    const forecastData = Object.values(forecastsByDay)
      .slice(0, 5)
      .map((item, index) => ({
        day: index === 0 ? 'Dziś' : index === 1 ? 'Jutro' : new Date(item.dt * 1000).toLocaleDateString('pl-PL', { weekday: 'short' }),
        temp: Math.round(item.main.temp),
        temp_min: Math.round(item.main.temp_min),
        temp_max: Math.round(item.main.temp_max),
        condition: item.weather[0].description,
        icon: item.weather[0].icon,
        precipitation: Math.round((item.pop || 0) * 100),
        humidity: item.main.humidity,
        wind_speed: Math.round(item.wind.speed * 3.6),
        dt: item.dt,
      }));

    cache.forecast[cacheKey] = {
      data: forecastData,
      timestamp: now
    };

    return forecastData;

  } catch (error) {
    console.error('Błąd prognozy:', error.response?.data || error.message);
    return getMockForecastData(city);
  }
};

export const getMultipleCitiesWeather = async (cities) => {
  const promises = cities.map(city => getWeatherData(city));
  const results = await Promise.allSettled(promises);
  return results.filter(r => r.status === 'fulfilled').map(r => r.value);
};

// Dane testowe
const getMockWeatherData = (city) => {
  const mockData = {
    'warszawa': { name: 'Warszawa', temp: 18, feels_like: 17, humidity: 65, pressure: 1013, wind_speed: 12, wind_deg: 45, clouds: 10, condition: 'Słonecznie', icon: '01d', visibility: 10, coord: { lat: 52.2297, lon: 21.0122 } },
    'kraków': { name: 'Kraków', temp: 20, feels_like: 19, humidity: 70, pressure: 1015, wind_speed: 8, wind_deg: 270, clouds: 40, condition: 'Częściowe zachmurzenie', icon: '02d', visibility: 8, coord: { lat: 50.0647, lon: 19.9450 } },
    'gdańsk': { name: 'Gdańsk', temp: 16, feels_like: 14, humidity: 85, pressure: 1005, wind_speed: 25, wind_deg: 0, clouds: 90, condition: 'Deszcz', icon: '10d', visibility: 4, coord: { lat: 54.3520, lon: 18.6466 } },
    'wrocław': { name: 'Wrocław', temp: 19, feels_like: 18, humidity: 68, pressure: 1012, wind_speed: 10, wind_deg: 135, clouds: 30, condition: 'Przejaśnienia', icon: '03d', visibility: 9, coord: { lat: 51.1079, lon: 17.0385 } },
    'poznań': { name: 'Poznań', temp: 17, feels_like: 16, humidity: 75, pressure: 1010, wind_speed: 15, wind_deg: 315, clouds: 70, condition: 'Zachmurzenie', icon: '04d', visibility: 6, coord: { lat: 52.4064, lon: 16.9252 } },
    'szczecin': { name: 'Szczecin', temp: 15, feels_like: 13, humidity: 80, pressure: 1008, wind_speed: 20, wind_deg: 180, clouds: 85, condition: 'Mgła', icon: '50d', visibility: 2, coord: { lat: 53.4285, lon: 14.5528 } },
    'łódź': { name: 'Łódź', temp: 18, feels_like: 17, humidity: 67, pressure: 1011, wind_speed: 9, wind_deg: 90, clouds: 25, condition: 'Słonecznie', icon: '01d', visibility: 11, coord: { lat: 51.7592, lon: 19.4550 } },
  };
  
  return mockData[city.toLowerCase()] || mockData['warszawa'];
};

const getMockForecastData = (city) => {
  const baseTemp = getMockWeatherData(city).temp;
  return [
    { day: 'Dziś', temp: baseTemp, condition: 'Słonecznie', precipitation: 10 },
    { day: 'Jutro', temp: baseTemp + 1, condition: 'Zachmurzenie', precipitation: 30 },
    { day: 'Poj.', temp: baseTemp - 2, condition: 'Deszcz', precipitation: 80 },
    { day: 'Śr.', temp: baseTemp + 2, condition: 'Słonecznie', precipitation: 5 },
    { day: 'Czw.', temp: baseTemp, condition: 'Przejaśnienia', precipitation: 25 },
  ];
};