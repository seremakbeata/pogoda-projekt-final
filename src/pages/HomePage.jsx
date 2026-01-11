import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link } from 'react-router-dom';
import WeatherCard from '../components/WeatherCard';
import { getMultipleCitiesWeather } from '../services/weatherApi';
import { toggleFavorite } from '../store/weatherSlice';
import { toast } from 'react-hot-toast';
import './HomePage.css';

const HomePage = () => {
  const dispatch = useDispatch();
  const favorites = useSelector((state) => state.weather.favorites || []);
  const [cities, setCities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [apiStatus, setApiStatus] = useState('checking');

  const initialCities = useMemo(() => [
    'Warszawa', 'Kraków', 'Gdańsk', 'Wrocław', 'Poznań', 'Szczecin', 'Łódź'
  ], []);

  const loadWeatherData = useCallback(async () => {
    setLoading(true);
    try {
      const weatherData = await getMultipleCitiesWeather(initialCities);
      setCities(weatherData);
      setApiStatus('working');
    } catch (error) {
      console.error('Błąd ładowania pogody:', error);
      setApiStatus('error');
      toast.error('Błąd ładowania danych pogodowych');
    } finally {
      setLoading(false);
    }
  }, [initialCities]);

  useEffect(() => {
    loadWeatherData();
  }, [loadWeatherData]);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    try {
      const cityData = await getMultipleCitiesWeather([searchQuery]);
      if (cityData && cityData[0]) {
        setCities(prev => {
          const filtered = prev.filter(c => c.name.toLowerCase() !== cityData[0].name.toLowerCase());
          return [cityData[0], ...filtered];
        });
        setSearchQuery('');
        toast.success(`Dodano ${cityData[0].name}`);
      } else {
        toast.error(`Nie znaleziono miasta: ${searchQuery}`);
      }
    } catch (error) {
      toast.error('Wystąpił błąd podczas wyszukiwania');
    }
  };

  const handleFavoriteToggle = (city) => {
    dispatch(toggleFavorite(city.name));
    const isNowFavorite = !favorites.includes(city.name);
    toast.success(isNowFavorite ? 
      `Dodano ${city.name} do ulubionych` : 
      `Usunięto ${city.name} z ulubionych`
    );
  };

  if (loading) {
    return (
      <div className="home-page loading">
        <div className="container">
          <div className="spinner"></div>
          <p className="loading-text">Ładowanie danych pogodowych...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="home-page">
      <div className="container">
        {/* Header */}
        <header className="home-header">
          <h1 className="home-title">🌤️ Aktualna Pogoda w Polsce</h1>
          
          <div className="api-status-badge">
            {apiStatus === 'working' ? (
              <span className="status-success">✅ API działa poprawnie</span>
            ) : (
              <span className="status-warning">⚠️ Używane dane testowe</span>
            )}
          </div>

          {/* Search Form */}
          <form onSubmit={handleSearch} className="search-form">
            <div className="search-input-group">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Wpisz nazwę miasta (np. Warszawa)..."
                className="search-input"
              />
              <button type="submit" className="search-button">
                <span className="search-icon">🔍</span>
                Szukaj
              </button>
              <button 
                type="button" 
                onClick={loadWeatherData}
                className="refresh-button"
              >
                <span className="refresh-icon">🔄</span>
                Odśwież
              </button>
            </div>
          </form>

          {/* Instructions */}
          <div className="instructions">
            <div className="instruction-item">
              <span className="instruction-icon">💡</span>
              <span className="instruction-text">
                <strong>Wskazówka:</strong> Kliknij na karcie miasta, aby zobaczyć szczegóły
              </span>
            </div>
            <div className="instruction-item">
              <span className="instruction-icon">⭐</span>
              <span className="instruction-text">
                Kliknij gwiazdkę, aby dodać/usuń z ulubionych
              </span>
            </div>
          </div>
        </header>

        {/* API Warning */}
        {apiStatus === 'error' && (
          <div className="api-warning">
            <h3>⚠️ Uwaga: Używane dane testowe</h3>
            <p>
              Aby korzystać z rzeczywistych danych pogodowych:
            </p>
            <ol className="api-steps">
              <li>Zarejestruj się na <a href="https://openweathermap.org/api" target="_blank" rel="noreferrer">openweathermap.org</a></li>
              <li>Uzyskaj darmowy klucz API</li>
              <li>Dodaj go do pliku <code>.env.local</code> jako <code>REACT_APP_WEATHER_API_KEY</code></li>
              <li>Zrestartuj aplikację</li>
            </ol>
          </div>
        )}

        {/* Weather Grid */}
        <div className="weather-grid">
          {cities.map((city) => (
            <WeatherCard
              key={`${city.name}-${city.dt}`}
              city={city}
              isFavorite={favorites.includes(city.name)}
              onFavoriteToggle={() => handleFavoriteToggle(city)}
            />
          ))}
        </div>

        {/* Favorites Link */}
        <div className="favorites-section">
          <Link to="/favorites" className="favorites-link">
            <span className="favorites-icon">⭐</span>
            Przejdź do ulubionych miast ({favorites.length})
          </Link>
        </div>

        {/* Footer */}
        <footer className="home-footer">
          <p className="footer-text">
            Dane pogodowe: {apiStatus === 'working' ? 'OpenWeatherMap API' : 'Dane testowe'} • 
            Ostatnia aktualizacja: {new Date().toLocaleTimeString('pl-PL')}
          </p>
        </footer>
      </div>
    </div>
  );
};

export default HomePage;