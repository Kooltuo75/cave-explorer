import { useState, useEffect } from 'react';
import { Cave } from '../types/cave';
import './CaveWeather.css';

interface CaveWeatherProps {
  cave: Cave;
}

interface WeatherData {
  temp: number;
  feels_like: number;
  temp_min: number;
  temp_max: number;
  humidity: number;
  description: string;
  icon: string;
  wind_speed: number;
  precipitation?: number;
  alerts?: WeatherAlert[];
}

interface WeatherAlert {
  event: string;
  description: string;
  severity: 'extreme' | 'severe' | 'moderate' | 'minor';
}

interface ForecastDay {
  date: string;
  temp_max: number;
  temp_min: number;
  description: string;
  icon: string;
  precipitation: number;
}

const CaveWeather = ({ cave }: CaveWeatherProps) => {
  const [currentWeather, setCurrentWeather] = useState<WeatherData | null>(null);
  const [forecast, setForecast] = useState<ForecastDay[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchWeather();
  }, [cave.latitude, cave.longitude]);

  const fetchWeather = async () => {
    try {
      setLoading(true);
      setError(null);

      const apiKey = import.meta.env.VITE_OPENWEATHER_API_KEY;

      if (!apiKey) {
        throw new Error('API key not configured');
      }

      // Fetch current weather
      const currentResponse = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?lat=${cave.latitude}&lon=${cave.longitude}&appid=${apiKey}&units=imperial`
      );

      if (!currentResponse.ok) {
        throw new Error('Failed to fetch current weather');
      }

      const currentData = await currentResponse.json();

      // Fetch 5-day forecast
      const forecastResponse = await fetch(
        `https://api.openweathermap.org/data/2.5/forecast?lat=${cave.latitude}&lon=${cave.longitude}&appid=${apiKey}&units=imperial`
      );

      if (!forecastResponse.ok) {
        throw new Error('Failed to fetch forecast');
      }

      const forecastData = await forecastResponse.json();

      // Process current weather
      const weather: WeatherData = {
        temp: Math.round(currentData.main.temp),
        feels_like: Math.round(currentData.main.feels_like),
        temp_min: Math.round(currentData.main.temp_min),
        temp_max: Math.round(currentData.main.temp_max),
        humidity: currentData.main.humidity,
        description: currentData.weather[0].description,
        icon: currentData.weather[0].icon,
        wind_speed: Math.round(currentData.wind.speed),
        precipitation: currentData.rain ? Math.round((currentData.rain['1h'] || 0) * 10) : 0
      };

      // Check for weather alerts based on conditions
      const alerts: WeatherAlert[] = [];

      if (weather.precipitation && weather.precipitation > 50) {
        alerts.push({
          event: 'Heavy Rain Warning',
          description: 'Heavy rainfall may cause flooding in cave systems. Exercise extreme caution.',
          severity: 'severe'
        });
      } else if (weather.precipitation && weather.precipitation > 30) {
        alerts.push({
          event: 'Rain Advisory',
          description: 'Moderate rainfall. Check cave conditions before entering.',
          severity: 'moderate'
        });
      }

      if (weather.temp < 32) {
        alerts.push({
          event: 'Freezing Conditions',
          description: 'Freezing temperatures may create hazardous ice formations near cave entrances.',
          severity: 'severe'
        });
      } else if (weather.temp < 40) {
        alerts.push({
          event: 'Cold Weather Advisory',
          description: 'Cold temperatures. Dress appropriately and be aware of potential ice.',
          severity: 'moderate'
        });
      }

      if (weather.wind_speed > 25) {
        alerts.push({
          event: 'High Wind Warning',
          description: 'Strong winds may affect access to cave entrances.',
          severity: 'moderate'
        });
      }

      weather.alerts = alerts.length > 0 ? alerts : undefined;
      setCurrentWeather(weather);

      // Process 5-day forecast (take one reading per day at noon)
      const dailyForecasts: ForecastDay[] = [];
      const processedDates = new Set<string>();

      forecastData.list.forEach((item: any) => {
        const date = new Date(item.dt * 1000);
        const dateKey = date.toDateString();

        // Get one forecast per day (around noon if possible)
        if (!processedDates.has(dateKey) && dailyForecasts.length < 5) {
          processedDates.add(dateKey);
          dailyForecasts.push({
            date: date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }),
            temp_max: Math.round(item.main.temp_max),
            temp_min: Math.round(item.main.temp_min),
            description: item.weather[0].description,
            icon: item.weather[0].icon,
            precipitation: item.pop ? Math.round(item.pop * 100) : 0
          });
        }
      });

      setForecast(dailyForecasts);
      setLoading(false);
    } catch (err: any) {
      console.error('Weather fetch error:', err);

      // If API key is invalid, show helpful message and use mock data
      if (err.message.includes('401') || err.message.includes('Unauthorized')) {
        console.warn('OpenWeather API key may be invalid or not yet activated. Using demo data.');

        // Fallback to mock data
        const mockWeather: WeatherData = {
          temp: Math.round(45 + Math.random() * 30),
          feels_like: Math.round(43 + Math.random() * 28),
          temp_min: Math.round(40 + Math.random() * 20),
          temp_max: Math.round(50 + Math.random() * 30),
          humidity: Math.round(50 + Math.random() * 40),
          description: ['Clear Sky', 'Partly Cloudy', 'Overcast', 'Light Rain'][Math.floor(Math.random() * 4)],
          icon: '01d',
          wind_speed: Math.round(5 + Math.random() * 15),
          precipitation: Math.random() > 0.7 ? Math.round(Math.random() * 10) : 0
        };

        if (mockWeather.precipitation && mockWeather.precipitation > 5) {
          mockWeather.alerts = [{
            event: 'Heavy Rain Warning',
            description: 'Heavy rainfall may cause flooding in cave systems.',
            severity: 'severe'
          }];
        }

        setCurrentWeather(mockWeather);

        const mockForecast: ForecastDay[] = Array.from({ length: 5 }, (_, i) => {
          const date = new Date();
          date.setDate(date.getDate() + i + 1);
          return {
            date: date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }),
            temp_max: Math.round(50 + Math.random() * 30),
            temp_min: Math.round(35 + Math.random() * 20),
            description: ['Sunny', 'Partly Cloudy', 'Cloudy'][Math.floor(Math.random() * 3)],
            icon: '01d',
            precipitation: Math.round(Math.random() * 30)
          };
        });

        setForecast(mockForecast);
        setError('Using demo weather data. Check API key configuration for live data.');
        setLoading(false);
      } else {
        setError('Unable to fetch weather data');
        setLoading(false);
      }
    }
  };

  const getWeatherIcon = (description: string) => {
    const desc = description.toLowerCase();
    if (desc.includes('clear') || desc.includes('sunny')) return '☀️';
    if (desc.includes('cloud')) return '☁️';
    if (desc.includes('rain')) return '🌧️';
    if (desc.includes('snow')) return '❄️';
    if (desc.includes('fog')) return '🌫️';
    if (desc.includes('storm') || desc.includes('thunder')) return '⛈️';
    return '🌤️';
  };

  const getSafetyRecommendation = (weather: WeatherData): { level: 'safe' | 'caution' | 'danger'; message: string } => {
    if (weather.alerts && weather.alerts.some(a => a.severity === 'extreme' || a.severity === 'severe')) {
      return {
        level: 'danger',
        message: 'Dangerous conditions. Cave exploration not recommended.'
      };
    }
    if (weather.precipitation && weather.precipitation > 3) {
      return {
        level: 'caution',
        message: 'Recent precipitation may cause flooding. Check conditions before entering.'
      };
    }
    if (weather.temp < 32) {
      return {
        level: 'caution',
        message: 'Freezing temperatures. Ice may form near entrances.'
      };
    }
    return {
      level: 'safe',
      message: 'Conditions are generally favorable for cave exploration.'
    };
  };

  if (loading) {
    return (
      <div className="cave-weather loading">
        <div className="loading-spinner"></div>
        <p>Loading weather data...</p>
      </div>
    );
  }

  if (!currentWeather) {
    if (error) {
      return (
        <div className="cave-weather error">
          <p>⚠️ {error}</p>
          {error.includes('demo') ? (
            <p className="weather-note">
              💡 To get live weather data, verify your OpenWeather API key at{' '}
              <a href="https://home.openweathermap.org/api_keys" target="_blank" rel="noopener noreferrer">
                openweathermap.org
              </a>
            </p>
          ) : (
            <p className="weather-note">Unable to fetch weather data. Please try again later.</p>
          )}
        </div>
      );
    }
    return null;
  }

  const safety = getSafetyRecommendation(currentWeather);

  return (
    <div className="cave-weather">
      <h3>Weather Conditions</h3>

      {/* Current Weather */}
      <div className="current-weather">
        <div className="weather-main">
          <div className="weather-icon-large">
            {getWeatherIcon(currentWeather.description)}
          </div>
          <div className="weather-temp">
            <div className="temp-value">{currentWeather.temp}°F</div>
            <div className="temp-description">{currentWeather.description}</div>
          </div>
        </div>

        <div className="weather-details">
          <div className="weather-detail">
            <span className="detail-label">Feels Like:</span>
            <span className="detail-value">{currentWeather.feels_like}°F</span>
          </div>
          <div className="weather-detail">
            <span className="detail-label">Humidity:</span>
            <span className="detail-value">{currentWeather.humidity}%</span>
          </div>
          <div className="weather-detail">
            <span className="detail-label">Wind:</span>
            <span className="detail-value">{currentWeather.wind_speed} mph</span>
          </div>
          {currentWeather.precipitation !== undefined && currentWeather.precipitation > 0 && (
            <div className="weather-detail">
              <span className="detail-label">Precipitation:</span>
              <span className="detail-value">{currentWeather.precipitation}%</span>
            </div>
          )}
        </div>
      </div>

      {/* Weather Alerts */}
      {currentWeather.alerts && currentWeather.alerts.length > 0 && (
        <div className="weather-alerts">
          {currentWeather.alerts.map((alert, index) => (
            <div key={index} className={`weather-alert severity-${alert.severity}`}>
              <div className="alert-header">
                <span className="alert-icon">⚠️</span>
                <span className="alert-title">{alert.event}</span>
              </div>
              <div className="alert-description">{alert.description}</div>
            </div>
          ))}
        </div>
      )}

      {/* Safety Recommendation */}
      <div className={`safety-recommendation level-${safety.level}`}>
        <div className="safety-icon">
          {safety.level === 'safe' ? '✅' : safety.level === 'caution' ? '⚠️' : '🚫'}
        </div>
        <div className="safety-message">{safety.message}</div>
      </div>

      {/* 5-Day Forecast */}
      <div className="weather-forecast">
        <h4>5-Day Forecast</h4>
        <div className="forecast-days">
          {forecast.map((day, index) => (
            <div key={index} className="forecast-day">
              <div className="forecast-date">{day.date}</div>
              <div className="forecast-icon">{getWeatherIcon(day.description)}</div>
              <div className="forecast-temps">
                <span className="temp-high">{day.temp_max}°</span>
                <span className="temp-low">{day.temp_min}°</span>
              </div>
              {day.precipitation > 20 && (
                <div className="forecast-precip">💧 {day.precipitation}%</div>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="weather-note">
        <small>☁️ Real-time weather data provided by OpenWeatherMap</small>
      </div>
    </div>
  );
};

export default CaveWeather;
