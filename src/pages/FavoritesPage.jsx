import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link } from 'react-router-dom';
import { getWeatherData } from '../services/weatherApi';
import { removeFavorite } from '../store/weatherSlice';
import WeatherCard from '../components/WeatherCard';
import { toast } from 'react-hot-toast';
import './FavoritesPage.css';

const FavoritesPage = () => {
  const dispatch = useDispatch();
  const favorites = useSelector((state) => state.weather.favorites || []);
  const [favoriteCities, setFavoriteCities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadFavoritesWeather = async () => {
      if (favorites.length === 0) {
        setFavoriteCities([]);
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        const promises = favorites.map(city => getWeatherData(city));
        const results = await Promise.allSettled(promises);
        
        const successfulCities = results
          .filter(result => result.status === 'fulfilled')
          .map(result => result.value);
        
        setFavoriteCities(successfulCities);
      } catch (error) {
        console.error('Błąd ładowania ulubionych:', error);
        toast.error('Błąd ładowania ulubionych miast');
      } finally {
        setLoading(false);
      }
    };

    loadFavoritesWeather();
  }, [favorites]);

  const handleRemoveFavorite = (cityName) => {
    dispatch(removeFavorite(cityName));
    toast.success(`Usunięto ${cityName} z ulubionych`);
  };

  const handleRemoveAll = () => {
    if (favorites.length === 0) return;
    
    if (window.confirm('Czy na pewno chcesz usunąć wszystkie ulubione miasta?')) {
      favorites.forEach(city => {
        dispatch(removeFavorite(city));
      });
      toast.success('Wyczyszczono wszystkie ulubione miasta');
    }
  };

  if (loading) {
    return (
      <div className="favorites-page loading">
        <div className="container">
          <div className="spinner"></div>
          <p className="loading-text">Ładowanie ulubionych miast...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="favorites-page">
      <div className="container">
        {/* Header */}
        <header className="favorites-header">
          <div className="header-content">
            <h1 className="page-title">⭐ Ulubione miasta</h1>
            <p className="page-subtitle">
              Liczba ulubionych miast: <span className="favorites-count">{favorites.length}</span>
            </p>
          </div>
          
          <div className="header-actions">
            <Link to="/" className="back-link">
              ← Powrót do strony głównej
            </Link>
            
            {favorites.length > 0 && (
              <button onClick={handleRemoveAll} className="clear-all-btn">
                🗑️ Wyczyść wszystkie
              </button>
            )}
          </div>
        </header>

        {/* Empty State */}
        {favorites.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">⭐</div>
            <h2 className="empty-title">Brak ulubionych miast</h2>
            <p className="empty-description">
              Dodaj miasta do ulubionych, klikając gwiazdkę na karcie miasta
            </p>
            <Link to="/" className="empty-action">
              Przejdź do strony głównej
            </Link>
          </div>
        ) : (
          <>
            {/* Favorites Grid */}
            <div className="favorites-grid">
              {favoriteCities.map((city) => (
                <div key={city.name} className="favorite-item-wrapper">
                  <div className="favorite-item-header">
                    <h3 className="favorite-city-name">{city.name}</h3>
                    <button 
                      onClick={() => handleRemoveFavorite(city.name)}
                      className="remove-favorite-btn"
                      title="Usuń z ulubionych"
                    >
                      ✕
                    </button>
                  </div>
                  <WeatherCard 
                    city={city}
                    isFavorite={true}
                    onFavoriteToggle={() => handleRemoveFavorite(city.name)}
                  />
                </div>
              ))}
            </div>

            {/* Stats */}
            <div className="favorites-stats">
              <div className="stat-card">
                <div className="stat-value">{favorites.length}</div>
                <div className="stat-label">Liczba ulubionych miast</div>
              </div>
              <div className="stat-card">
                <div className="stat-value">
                  {favoriteCities.length > 0 
                    ? Math.round(favoriteCities.reduce((sum, city) => sum + city.temp, 0) / favoriteCities.length)
                    : 0
                  }°C
                </div>
                <div className="stat-label">Średnia temperatura</div>
              </div>
              <div className="stat-card">
                <div className="stat-value">
                  {new Date().toLocaleDateString('pl-PL')}
                </div>
                <div className="stat-label">Data aktualizacji</div>
              </div>
            </div>
          </>
        )}

        {/* Footer */}
        <footer className="favorites-footer">
          <p className="footer-text">
            Ulubione miasta są zapisywane w przeglądarce • 
            Ostatnia aktualizacja: {new Date().toLocaleTimeString('pl-PL')}
          </p>
        </footer>
      </div>
    </div>
  );
};

export default FavoritesPage;