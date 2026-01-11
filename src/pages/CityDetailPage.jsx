import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { getWeatherData, getForecastData } from '../services/weatherApi';
import MapView from '../components/MapView';
import WeatherChart from '../components/WeatherChart';
import { toast } from 'react-hot-toast';
import './CityDetailPage.css';

const CityDetailPage = () => {
  const { cityName } = useParams();
  const navigate = useNavigate();
  const { theme, temperatureUnit } = useSelector((state) => state.settings);
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadCityData = useCallback(async () => {
    if (!cityName) {
      navigate('/');
      return;
    }

    setLoading(true);
    try {
      const [weatherData, forecastData] = await Promise.all([
        getWeatherData(cityName),
        getForecastData(cityName)
      ]);
      
      setWeather(weatherData);
      setForecast(forecastData);
      toast.success(`Dane załadowane dla ${weatherData.name}`);
    } catch (error) {
      console.error('Błąd ładowania danych:', error);
      toast.error('Błąd ładowania danych miasta');
      navigate('/');
    } finally {
      setLoading(false);
    }
  }, [cityName, navigate]);

  useEffect(() => {
    loadCityData();
  }, [loadCityData]);

  const convertTemp = (temp) => {
    if (temperatureUnit === 'F') return (temp * 9/5) + 32;
    if (temperatureUnit === 'K') return temp + 273.15;
    return temp;
  };

  const formatTime = (timestamp) => {
    if (!timestamp) return '--:--';
    return new Date(timestamp * 1000).toLocaleTimeString('pl-PL', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatDate = (timestamp) => {
    if (!timestamp) return '';
    return new Date(timestamp * 1000).toLocaleDateString('pl-PL', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getWindDirection = (degrees) => {
    if (degrees === undefined) return '';
    const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    const index = Math.round((degrees % 360) / 45);
    return directions[index % 8];
  };

  if (loading) {
    return (
      <div className="city-detail-page loading">
        <div className="container">
          <div className="spinner"></div>
          <p className="loading-text">Ładowanie danych miasta...</p>
        </div>
      </div>
    );
  }

  if (!weather) {
    return (
      <div className="city-detail-page">
        <div className="container">
          <div className="error-message">
            <h2>Nie znaleziono danych dla tego miasta</h2>
            <button onClick={() => navigate('/')} className="back-button">
              ← Powrót do strony głównej
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="city-detail-page">
      <div className="container">
        {/* Header */}
        <header className="city-header">
          <button onClick={() => navigate('/')} className="back-button">
            ← Powrót do strony głównej
          </button>
          
          <div className="city-title-section">
            <h1 className="city-title">
              {weather.name}, {weather.country || 'Polska'}
            </h1>
            <p className="city-subtitle">
              {formatDate(weather.dt)} • Aktualna pogoda i 5-dniowa prognoza
            </p>
          </div>

          <div className="current-weather-header">
            <div className="weather-icon-large">
              <img 
                src={`https://openweathermap.org/img/wn/${weather.icon}@4x.png`}
                alt={weather.condition}
                className="weather-img"
              />
            </div>
            <div className="current-temp-large">
              <div className="temp-value">
                {Math.round(convertTemp(weather.temp))}°{temperatureUnit}
              </div>
              <div className="weather-condition-large">
                {weather.condition}
              </div>
            </div>
          </div>
        </header>

        {/* Current Weather Details */}
        <section className="current-weather-section">
          <h2 className="section-title">
            <span className="section-icon">📊</span>
            Aktualne warunki pogodowe
          </h2>
          
          <div className="weather-details-grid">
            <div className="weather-detail-card">
              <div className="detail-label">Temperatura odczuwalna</div>
              <div className="detail-value highlight">
                {Math.round(convertTemp(weather.feels_like))}°{temperatureUnit}
              </div>
            </div>
            
            <div className="weather-detail-card">
              <div className="detail-label">Wilgotność</div>
              <div className="detail-value">{weather.humidity}%</div>
            </div>
            
            <div className="weather-detail-card">
              <div className="detail-label">Wiatr</div>
              <div className="detail-value">
                {weather.wind_speed} km/h {getWindDirection(weather.wind_deg)}
              </div>
            </div>
            
            <div className="weather-detail-card">
              <div className="detail-label">Ciśnienie</div>
              <div className="detail-value">{weather.pressure} hPa</div>
            </div>
            
            <div className="weather-detail-card">
              <div className="detail-label">Zachmurzenie</div>
              <div className="detail-value">{weather.clouds}%</div>
            </div>
            
            <div className="weather-detail-card">
              <div className="detail-label">Widoczność</div>
              <div className="detail-value">{weather.visibility} km</div>
            </div>
            
            <div className="weather-detail-card">
              <div className="detail-label">Wschód słońca</div>
              <div className="detail-value">{formatTime(weather.sunrise)}</div>
            </div>
            
            <div className="weather-detail-card">
              <div className="detail-label">Zachód słońca</div>
              <div className="detail-value">{formatTime(weather.sunset)}</div>
            </div>
          </div>
        </section>

        {/* Chart and Map Section */}
        <section className="chart-map-section">
          <div className="chart-container">
            <div className="section-header">
              <h3 className="section-title">
                <span className="section-icon">📈</span>
                Prognoza temperatury
              </h3>
            </div>
            <div className="chart-wrapper">
              <WeatherChart forecastData={forecast} />
            </div>
          </div>
          
          <div className="map-container">
            <div className="section-header">
              <h3 className="section-title">
                <span className="section-icon">🗺️</span>
                Lokalizacja na mapie
              </h3>
            </div>
            <div className="map-wrapper">
              <MapView 
                lat={weather.coord?.lat}
                lng={weather.coord?.lon}
                cityName={weather.name}
              />
            </div>
          </div>
        </section>

        {/* 5-Day Forecast */}
        <section className="forecast-section">
          <h2 className="section-title">
            <span className="section-icon">📅</span>
            5-dniowa prognoza pogody
          </h2>
          
          <div className="forecast-grid">
            {forecast.map((day, index) => (
              <div key={index} className="forecast-card">
                <div className="forecast-day">{day.day}</div>
                
                <div className="forecast-weather">
                  {day.icon ? (
                    <img 
                      src={`https://openweathermap.org/img/wn/${day.icon}@2x.png`}
                      alt={day.condition}
                      className="forecast-icon"
                    />
                  ) : (
                    <div className="forecast-emoji">🌤️</div>
                  )}
                  <div className="forecast-condition">{day.condition}</div>
                </div>
                
                <div className="forecast-temp">
                  <div className="temp-main">
                    {Math.round(convertTemp(day.temp))}°{temperatureUnit}
                  </div>
                  {day.temp_min !== undefined && day.temp_max !== undefined && (
                    <div className="temp-range">
                      {Math.round(convertTemp(day.temp_min))}° / {Math.round(convertTemp(day.temp_max))}°
                    </div>
                  )}
                </div>
                
                <div className="forecast-details">
                  <div className="forecast-detail">
                    <span className="detail-icon">💧</span>
                    <span>{day.humidity || '--'}%</span>
                  </div>
                  <div className="forecast-detail">
                    <span className="detail-icon">🌧️</span>
                    <span>{day.precipitation || '--'}%</span>
                  </div>
                  <div className="forecast-detail">
                    <span className="detail-icon">💨</span>
                    <span>{day.wind_speed || '--'} km/h</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Footer */}
        <footer className="city-footer">
          <p className="footer-info">
            Dane pogodowe: OpenWeatherMap API • 
            Ostatnia aktualizacja: {formatTime(weather.dt)} • 
            Lokalizacja: {weather.coord?.lat?.toFixed(4)}°N, {weather.coord?.lon?.toFixed(4)}°E
          </p>
        </footer>
      </div>
    </div>
  );
};

export default CityDetailPage;