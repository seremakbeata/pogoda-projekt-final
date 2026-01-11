import React from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import './WeatherCard.css';

const WeatherCard = ({ city, isFavorite, onFavoriteToggle }) => {
  const { temperatureUnit } = useSelector((state) => state.settings);

  if (!city) return null;

  const convertTemp = (temp) => {
    if (temperatureUnit === 'F') return (temp * 9/5) + 32;
    if (temperatureUnit === 'K') return temp + 273.15;
    return temp;
  };

  const getWeatherIcon = (iconCode) => {
    return `https://openweathermap.org/img/wn/${iconCode}@2x.png`;
  };

  const getTemperatureColor = (temp) => {
    const tempValue = convertTemp(temp);
    if (tempValue >= 30) return '#ff4757';
    if (tempValue >= 25) return '#ffa502';
    if (tempValue >= 20) return '#ffd700';
    if (tempValue >= 10) return '#2ed573';
    if (tempValue >= 0) return '#1e90ff';
    return '#3742fa';
  };

  const formatWindDirection = (degrees) => {
    const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    const index = Math.round(degrees / 45) % 8;
    return directions[index];
  };

  const formatTime = (timestamp) => {
    if (!timestamp) return '';
    return new Date(timestamp * 1000).toLocaleTimeString('pl-PL', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  return (
    <div className="weather-card">
      <div className="card-header">
        <div className="city-info">
          <h3>{city.name}</h3>
          {city.country && <span className="country-badge">{city.country}</span>}
          {city.coord && (
            <div className="coordinates">
              {city.coord.lat?.toFixed(2)}°N, {city.coord.lon?.toFixed(2)}°E
            </div>
          )}
        </div>
        
        <button 
          className={`favorite-btn ${isFavorite ? 'active' : ''}`}
          onClick={onFavoriteToggle}
          aria-label={isFavorite ? 'Usuń z ulubionych' : 'Dodaj do ulubionych'}
        >
          {isFavorite ? '★' : '☆'}
        </button>
      </div>

      <div className="card-main">
        <div className="temperature-section">
          <div 
            className="current-temp"
            style={{ color: getTemperatureColor(city.temp) }}
          >
            {Math.round(convertTemp(city.temp))}°{temperatureUnit}
          </div>
          <div className="feels-like">
            Odczuwalna: {Math.round(convertTemp(city.feels_like))}°{temperatureUnit}
          </div>
        </div>
        
        <div className="weather-icon-section">
          <img 
            src={getWeatherIcon(city.icon)} 
            alt={city.condition}
            className="weather-icon"
            onError={(e) => {
              e.target.style.display = 'none';
            }}
          />
          <div className="weather-condition">{city.condition}</div>
        </div>
      </div>

      <div className="weather-details">
        <div className="detail-row">
          <div className="detail-item">
            <span className="detail-label">💧 Wilgotność</span>
            <span className="detail-value">{city.humidity}%</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">💨 Wiatr</span>
            <span className="detail-value">
              {city.wind_speed} km/h {formatWindDirection(city.wind_deg)}
            </span>
          </div>
        </div>
        
        <div className="detail-row">
          <div className="detail-item">
            <span className="detail-label">📊 Ciśnienie</span>
            <span className="detail-value">{city.pressure} hPa</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">☁️ Zachmurzenie</span>
            <span className="detail-value">{city.clouds}%</span>
          </div>
        </div>
        
        <div className="detail-row">
          <div className="detail-item">
            <span className="detail-label">👁️ Widoczność</span>
            <span className="detail-value">{city.visibility} km</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">🌅 Wschód</span>
            <span className="detail-value">{formatTime(city.sunrise)}</span>
          </div>
        </div>
        
        <div className="detail-row">
          <div className="detail-item">
            <span className="detail-label">🌇 Zachód</span>
            <span className="detail-value">{formatTime(city.sunset)}</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">🕒 Aktualizacja</span>
            <span className="detail-value">{formatTime(city.dt)}</span>
          </div>
        </div>
      </div>

      <div className="card-footer">
        <Link to={`/city/${encodeURIComponent(city.name)}`} className="details-link">
          📊 Zobacz szczegóły i prognozę →
        </Link>
      </div>
    </div>
  );
};

export default WeatherCard;