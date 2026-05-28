import { useEffect, useState } from "react";
import {
  FaSearch,
  FaMoon,
  FaSun,
  FaMicrophone,
  FaHeart,
} from "react-icons/fa";

import "./App.css";

function App() {
  const API_KEY = "be98608c66d73e97fa2f7ff1e24df4ae";

  const [city, setCity] = useState("Kolkata");
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState([]);

  const [darkMode, setDarkMode] = useState(false);

  const [loading, setLoading] = useState(false);

  const [history, setHistory] = useState([]);

  const [favorites, setFavorites] = useState([]);

  // Current Weather
  const fetchWeather = async () => {
    try {
      setLoading(true);

      const response = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`
      );

      const data = await response.json();

      setWeather(data);

      setHistory((prev) => [
        city,
        ...prev.slice(0, 4),
      ]);

      setLoading(false);
    } catch (error) {
      console.log(error);
      setLoading(false);
    }
  };

  // Forecast
  const fetchForecast = async () => {
    const response = await fetch(
      `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${API_KEY}&units=metric`
    );

    const data = await response.json();

    const dailyData = data.list.filter((item) =>
      item.dt_txt.includes("12:00:00")
    );

    setForecast(dailyData);
  };

  // Search
  const handleSearch = () => {
    fetchWeather();
    fetchForecast();
  };

  // Current Location
  const getCurrentLocation = () => {
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const lat = position.coords.latitude;
        const lon = position.coords.longitude;

        const response = await fetch(
          `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`
        );

        const data = await response.json();

        setWeather(data);
      }
    );
  };

  // Voice Search
  const voiceSearch = () => {
    const recognition =
      new window.webkitSpeechRecognition();

    recognition.onresult = (event) => {
      setCity(event.results[0][0].transcript);
    };

    recognition.start();
  };

  // Add Favorite
  const addFavorite = () => {
    if (!favorites.includes(city)) {
      setFavorites([...favorites, city]);
    }
  };

  useEffect(() => {
    fetchWeather();
    fetchForecast();
  }, []);

  return (
    <div className={darkMode ? "app dark" : "app"}>

      <div className="weather-card">

        <div className="top-bar">

          <h1>🌦 Weather App</h1>

          <button
            className="mode-btn"
            onClick={() =>
              setDarkMode(!darkMode)
            }
          >
            {darkMode ? <FaSun /> : <FaMoon />}
          </button>
        </div>

        {/* Search */}
        <div className="search-box">

          <input
            type="text"
            placeholder="Search city..."
            value={city}
            onChange={(e) =>
              setCity(e.target.value)
            }
          />

          <button onClick={handleSearch}>
            <FaSearch />
          </button>

          <button onClick={voiceSearch}>
            <FaMicrophone />
          </button>
        </div>

        <button
          className="location-btn"
          onClick={getCurrentLocation}
        >
          📍 Current Location
        </button>

        {/* Loading */}
        {loading && (
          <div className="loader"></div>
        )}

        {/* Weather */}
        {weather && !loading && (
          <>
            <h2>
              {weather.name}
            </h2>

            <h1>
              {Math.round(weather.main.temp)}°C
            </h1>

            <p>
              {weather.weather[0].main}
            </p>

            <div className="details">

              <div>
                🌅 Sunrise:
                {" "}
                {new Date(
                  weather.sys.sunrise * 1000
                ).toLocaleTimeString()}
              </div>

              <div>
                🌇 Sunset:
                {" "}
                {new Date(
                  weather.sys.sunset * 1000
                ).toLocaleTimeString()}
              </div>
            </div>

            <button
              className="fav-btn"
              onClick={addFavorite}
            >
              <FaHeart />
              Add Favorite
            </button>
          </>
        )}

        {/* Forecast */}
        <h3>📅 5 Day Forecast</h3>

        <div className="forecast-container">

          {forecast.map((item, index) => (
            <div
              className="forecast-card"
              key={index}
            >
              <p>
                {new Date(
                  item.dt_txt
                ).toLocaleDateString()}
              </p>

              <h4>
                {Math.round(
                  item.main.temp
                )}°C
              </h4>

              <p>
                {
                  item.weather[0].main
                }
              </p>
            </div>
          ))}
        </div>

        {/* Search History */}
        <h3>🔍 Search History</h3>

        <div className="history">

          {history.map((item, index) => (
            <span key={index}>
              {item}
            </span>
          ))}
        </div>

        {/* Favorites */}
        <h3>❤️ Favorite Cities</h3>

        <div className="history">

          {favorites.map((item, index) => (
            <span key={index}>
              {item}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

export default App;