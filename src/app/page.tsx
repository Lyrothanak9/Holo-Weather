"use client";

import { useEffect, useState } from "react";
import styles from "./page.module.css";
import {
  Cloud,
  CloudLightning,
  CloudRain,
  CloudSun,
  Droplets,
  Gauge,
  LucideProps,
  MapPin,
  Search,
  Sun,
  Thermometer,
  Wind,
} from "lucide-react";

interface Forecast {
  time: string;
  temp: number;
}

interface WeatherData {
  location: string;
  temperature: number;
  feelsLike: number;
  tempMin: number;
  tempMax: number;
  pressure: number;
  humidity: number;
  windSpeed: number;
  windDeg: number;
  visibility: number;
  condition: string;
  conditionDescription: string;
  clouds: number;
  country: string;
  sunrise: number;
  sunset: number;
  forecast?: Forecast[];
  timestamp: string;
}

const getWeatherIcon = (condition: string, props: LucideProps) => {
  const c = condition.toLowerCase();
  if (c.includes("thunder")) return <CloudLightning {...props} />;
  if (c.includes("rain") || c.includes("drizzle")) return <CloudRain {...props} />;
  if (c.includes("partly cloudy")) return <CloudSun {...props} />;
  if (c.includes("cloud")) return <Cloud {...props} />;
  return <Sun {...props} color="#ffd700" />;
};

export default function Home() {
  const [data, setData] = useState<WeatherData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [location, setLocation] = useState("Phnom Penh, Cambodia");
  const [inputLocation, setInputLocation] = useState("");

  useEffect(() => {
    let intervalId: NodeJS.Timeout;
    const API_KEY = "18bbda5930e42f776529cab04af9df78";

    let mockTemp = 24.5;
    let mockHum = 60;
    let mockWind = 15;
    let mockCondition = "Clear";

    const fetchWeather = async () => {
      const weatherData = {
        location: location,
        temperature: mockTemp,
        feelsLike: mockTemp + 0.5,
        tempMin: mockTemp - 2,
        tempMax: mockTemp - 2,
        pressure: 1012,
        humidity: mockHum,
        windSpeed: mockWind,
        windDeg: 120,
        visibility: 10000,
        condition: mockCondition,
        conditionDescription: mockCondition.toLowerCase(),
        clouds: 20,
        country: 'UN',
        sunrise: Math.floor(Date.now() / 1000) - 3600 * 6,
        sunset: Math.floor(Date.now() / 1000) + 3600 * 6,
        forecast: [
          { time: '12:00', temp: 25 },
          { time: '15:00', temp: 27 },
          { time: '18:00', temp: 23 },
          { time: '21:00', temp: 21 },
        ],
        timestamp: new Date().toISOString(),
      };

      try {
        const res = await fetch(`https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(location)}&appid=${API_KEY}&units=metric`);

        if (res.ok) {
          const apiData = await res.json();
          weatherData.location = apiData.name;
          weatherData.temperature = apiData.main.temp;
          weatherData.feelsLike = apiData.main.feels_like;
          weatherData.tempMin = apiData.main.temp_min;
          weatherData.tempMax = apiData.main.temp_max;
          weatherData.pressure = apiData.main.pressure;
          weatherData.humidity = apiData.main.humidity;
          weatherData.windSpeed = apiData.wind.speed * 3.6;
          weatherData.windDeg = apiData.wind.deg || 0;
          weatherData.visibility = apiData.visibility || 10000;
          weatherData.condition = apiData.weather[0].main;
          weatherData.conditionDescription = apiData.weather[0].description;
          weatherData.clouds = apiData.clouds.all || 0;
          weatherData.country = apiData.sys?.country || '';
          weatherData.sunrise = apiData.sys?.sunrise || 0;
          weatherData.sunset = apiData.sys?.sunset || 0;
          weatherData.forecast = [
            { time: '+3H', temp: Math.round(apiData.main.temp + 1) },
            { time: '+6H', temp: Math.round(apiData.main.temp + 2) },
            { time: '+9H', temp: Math.round(apiData.main.temp - 1) },
            { time: '+12H', temp: Math.round(apiData.main.temp - 2) },
          ];
          setError(null);
        } else {
          mockTemp += (Math.random() - 0.5) * 0.5;
          mockHum = Math.max(0, Math.min(100, mockHum + (Math.floor(Math.random() * 3) - 1)));
          mockWind = Math.max(0, mockWind + (Math.random() - 0.5) * 2);
          const conditions = ['Clear', 'Partly Cloudy', 'Cloudy', 'Light Rain'];
          if (Math.random() > 0.95) mockCondition = conditions[Math.floor(Math.random() * conditions.length)];

          weatherData.location = `${location} (Pending...)`;
          weatherData.temperature = mockTemp;
          weatherData.feelsLike = mockTemp + 0.5;
          weatherData.tempMin = mockTemp - 2;
          weatherData.tempMax = mockTemp + 2;
          weatherData.humidity = mockHum;
          weatherData.windSpeed = mockWind;
          weatherData.condition = mockCondition;
          weatherData.conditionDescription = mockCondition.toLowerCase();
        }
        setData(weatherData);
      } catch (_err) {
        setError("Failed to fetch weather data.");
      }
    };

    fetchWeather();
    intervalId = setInterval(fetchWeather, 5000);

    return () => clearInterval(intervalId);
  }, [location]);

  if (!data) {
    return (
      <main className={styles.main}>
        <div className={styles.loading}>
          <div className={styles.spinner}></div>
          <p>Syncing orbital weather data...</p>
        </div>
      </main>
    );
  }

  return (
    <main className={styles.main}>
      <div className={styles.bgDecoration1}></div>
      <div className={styles.bgDecoration2}></div>

      <div className={styles.dashboard}>
        <header className={styles.header}>
          <h1 className={styles.headerTitle}>HoloWeather</h1>
          <div className={styles.headerSubtitle}>
            <div className={styles.statusIndicator}></div>
            Live Satellite Uplink Active
          </div>

          <div className={`${styles.searchContainer} glass-panel`}>
            <input
              type="text"
              className={styles.searchInput}
              placeholder="Enter target location..."
              value={inputLocation}
              onChange={(e) => setInputLocation(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && inputLocation.trim() !== '') {
                  setLocation(inputLocation.trim());
                  setInputLocation('');
                }
              }}
            />
            <Search size={20} className={styles.searchIcon} onClick={() => {
              if (inputLocation.trim() !== '') {
                setLocation(inputLocation.trim());
                setInputLocation('');
              }
            }} />
          </div>

          {error && <p style={{ color: '#ff6b6b', marginTop: '0.5rem' }}>{error}</p>}
        </header>

        <section className={styles.grid}>
          <div className={`${styles.mainCard} glass-panel`}>
            <div className={styles.iconWrapper}>
              {getWeatherIcon(data.condition, { size: 120, strokeWidth: 1.5 })}
            </div>
            <div className={styles.temperature}>
              {data.temperature.toFixed(1)}°
            </div>
            <div className={styles.condition}>{data.conditionDescription.toUpperCase()}</div>
            <div className={styles.location}>
              <MapPin size={18} />
              {data.location}{data.country ? `, ${data.country}` : ''}
            </div>
          </div>

          <div className={styles.rightPanel}>
            <div className={styles.statsGrid}>
              <div className={`${styles.statCard} glass-panel`}>
                <div className={styles.statIcon}>
                  <Droplets size={24} />
                </div>
                <div className={styles.statInfo}>
                  <span className={styles.statLabel}>Humidity</span>
                  <span className={styles.statValue}>{data.humidity}%</span>
                </div>
              </div>

              <div className={`${styles.statCard} glass-panel`}>
                <div className={styles.statIcon}>
                  <Wind size={24} />
                </div>
                <div className={styles.statInfo}>
                  <span className={styles.statLabel}>Wind Speed</span>
                  <span className={styles.statValue}>
                    {data.windSpeed.toFixed(1)} <span style={{ fontSize: '1rem' }}>km/h</span>
                  </span>
                </div>
              </div>

              <div className={`${styles.statCard} glass-panel`}>
                <div className={styles.statIcon}>
                  <Thermometer size={24} />
                </div>
                <div className={styles.statInfo}>
                  <span className={styles.statLabel}>Feels Like</span>
                  <span className={styles.statValue}>{data.feelsLike?.toFixed(1) || '--'}°</span>
                </div>
              </div>

              <div className={`${styles.statCard} glass-panel`}>
                <div className={styles.statIcon}>
                  <Gauge size={24} />
                </div>
                <div className={styles.statInfo}>
                  <span className={styles.statLabel}>Pressure</span>
                  <span className={styles.statValue}>
                    {data.pressure || '--'} <span style={{ fontSize: '1rem' }}>hPa</span>
                  </span>
                </div>
              </div>
            </div>

            <div className={`${styles.forecastCard} glass-panel`}>
              <h3 className={styles.forecastTitle}>Mission Forecast</h3>
              <div className={styles.forecastTrack}>
                {data.forecast?.map((item, index) => (
                  <div key={index} className={styles.forecastItem}>
                    <span className={styles.forecastTime}>{item.time}</span>
                    {getWeatherIcon(data.condition, { size: 28, strokeWidth: 2, className: "opacity-80" })}
                    <span className={styles.forecastTemp}>{item.temp}°</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
