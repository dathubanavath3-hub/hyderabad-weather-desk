const sampleWeather = {
  current: {
    city: 'Hyderabad', time: '8:00 AM', temp: 24, feelsLike: 25,
    condition: 'partly cloudy', wind: 11, humidity: 66,
  },
  daily: [
    { day: 'Mon', condition: 'partly cloudy', high: 28, low: 19 },
    { day: 'Tue', condition: 'cloudy', high: 27, low: 19 },
    { day: 'Wed', condition: 'rain', high: 25, low: 18 },
    { day: 'Thu', condition: 'partly cloudy', high: 27, low: 18 },
    { day: 'Fri', condition: 'sunny', high: 29, low: 19 },
    { day: 'Sat', condition: 'sunny', high: 30, low: 20 },
    { day: 'Sun', condition: 'partly cloudy', high: 29, low: 20 },
  ],
};

const weatherTypes = {
  sunny: { emoji: '☀️', label: 'Sunny' },
  cloudy: { emoji: '☁️', label: 'Cloudy' },
  rain: { emoji: '🌧️', label: 'Showers' },
  'partly cloudy': { emoji: '⛅', label: 'Partly cloudy' },
};

let unit = 'C';
let displayCity = sampleWeather.current.city;

const searchForm = document.querySelector('.city-search');
const cityInput = document.querySelector('#city');
const searchMessage = document.querySelector('#search-message');
const unitToggle = document.querySelector('#unit-toggle');

function getWeatherEmoji(condition) {
  return weatherTypes[condition]?.emoji ?? '🌡️';
}

function getWeatherLabel(condition) {
  return weatherTypes[condition]?.label ?? 'Unknown conditions';
}

function toFahrenheit(celsius) {
  return celsius * 9 / 5 + 32;
}

function formatTemperature(celsius, includeUnit = true) {
  const temperature = unit === 'F' ? toFahrenheit(celsius) : celsius;
  return Math.round(temperature) + '°' + (includeUnit ? unit : '');
}

function renderCurrent(data) {
  document.querySelector('#current-city').textContent = displayCity;
  document.querySelector('#weather-time').textContent = 'Current weather · ' + data.time;
  document.querySelector('#current-temp').textContent = formatTemperature(data.temp);
  document.querySelector('#current-condition').textContent = getWeatherLabel(data.condition);
  document.querySelector('#weather-icon').textContent = getWeatherEmoji(data.condition);
  document.querySelector('#current-wind').textContent = data.wind + ' km/h';
  document.querySelector('#current-humidity').textContent = data.humidity + '%';
  document.querySelector('#current-feels-like').textContent = formatTemperature(data.feelsLike);
}

function renderForecast(days) {
  const forecast = document.querySelector('#forecast-row');
  // Day names and temperatures come from the fixed sample array.
  forecast.innerHTML = days.map((day) => `
    <li class="forecast-card">
      <h3>${day.day}</h3>
      <span aria-hidden="true">${getWeatherEmoji(day.condition)}</span>
      <p>${getWeatherLabel(day.condition)}</p>
      <p><strong>${formatTemperature(day.high, false)}</strong> / ${formatTemperature(day.low, false)}</p>
    </li>
  `).join('');
  document.querySelector('#forecast-units').textContent = 'High / Low in °' + unit;
}

function renderDashboard() {
  renderCurrent(sampleWeather.current);
  renderForecast(sampleWeather.daily);
  unitToggle.textContent = unit === 'C' ? 'Switch to °F' : 'Switch to °C';
}

unitToggle.addEventListener('click', () => {
  unit = unit === 'C' ? 'F' : 'C';
  renderDashboard();
});

searchForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const city = cityInput.value.trim();

  if (!city) {
    cityInput.setAttribute('aria-invalid', 'true');
    searchMessage.classList.add('is-error');
    searchMessage.textContent = 'Enter a city name first.';
    cityInput.focus();
    return;
  }

  cityInput.removeAttribute('aria-invalid');
  searchMessage.classList.remove('is-error');
  displayCity = city;
  renderCurrent(sampleWeather.current);
  searchMessage.textContent = 'City updated. The weather values are still sample data.';
});

renderDashboard();
