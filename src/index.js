const apiKey = "G45C4J7RXW7U79JHDD4QLNLD7";
const location = "London"; // You can use city,state or lat,long
let unitGroup = "us"; // or "metric"
const include = "current"; // use "days,current" if you want daily history/forecast too
import "./style.css";

const searchBar = document.getElementById("search-input");
const temp_display = document.getElementById("temp-display");
const humidity_display = document.getElementById("hummidity-display");
const conditions_display = document.getElementById("conditions-display");
const city_display = document.getElementById("city-display");
const max_display = document.getElementById("max-display");
const min_display = document.getElementById("min-display");
const art_display = document.getElementById("art-slot");
const art_title = document.getElementById("art-title");
console.log(art_title);
const art_discription = document.getElementById("art-discription");
await changeWeatherDisplay();

document.getElementById("change-unit").addEventListener(`click`, function () {
  if (unitGroup === `us`) {
    unitGroup = `metric`;
  } else if (unitGroup === `metric`) {
    unitGroup = `us`;
  }
});

document.getElementById("Submit").addEventListener("click", async (e) => {
  e.preventDefault();
  await changeWeatherDisplay();
});

async function changeWeatherDisplay() {
  try {
    let location = searchBar.value.trim();
    if (!location) {
      location = "houston";
    }

    const locationData = await weatherData(location);

    city_display.textContent = location;
    conditions_display.textContent = locationData.getConditions();
    getArtAPI(locationData.getConditions());

    humidity_display.textContent = `Hummidity: ${locationData.getHumidity()}`;
    if (unitGroup === `us`) {
      temp_display.innerHTML = `<h1 id="temp-display">${locationData.getTemperature()}&degF</h1>`;
    } else {
      temp_display.innerHTML = `<h1 id="temp-display">${locationData.getTemperature()}&degC</h1>`;
    }
    max_display.textContent = `Max: ${locationData.getFeelsLikeMax()}`;
    min_display.textContent = `Windspeed: ${locationData.getFeelsLikeMin()}`;

    console.log("done");
    console.log(locationData.raw);
  } catch (err) {
    console.error(err);
  }
}

async function weatherData(location) {
  const url = `https://weather.visualcrossing.com/VisualCrossingWebServices/rest/services/timeline/${encodeURIComponent(
    location
  )}?unitGroup=${unitGroup}&include=${include}&key=${apiKey}&contentType=json`;

  const resp = await fetch(url);
  if (!resp.ok) {
    console.log(resp.status);
    if (resp.status == `400` || resp.status == `404`) {
      alert(`Invalid location entered, try again (status: ${resp.status})`);
    } else if (resp.status == `429`) {
      alert(`Out of request today, sorry! (status: ${resp.status})`);
    } else {
      alert(`Invalid location or server error (status: ${resp.status})`);
    }
    return { error: true };
  }
  const data = await resp.json();

  function getConditions() {
    return data.currentConditions?.conditions ?? null;
  }
  function getHumidity() {
    return data.currentConditions?.humidity ?? null;
  }
  function getTemperature() {
    return data.currentConditions?.temp ?? null;
  }
  function getConditionsOnDate(targetDate) {
    const day = data.days?.find((d) => d.datetime === targetDate);
    return day ? day.conditions : null;
  }
  function getFeelsLikeMax(targetDate) {
    return data.currentConditions?.feelslike;
  }
  function getFeelsLikeMin(targetDate) {
    return data.currentConditions?.windspeed;
  }

  return {
    error: false,
    getConditions,
    getHumidity,
    getTemperature,
    getConditionsOnDate,
    getFeelsLikeMax,
    getFeelsLikeMin,

    raw: data,
  };
}

async function getArtAPI(term) {
  const url = `https://api.artic.edu/api/v1/artworks/search?q=${term}&query[term][is_public_domain]=true&fields=id,title,image_id`;

  const resp = await fetch(url);
  if (!resp.ok) {
    console.log(resp.status);
    if (resp.status == `400` || resp.status == `404`) {
      alert(`Invalid location entered, try again (status: ${resp.status})`);
    } else if (resp.status == `429`) {
      alert(`Out of request today, sorry! (status: ${resp.status})`);
    } else {
      alert(`Invalid location or server error (status: ${resp.status})`);
    }
    return { error: true };
  }
  const data = await resp.json();
  console.log(data.data);
  let randomNum = Math.floor(Math.random() * 5) + 1;
  let attempts = 0;
  while (attempts < 25 && !isWeatherArt(data.data[randomNum]?.title || "")) {
    randomNum = Math.floor(Math.random() * data.data.length);
    attempts++;
    if (attempts === 24) {
      randomNum = 0;
      attempts = 27;
    }
  }
  art_display.src = `https://www.artic.edu/iiif/2/${data.data[randomNum].image_id}/full/843,/0/default.jpg`;
  art_title.textContent = `${data.data[randomNum].title}`;
}

function isWeatherArt(string) {
  const weatherTerms = [
    // General sky conditions
    "clear",
    "sunny",
    "partly cloudy",
    "cloudy",
    "overcast",
    "mostly cloudy",
    "fog",
    "mist",
    "haze",
    "smoke",

    // Precipitation
    "rain",
    "light rain",
    "heavy rain",
    "drizzle",
    "showers",
    "thunderstorm",
    "snow",
    "light snow",
    "heavy snow",
    "flurries",
    "sleet",
    "hail",
    "freezing rain",

    // Severe weather
    "blizzard",
    "tornado",
    "hurricane",
    "tropical storm",
    "storm",
    "windstorm",

    // Wind conditions
    "windy",
    "breezy",
    "gusty",
    "calm",

    // Temperature descriptors
    "hot",
    "warm",
    "mild",
    "cool",
    "cold",
    "freezing",
    "chilly",

    // Atmospheric phenomena
    "lightning",
    "thunder",
    "rainbow",
    "ice pellets",
  ];
  let test = string.toLowerCase();
  return weatherTerms.some((term) => test.includes(term));
}
