function WeatherApp(apiKey){

this.apiKey = apiKey;

this.searchBtn = document.getElementById("searchBtn");
this.cityInput = document.getElementById("cityInput");
this.latInput = document.getElementById("latInput");
this.lonInput = document.getElementById("lonInput");

this.searchType = document.getElementById("searchType");
this.unitSelect = document.getElementById("unitSelect");

this.loading = document.getElementById("loading");
this.error = document.getElementById("error");

this.currentWeather = document.getElementById("currentWeather");
this.forecastContainer = document.getElementById("forecastContainer");

this.searchBtn.addEventListener(
"click",
this.handleSearch.bind(this)
);

this.cityInput.addEventListener(
"keypress",
function(e){
if(e.key === "Enter"){
this.handleSearch();
}
}.bind(this)
);

}

WeatherApp.prototype.handleSearch = function(){

const type = this.searchType.value;
const unit = this.unitSelect.value;

let query = "";

if(type === "city"){

const city = this.cityInput.value.trim();

if(city === ""){
this.showError("Enter city name");
return;
}

query = `q=${city}`;

}

else if(type === "zip"){

const zip = this.cityInput.value.trim();

if(zip === ""){
this.showError("Enter ZIP code");
return;
}

query = `zip=${zip}`;

}

else if(type === "coords"){

const lat = this.latInput.value.trim();
const lon = this.lonInput.value.trim();

if(lat === "" || lon === ""){
this.showError("Enter latitude and longitude");
return;
}

query = `lat=${lat}&lon=${lon}`;

}

this.fetchWeather(query,unit);

}

WeatherApp.prototype.fetchWeather = async function(query,unit){

this.clearUI();
this.loading.style.display = "block";

try{

const currentURL =
`https://api.openweathermap.org/data/2.5/weather?${query}&appid=${this.apiKey}&units=${unit}`;

const forecastURL =
`https://api.openweathermap.org/data/2.5/forecast?${query}&appid=${this.apiKey}&units=${unit}`;

const [currentRes,forecastRes] = await Promise.all([
fetch(currentURL),
fetch(forecastURL)
]);

if(!currentRes.ok || !forecastRes.ok){
throw new Error("Location not found");
}

const currentData = await currentRes.json();
const forecastData = await forecastRes.json();

this.displayCurrentWeather(currentData);
this.displayForecast(forecastData);

}
catch(error){

this.showError(error.message);

}
finally{

this.loading.style.display = "none";

}

}

WeatherApp.prototype.displayCurrentWeather = function(data){

const icon =
`https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;

this.currentWeather.innerHTML = `
<h2>${data.name}</h2>
<img src="${icon}">
<p>Temperature: ${data.main.temp}</p>
<p>${data.weather[0].description}</p>
<p>Humidity: ${data.main.humidity}%</p>
`;

}

WeatherApp.prototype.displayForecast = function(data){

this.forecastContainer.innerHTML = "";

const daily = data.list.filter(item =>
item.dt_txt.includes("12:00:00")
);

daily.slice(0,5).forEach(day=>{

const date = new Date(day.dt_txt)
.toDateString();

const icon =
`https://openweathermap.org/img/wn/${day.weather[0].icon}@2x.png`;

const card = document.createElement("div");
card.className = "forecast-card";

card.innerHTML = `
<h4>${date}</h4>
<img src="${icon}">
<p>${day.main.temp}</p>
<p>${day.weather[0].description}</p>
`;

this.forecastContainer.appendChild(card);

});

}

WeatherApp.prototype.showError = function(msg){

this.error.textContent = msg;

}

WeatherApp.prototype.clearUI = function(){

this.error.textContent="";
this.currentWeather.innerHTML="";
this.forecastContainer.innerHTML="";

}

const app = new WeatherApp("YOUR_API_KEY");