const API = "https://api.meteo.lt/v1";

const mainCities = [
    "vilnius",
    "kaunas",
    "klaipeda",
    "siauliai",
    "panevezys",
    "alytus"
];

let places = [];
let addedCities = JSON.parse(localStorage.getItem("savedCities")) || [];

const mainContainer = document.getElementById("mainCities");
const addedContainer = document.getElementById("addedCities");
const cityInput = document.getElementById("cityInput");
const addButton = document.getElementById("addButton");
const daySelect = document.getElementById("daySelect");


// Gauname miestus
async function getPlaces() {
    const response = await fetch(API + "/places");
    places = await response.json();

    showCities();
}


// Gauname orų prognozę
async function getWeather(city) {
    const response = await fetch(
        API + "/places/" + city + "/forecasts/long-term"
    );

    return await response.json();
}


// Gauname pasirinktą datą
function getDate() {
    let date = new Date();

    if (daySelect.value === "tomorrow") {
        date.setDate(date.getDate() + 1);
    }

    return date.toLocaleDateString("sv-SE", {
        timeZone: "Europe/Vilnius"
    });
}


// Surandame prognozę
function getForecast(forecasts) {
    const date = getDate();

    for (let i = 0; i < forecasts.length; i++) {
        const forecastDate = new Date(
            forecasts[i].forecastTimeUtc.replace(" ", "T") + "Z"
        ).toLocaleDateString("sv-SE", {
            timeZone: "Europe/Vilnius"
        });

        if (forecastDate === date) {
            return forecasts[i];
        }
    }

    return null;
}


// Oro sąlygų pavadinimai
function getCondition(code) {
    const conditions = {
        "clear": "Giedra",
        "partly-cloudy": "Mažai debesuota",
        "cloudy-with-sunny-intervals": "Debesuota su pragiedruliais",
        "cloudy": "Debesuota",
        "light-rain": "Nedidelis lietus",
        "rain": "Lietus",
        "heavy-rain": "Smarkus lietus",
        "thunder": "Perkūnija",
        "isolated-thunderstorms": "Trumpas lietus su perkūnija",
        "thunderstorms": "Lietus su perkūnija",
        "heavy-rain-with-thunderstorms": "Smarkus lietus su perkūnija",
        "light-sleet": "Nedidelė šlapdriba",
        "sleet": "Šlapdriba",
        "freezing-rain": "Lijundra",
        "hail": "Kruša",
        "light-snow": "Nedidelis sniegas",
        "snow": "Sniegas",
        "heavy-snow": "Smarkus sniegas",
        "fog": "Rūkas"
    };

    return conditions[code] || "Nežinoma";
}


// Oro ikonėlės



// Sukuriame miesto kortelę
function createCard(city, forecast, added) {
    const card = document.createElement("div");
    card.className = "card";

    const title = document.createElement("h3");
    title.textContent = city.name;

    const temperature = document.createElement("p");
    temperature.textContent =
        "Temperatūra: " + forecast.airTemperature + "°C";

    const feels = document.createElement("p");
    feels.textContent =
        "Jutiminė temperatūra: " +
        forecast.feelsLikeTemperature + "°C";

    const icon = document.createElement("div");
    icon.className = "weather-icon";
    icon.textContent = getIcon(forecast.conditionCode);

    const condition = document.createElement("p");
    condition.textContent =
        "Oro sąlygos: " + getCondition(forecast.conditionCode);

    card.appendChild(title);
    card.appendChild(temperature);
    card.appendChild(feels);
    card.appendChild(icon);
    card.appendChild(condition);

    if (added) {
        const button = document.createElement("button");
        button.className = "remove";
        button.textContent = "Pašalinti";

        button.addEventListener("click", function() {
            addedCities = addedCities.filter(
                cityCode => cityCode !== city.code
            );

            localStorage.setItem(
                "savedCities",
                JSON.stringify(addedCities)
            );

            showCities();
        });

        card.appendChild(button);
    }

    return card;
}


// Atvaizduojame miestus
async function showCities() {
    mainContainer.replaceChildren();
    addedContainer.replaceChildren();

    // Pagrindiniai miestai
    for (let i = 0; i < mainCities.length; i++) {
        const weather = await getWeather(mainCities[i]);
        const forecast = getForecast(weather.forecastTimestamps);

        if (forecast) {
            const card = createCard(weather.place, forecast, false);
            mainContainer.appendChild(card);
        }
    }

    // Pridėti miestai
    for (let i = 0; i < addedCities.length; i++) {
        const weather = await getWeather(addedCities[i]);
        const forecast = getForecast(weather.forecastTimestamps);

        if (forecast) {
            const card = createCard(weather.place, forecast, true);
            addedContainer.appendChild(card);
        }
    }
}


// Pridedame miestą
addButton.addEventListener("click", function() {
    const name = cityInput.value.trim().toLowerCase();

    if (name === "") {
        alert("Įveskite miesto pavadinimą!");
        return;
    }

    let city = null;

    for (let i = 0; i < places.length; i++) {
        if (places[i].name.toLowerCase() === name) {
            city = places[i];
            break;
        }
    }

    if (city === null) {
        alert("Tokio miesto nėra!");
        return;
    }

    if (mainCities.includes(city.code) ||
        addedCities.includes(city.code)) {
        alert("Šis miestas jau pridėtas!");
        return;
    }

    addedCities.push(city.code);

    localStorage.setItem(
        "savedCities",
        JSON.stringify(addedCities)
    );

    cityInput.value = "";

    showCities();
});


// Keičiame dieną
daySelect.addEventListener("change", showCities);


// Paleidžiame programą
getPlaces();