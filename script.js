const forecastUrl = 'https://api.open-meteo.com/v1/forecast';
const geocodingUrl = 'https://geocoding-api.open-meteo.com/v1/search';
const weekday = new Intl.DateTimeFormat('en-IN', { weekday: 'short', timeZone: 'UTC' });

let unit = 'C';
let weather = null;
let loading = false;

const searchForm = document.querySelector('.city-search');
const cityInput = document.querySelector('#city');
const searchButton = document.querySelector('#search-button');
const searchMessage = document.querySelector('#search-message');
const unitToggle = document.querySelector('#unit-toggle');

function conditionFor(code) {
  if (code === 0) return { emoji: '☀️', label: 'Clear sky' };
  if (code === 1 || code === 2) return { emoji: '⛅', label: 'Partly cloudy' };
  if (code === 3) return { emoji: '☁️', label: 'Overcast' };
  if ([45, 48].includes(code)) return { emoji: '🌫️', label: 'Fog' };
  if ([51, 53, 55, 56, 57].includes(code)) return { emoji: '🌦️', label: 'Drizzle' };
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return { emoji: '🌧️', label: 'Rain' };
  if ([71, 73, 75, 77, 85, 86].includes(code)) return { emoji: '❄️', label: 'Snow' };
  if ([95, 96, 99].includes(code)) return { emoji: '⛈️', label: 'Thunderstorms' };
  return { emoji: '🌡️', label: 'Conditions unavailable' };
}

function getWeatherEmoji(code) {
  return conditionFor(code).emoji;
}

function toFahrenheit(celsius) {
  return celsius * 9 / 5 + 32;
}

function formatTemperature(celsius, includeUnit = true) {
  if (!Number.isFinite(celsius)) return '—';
  const value = unit === 'F' ? toFahrenheit(celsius) : celsius;
  return Math.round(value) + '°' + (includeUnit ? unit : '');
}

async function getJson(endpoint, params) {
  const url = new URL(endpoint);
  url.search = new URLSearchParams(params);
  const response = await fetch(url, { signal: AbortSignal.timeout(12000) });
  if (!response.ok) throw new Error('Open-Meteo HTTP ' + response.status);
  return response.json();
}

async function getCoordinates(city) {
  const data = await getJson(geocodingUrl, { name: city, count: 1, language: 'en' });
  return data.results?.[0] ?? null;
}

async function getWeather(lat, lon) {
  return getJson(forecastUrl, {
    latitude: lat,
    longitude: lon,
    current: 'temperature_2m,apparent_temperature,weather_code,wind_speed_10m,relative_humidity_2m',
    daily: 'weather_code,temperature_2m_max,temperature_2m_min',
    temperature_unit: 'celsius',
    wind_speed_unit: 'kmh',
    forecast_days: 7,
    timezone: 'auto',
  });
}

function mapWeather(place, data) {
  const { current, daily } = data;
  if (!Number.isFinite(current?.temperature_2m) || daily?.time?.length !== 7) {
    throw new Error('Incomplete weather data');
  }

  return {
    current: {
      city: [place.name, place.admin1, place.country].filter(Boolean).join(', '),
      time: current.time.split('T')[1],
      temp: current.temperature_2m,
      feelsLike: current.apparent_temperature,
      condition: current.weather_code,
      wind: current.wind_speed_10m,
      humidity: current.relative_humidity_2m,
    },
    daily: daily.time.map((date, index) => ({
      day: weekday.format(new Date(date + 'T00:00:00Z')),
      condition: daily.weather_code[index],
      high: daily.temperature_2m_max[index],
      low: daily.temperature_2m_min[index],
    })),
  };
}

function renderCurrent(data) {
  document.querySelector('#current-city').textContent = data.city;
  document.querySelector('#weather-time').textContent = 'Current weather · ' + data.time + ' local time';
  document.querySelector('#current-temp').textContent = formatTemperature(data.temp);
  document.querySelector('#current-condition').textContent = conditionFor(data.condition).label;
  document.querySelector('#weather-icon').textContent = getWeatherEmoji(data.condition);
  document.querySelector('#current-wind').textContent = Number.isFinite(data.wind) ? data.wind + ' km/h' : '—';
  document.querySelector('#current-humidity').textContent = Number.isFinite(data.humidity) ? data.humidity + '%' : '—';
  document.querySelector('#current-feels-like').textContent = formatTemperature(data.feelsLike);
}

function renderForecast(days) {
  document.querySelector('#forecast-row').innerHTML = days.map((day) => `
    <li class="forecast-card">
      <h3>${day.day}</h3>
      <span aria-hidden="true">${getWeatherEmoji(day.condition)}</span>
      <p>${conditionFor(day.condition).label}</p>
      <p><strong>${formatTemperature(day.high, false)}</strong> / ${formatTemperature(day.low, false)}</p>
    </li>
  `).join('');
  document.querySelector('#forecast-units').textContent = 'High / Low in °' + unit;
}

function renderDashboard() {
  unitToggle.textContent = unit === 'C' ? 'Switch to °F' : 'Switch to °C';
  if (!weather) return;
  renderCurrent(weather.current);
  renderForecast(weather.daily);
  document.querySelector('#current-weather').hidden = false;
  document.querySelector('#forecast-section').hidden = false;
}

function setMessage(message, isError = false) {
  searchMessage.textContent = message;
  searchMessage.classList.toggle('is-error', isError);
}

async function loadCity(city) {
  if (loading) return;
  loading = true;
  searchButton.disabled = true;
  searchButton.textContent = 'Loading…';
  setMessage('Loading weather for ' + city + '…');

  try {
    const place = await getCoordinates(city);
    if (!place) {
      cityInput.setAttribute('aria-invalid', 'true');
      setMessage('City not found. Check the spelling and try again.', true);
      return;
    }
    const data = await getWeather(place.latitude, place.longitude);
    weather = mapWeather(place, data);
    renderDashboard();
    setMessage('Showing the forecast for ' + weather.current.city + '.');
  } catch {
    const previous = weather ? ' Still showing the last loaded forecast.' : '';
    setMessage('Could not load weather. Check your connection and try again.' + previous, true);
  } finally {
    loading = false;
    searchButton.disabled = false;
    searchButton.textContent = 'Search';
  }
}

unitToggle.addEventListener('click', () => {
  unit = unit === 'C' ? 'F' : 'C';
  renderDashboard();
});

searchForm.addEventListener('submit', (event) => {
  event.preventDefault();
  if (loading) return;
  const city = cityInput.value.trim();
  if (!city) {
    cityInput.setAttribute('aria-invalid', 'true');
    setMessage('Enter a city name first.', true);
    cityInput.focus();
    return;
  }
  cityInput.removeAttribute('aria-invalid');
  return loadCity(city);
});

loadCity('Hyderabad');
