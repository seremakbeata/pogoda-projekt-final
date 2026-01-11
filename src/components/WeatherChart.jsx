import React from 'react';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { useSelector } from 'react-redux';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const WeatherChart = ({ forecastData }) => {
  const { temperatureUnit } = useSelector((state) => state.settings);
  const { theme } = useSelector((state) => state.settings);

  if (!forecastData || forecastData.length === 0) {
    return (
      <div style={{ 
        height: '300px', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        color: theme === 'dark' ? '#cbd5e0' : '#718096'
      }}>
        Brak danych do wyświetlenia wykresu
      </div>
    );
  }

  const convertTemp = (temp) => {
    if (temperatureUnit === 'F') return (temp * 9/5) + 32;
    if (temperatureUnit === 'K') return temp + 273.15;
    return temp;
  };

  const labels = forecastData.map(day => day.day);
  const temperatures = forecastData.map(day => Math.round(convertTemp(day.temp)));
  const minTemps = forecastData.map(day => Math.round(convertTemp(day.temp_min || day.temp - 2)));
  const maxTemps = forecastData.map(day => Math.round(convertTemp(day.temp_max || day.temp + 2)));

  const isDark = theme === 'dark';
  const gridColor = isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)';
  const textColor = isDark ? '#cbd5e0' : '#718096';

  const data = {
    labels,
    datasets: [
      {
        label: 'Temperatura',
        data: temperatures,
        borderColor: '#4299e1',
        backgroundColor: 'rgba(66, 153, 225, 0.1)',
        tension: 0.4,
        fill: true,
        pointBackgroundColor: '#4299e1',
        pointBorderColor: '#fff',
        pointBorderWidth: 2,
        pointRadius: 6,
        pointHoverRadius: 8,
      },
      {
        label: 'Min',
        data: minTemps,
        borderColor: '#48bb78',
        borderWidth: 1,
        borderDash: [5, 5],
        pointRadius: 4,
        pointBackgroundColor: '#48bb78',
      },
      {
        label: 'Max',
        data: maxTemps,
        borderColor: '#f56565',
        borderWidth: 1,
        borderDash: [5, 5],
        pointRadius: 4,
        pointBackgroundColor: '#f56565',
      }
    ]
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: {
          color: textColor,
          font: {
            size: 12
          },
          padding: 20
        }
      },
      tooltip: {
        backgroundColor: isDark ? '#2d3748' : 'white',
        titleColor: isDark ? '#cbd5e0' : '#2d3748',
        bodyColor: isDark ? '#cbd5e0' : '#4a5568',
        borderColor: isDark ? '#4a5568' : '#e2e8f0',
        borderWidth: 1,
        padding: 12,
        boxPadding: 6,
        callbacks: {
          label: function(context) {
            return `${context.dataset.label}: ${context.parsed.y}°${temperatureUnit}`;
          }
        }
      }
    },
    scales: {
      x: {
        grid: {
          color: gridColor,
          drawBorder: false
        },
        ticks: {
          color: textColor,
          font: {
            size: 12
          }
        }
      },
      y: {
        grid: {
          color: gridColor,
          drawBorder: false
        },
        ticks: {
          color: textColor,
          font: {
            size: 12
          },
          callback: function(value) {
            return value + '°' + temperatureUnit;
          }
        },
        beginAtZero: false
      }
    },
    interaction: {
      intersect: false,
      mode: 'index'
    },
    animation: {
      duration: 1000
    }
  };

  return (
    <div style={{ height: '300px', width: '100%' }}>
      <Line data={data} options={options} />
    </div>
  );
};

export default WeatherChart;