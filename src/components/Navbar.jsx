import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { toggleTheme, setTemperatureUnit } from '../store/settingsSlice';
import './Navbar.css';

const Navbar = () => {
  const location = useLocation();
  const dispatch = useDispatch();
  const { theme, temperatureUnit } = useSelector((state) => state.settings);
  const favorites = useSelector((state) => state.weather.favorites);

  const handleThemeToggle = () => {
    dispatch(toggleTheme());
  };

  const handleUnitChange = (unit) => {
    dispatch(setTemperatureUnit(unit));
  };

  return (
    <nav className="navbar">
      <div className="navbar-container container">
        <div className="navbar-brand">
          <Link to="/" className="navbar-logo">
            🌤️ PogodaApp
          </Link>
        </div>

        <div className="navbar-menu">
          <Link 
            to="/" 
            className={`navbar-link ${location.pathname === '/' ? 'active' : ''}`}
          >
            🏠 Strona główna
          </Link>
          
          <Link 
            to="/favorites" 
            className={`navbar-link ${location.pathname === '/favorites' ? 'active' : ''}`}
          >
            ⭐ Ulubione ({favorites.length})
          </Link>
        </div>

        <div className="navbar-controls">
          <div className="temperature-units">
            <button
              className={`unit-btn ${temperatureUnit === 'C' ? 'active' : ''}`}
              onClick={() => handleUnitChange('C')}
            >
              °C
            </button>
            <button
              className={`unit-btn ${temperatureUnit === 'F' ? 'active' : ''}`}
              onClick={() => handleUnitChange('F')}
            >
              °F
            </button>
            <button
              className={`unit-btn ${temperatureUnit === 'K' ? 'active' : ''}`}
              onClick={() => handleUnitChange('K')}
            >
              K
            </button>
          </div>

          <button className="theme-toggle" onClick={handleThemeToggle}>
            {theme === 'light' ? '🌙' : '☀️'}
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;