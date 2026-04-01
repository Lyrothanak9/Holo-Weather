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
    let eventSource: EventSource | null = null;
    try {
      eventSource = new EventSource(`/api/weather?location=${encodeURIComponent(location)}`);

      eventSource.onmessage = (event) => {
        const newData = JSON.parse(event.data);
        setData(newData);
        setError(null);
      };

      eventSource.onerror = () => {
        setError("Connection to weather satellite lost. Reconnecting...");
      };
    } catch (_err) {
      setTimeout(() => setError("Failed to initialize weather stream."), 0);
    }

    return () => {
      if (eventSource) {
        eventSource.close();
      }
    };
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
