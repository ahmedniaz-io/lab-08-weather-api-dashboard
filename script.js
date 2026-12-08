const STORAGE_LAST_CITY = "lab8_last_city_v1";

const FALLBACK_DATA = {
  karachi: {
    city: "Karachi, Pakistan",
    condition: "Clear & Breezy",
    temp: 27,
    feelsLike: 28,
    humidity: 58,
    wind: 16,
    forecast: [
      { day: "Tomorrow", temp: "28°C", desc: "Sunny" },
      { day: "Day 2", temp: "27°C", desc: "Partly Cloudy" },
      { day: "Day 3", temp: "26°C", desc: "Coastal Breeze" },
      { day: "Day 4", temp: "28°C", desc: "Clear Sky" }
    ]
  },
  lahore: {
    city: "Lahore, Pakistan",
    condition: "Mild & Sunny",
    temp: 22,
    feelsLike: 22,
    humidity: 49,
    wind: 11,
    forecast: [
      { day: "Tomorrow", temp: "23°C", desc: "Sunny" },
      { day: "Day 2", temp: "21°C", desc: "Partly Cloudy" },
      { day: "Day 3", temp: "22°C", desc: "Clear" },
      { day: "Day 4", temp: "24°C", desc: "Warm Afternoon" }
    ]
  },
  islamabad: {
    city: "Islamabad, Pakistan",
    condition: "Crisp & Clear",
    temp: 19,
    feelsLike: 18,
    humidity: 52,
    wind: 10,
    forecast: [
      { day: "Tomorrow", temp: "20°C", desc: "Sunny" },
      { day: "Day 2", temp: "18°C", desc: "Light Clouds" },
      { day: "Day 3", temp: "17°C", desc: "Cool Breeze" },
      { day: "Day 4", temp: "19°C", desc: "Clear Sky" }
    ]
  },
  dubai: {
    city: "Dubai, UAE",
    condition: "Sunny & Pleasant",
    temp: 26,
    feelsLike: 26,
    humidity: 55,
    wind: 14,
    forecast: [
      { day: "Tomorrow", temp: "27°C", desc: "Sunny" },
      { day: "Day 2", temp: "26°C", desc: "Clear" },
      { day: "Day 3", temp: "25°C", desc: "Light Breeze" },
      { day: "Day 4", temp: "27°C", desc: "Sunny" }
    ]
  },
  london: {
    city: "London, UK",
    condition: "Overcast & Cool",
    temp: 9,
    feelsLike: 7,
    humidity: 76,
    wind: 19,
    forecast: [
      { day: "Tomorrow", temp: "10°C", desc: "Cloudy" },
      { day: "Day 2", temp: "8°C", desc: "Light Rain" },
      { day: "Day 3", temp: "9°C", desc: "Partly Sunny" },
      { day: "Day 4", temp: "10°C", desc: "Breezy" }
    ]
  }
};

const searchForm = document.getElementById("searchForm");
const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const statusBox = document.getElementById("statusBox");
const weatherSection = document.getElementById("weatherSection");

const cityTitle = document.getElementById("cityTitle");
const conditionText = document.getElementById("conditionText");
const tempValue = document.getElementById("tempValue");
const feelsLike = document.getElementById("feelsLike");
const humidity = document.getElementById("humidity");
const windSpeed = document.getElementById("windSpeed");
const forecastGrid = document.getElementById("forecastGrid");

function setStatus(message, type = "info") {
  statusBox.textContent = message;
  statusBox.className = "status-box " + (type === "error" ? "status-error" : "status-info");
}

function clearStatus() {
  statusBox.textContent = "";
  statusBox.className = "status-box";
}

function mapWeatherCode(code) {
  if (code === 0) return "Clear Sky";
  if ([1, 2].includes(code)) return "Partly Cloudy";
  if (code === 3) return "Overcast";
  if ([45, 48].includes(code)) return "Foggy";
  if ([51, 53, 55, 61, 63, 65].includes(code)) return "Rain Showers";
  if ([71, 73, 75].includes(code)) return "Snow";
  if ([95, 96, 99].includes(code)) return "Thunderstorm";
  return "Variable Conditions";
}

async function fetchLiveWeather(cityName) {
  const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cityName)}&count=1&language=en&format=json`;
  const geoRes = await fetch(geoUrl);
  if (!geoRes.ok) throw new Error("Geocoding request failed");

  const geoData = await geoRes.json();
  if (!geoData.results || geoData.results.length === 0) {
    throw new Error("City not found in live API");
  }

  const place = geoData.results[0];
  const weatherUrl =
    `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}` +
    `&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m` +
    `&daily=weather_code,temperature_2m_max&timezone=auto&forecast_days=5`;

  const weatherRes = await fetch(weatherUrl);
  if (!weatherRes.ok) throw new Error("Forecast request failed");

  const weatherData = await weatherRes.json();
  const current = weatherData.current;
  const daily = weatherData.daily;

  const forecast = [];
  for (let i = 1; i < Math.min(5, daily.time.length); i++) {
    const dateObj = new Date(daily.time[i] + "T00:00:00");
    const dayLabel = dateObj.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
    forecast.push({
      day: dayLabel,
      temp: `${Math.round(daily.temperature_2m_max[i])}°C`,
      desc: mapWeatherCode(daily.weather_code[i])
    });
  }

  return {
    city: `${place.name}${place.country ? ", " + place.country : ""}`,
    condition: mapWeatherCode(current.weather_code),
    temp: Math.round(current.temperature_2m),
    feelsLike: Math.round(current.apparent_temperature),
    humidity: Math.round(current.relative_humidity_2m),
    wind: Math.round(current.wind_speed_10m),
    forecast
  };
}

function renderWeather(data) {
  cityTitle.textContent = data.city;
  conditionText.textContent = data.condition;
  tempValue.textContent = `${data.temp}°C`;
  feelsLike.textContent = `${data.feelsLike}°C`;
  humidity.textContent = `${data.humidity}%`;
  windSpeed.textContent = `${data.wind} km/h`;

  forecastGrid.innerHTML = "";
  data.forecast.forEach((item) => {
    const card = document.createElement("div");
    card.className = "forecast-card";
    card.innerHTML = `
      <div class="day">${item.day}</div>
      <div class="ftemp">${item.temp}</div>
      <div class="muted">${item.desc}</div>
    `;
    forecastGrid.appendChild(card);
  });

  weatherSection.classList.remove("hidden");
}

async function loadCityWeather(cityName) {
  const cleanCity = cityName.trim();
  if (!cleanCity) {
    setStatus("Please enter a city name.", "error");
    cityInput.focus();
    return;
  }

  searchBtn.disabled = true;
  setStatus(`Fetching weather for ${cleanCity}...`, "info");

  try {
    const liveData = await fetchLiveWeather(cleanCity);
    renderWeather(liveData);
    localStorage.setItem(STORAGE_LAST_CITY, cleanCity);
    clearStatus();
  } catch (err) {
    const fallbackKey = cleanCity.toLowerCase();
    if (FALLBACK_DATA[fallbackKey]) {
      renderWeather(FALLBACK_DATA[fallbackKey]);
      localStorage.setItem(STORAGE_LAST_CITY, cleanCity);
      setStatus("Live API unreachable — showing cached/sample data for " + FALLBACK_DATA[fallbackKey].city + ".", "info");
    } else {
      setStatus("Could not load weather for '" + cleanCity + "'. Check spelling or internet connection.", "error");
    }
  } finally {
    searchBtn.disabled = false;
  }
}

searchForm.addEventListener("submit", function (event) {
  event.preventDefault();
  loadCityWeather(cityInput.value);
});

document.querySelectorAll(".chip").forEach((chip) => {
  chip.addEventListener("click", function () {
    const city = chip.getAttribute("data-city");
    cityInput.value = city;
    loadCityWeather(city);
  });
});

const savedCity = localStorage.getItem(STORAGE_LAST_CITY) || "Karachi";
cityInput.value = savedCity;
loadCityWeather(savedCity);
