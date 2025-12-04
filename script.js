// ===== CONFIGURATION =====
const API_KEY = "06fb574fcfc9142b9c3a9ef361a17d65"; // 🔴 Replace with your OpenWeather API key
const BASE_URL = "https://api.openweathermap.org/data/2.5/weather";

// ======= DOM ELEMENTS =======
const cityInput = document.getElementById("city-input");
const searchBtn = document.getElementById("search-btn");
const messageEl = document.getElementById("message");

const weatherCard = document.getElementById("weather-card");
const cityNameEl = document.getElementById("city-name");
const countryEl = document.getElementById("country");
const tempEl = document.getElementById("temperature");
const descEl = document.getElementById("description");
const humidityEl = document.getElementById("humidity");
const windEl = document.getElementById("wind");
const feelsLikeEl = document.getElementById("feels-like");
const updatedTimeEl = document.getElementById("updated-time");
const iconEl = document.getElementById("weather-icon");

// ======= EVENT LISTENERS =======
searchBtn.addEventListener("click", () => {
    const city = cityInput.value.trim();
    if (!city) {
        showMessage("Please enter a city name.", true);
        return;
    }
    fetchWeather(city);
});

cityInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
        searchBtn.click();
    }
});

// ======= FUNCTIONS =======

function showMessage(msg, isError = false) {
    messageEl.textContent = msg;
    messageEl.style.color = isError ? "#fecaca" : "#bbf7d0";
}

async function fetchWeather(city) {
    showMessage("Fetching weather data...");
    weatherCard.classList.add("hidden");

    try {
        const url = `${BASE_URL}?q=${encodeURIComponent(
            city
        )}&appid=${API_KEY}&units=metric`;

        const response = await fetch(url);

        if (!response.ok) {
            if (response.status === 404) {
                showMessage("City not found. Please check the spelling.", true);
            } else {
                showMessage("Failed to fetch data. Try again later.", true);
            }
            return;
        }

        const data = await response.json();
        updateUI(data);
        showMessage("Weather fetched successfully ✅", false);
    } catch (error) {
        console.error(error);
        showMessage("Network error. Please check your internet.", true);
    }
}

function updateUI(data) {
    const {
        name,
        sys: { country },
        main: { temp, humidity, feels_like },
        weather,
        wind: { speed },
        dt,
        timezone
    } = data;

    const description = weather[0].description;
    const iconCode = weather[0].icon;

    cityNameEl.textContent = name;
    countryEl.textContent = country;
    tempEl.textContent = `${Math.round(temp)}°C`;
    descEl.textContent = capitalize(description);
    humidityEl.textContent = `${humidity}%`;
    windEl.textContent = `${speed} m/s`;
    feelsLikeEl.textContent = `${Math.round(feels_like)}°C`;

    const localTimeStr = getLocalTime(dt, timezone);
    updatedTimeEl.textContent = `Last updated: ${localTimeStr}`;

    iconEl.src = `https://openweathermap.org/img/wn/${iconCode}@2x.png`;
    iconEl.alt = description;

    weatherCard.classList.remove("hidden");
}

function capitalize(text) {
    return text
        .split(" ")
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(" ");
}

function getLocalTime(timestamp, timezoneOffset) {
    const localTimestamp = (timestamp + timezoneOffset) * 1000;
    const date = new Date(localTimestamp);
    return date.toUTCString().replace("GMT", ""); // Nice readable time
}
