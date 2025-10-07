import { useState, useEffect } from 'react'
import './App.css'

function App() {
  const [city, setCity] = useState('')
  const [weatherData, setWeatherData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [searchCity, setSearchCity] = useState('Chennai') // Default city

  // Fetch weather data
  useEffect(() => {
    const fetchWeather = async () => {
      if (!searchCity) return

      const abortController = new AbortController()
      
      try {
        setLoading(true)
        setError('')
        setWeatherData(null)

        const API_KEY = '05edf5e47a7a6fd5d151a98de5de8c26e' // Replace with your OpenWeather API key
        const response = await fetch(
          `https://api.openweathermap.org/data/2.5/weather?q=${searchCity}&units=metric&appid=${API_KEY}`,
          { signal: abortController.signal }
        )

        if (!response.ok) {
          if (response.status === 404) {
            throw new Error('City not found. Please check the spelling.')
          }
          throw new Error('Failed to fetch weather data')
        }

        const data = await response.json()
        setWeatherData(data)
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err.message)
        }
      } finally {
        if (!abortController.signal.aborted) {
          setLoading(false)
        }
      }
    }

    fetchWeather()

    // Cleanup function
    return () => {
      // AbortController will automatically cancel the fetch
    }
  }, [searchCity])

  const handleSubmit = (e) => {
    e.preventDefault()
    if (city.trim()) {
      setSearchCity(city.trim())
      setCity('')
    }
  }

  const handleSearchDefault = () => {
    setSearchCity('Chennai')
    setCity('')
  }

  return (
    <div className="weather-dashboard">
      <header className="dashboard-header">
        <h1>🌤️ Weather Dashboard</h1>
        <p>Get real-time weather information for any city</p>
      </header>

      <div className="dashboard-container">
        {/* Search Section */}
        <section className="search-section">
          <form onSubmit={handleSubmit} className="search-form">
            <div className="input-group">
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Enter city name..."
                className="search-input"
              />
              <button type="submit" className="search-btn" disabled={loading}>
                {loading ? 'Searching...' : 'Search'}
              </button>
            </div>
          </form>
          <button 
            onClick={handleSearchDefault} 
            className="default-city-btn"
            disabled={loading}
          >
            Show Chennai Weather
          </button>
        </section>

        {/* Loading State */}
        {loading && (
          <div className="loading-section">
            <div className="spinner"></div>
            <p>Fetching weather data for {searchCity}...</p>
          </div>
        )}

        {/* Error State */}
        {error && !loading && (
          <div className="error-section">
            <div className="error-icon">⚠️</div>
            <h3>Oops! Something went wrong</h3>
            <p>{error}</p>
            <button 
              onClick={() => setError('')}
              className="retry-btn"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Weather Data Display */}
        {weatherData && !loading && !error && (
          <section className="weather-section">
            <div className="weather-header">
              <h2>{weatherData.name}, {weatherData.sys.country}</h2>
              <p className="last-updated">
                Last updated: {new Date().toLocaleTimeString()}
              </p>
            </div>

            <div className="weather-grid">
              <div className="weather-card main-card">
                <div className="weather-main">
                  <img 
                    src={`https://openweathermap.org/img/wn/${weatherData.weather[0].icon}@2x.png`}
                    alt={weatherData.weather[0].description}
                    className="weather-icon"
                  />
                  <div className="temperature">
                    {Math.round(weatherData.main.temp)}°C
                  </div>
                </div>
                <div className="weather-description">
                  {weatherData.weather[0].description}
                </div>
              </div>

              <div className="weather-card">
                <h3>🌡️ Feels Like</h3>
                <p className="weather-value">
                  {Math.round(weatherData.main.feels_like)}°C
                </p>
              </div>

              <div className="weather-card">
                <h3>💧 Humidity</h3>
                <p className="weather-value">
                  {weatherData.main.humidity}%
                </p>
              </div>

              <div className="weather-card">
                <h3>💨 Wind Speed</h3>
                <p className="weather-value">
                  {weatherData.wind.speed} m/s
                </p>
              </div>

              <div className="weather-card">
                <h3>📊 Pressure</h3>
                <p className="weather-value">
                  {weatherData.main.pressure} hPa
                </p>
              </div>

              <div className="weather-card">
                <h3>👀 Visibility</h3>
                <p className="weather-value">
                  {(weatherData.visibility / 1000).toFixed(1)} km
                </p>
              </div>
            </div>
          </section>
        )}
      </div>

      <footer className="dashboard-footer">
        <p>Built with React & OpenWeatherMap API</p>
      </footer>
    </div>
  )
}

export default App