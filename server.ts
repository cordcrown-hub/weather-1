import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Mock weather conditions helper
const WEATHER_CONDITIONS = [
  { text: "맑음", icon: "//cdn.weatherapi.com/weather/64x64/day/113.png", code: 1000 },
  { text: "구름 조금", icon: "//cdn.weatherapi.com/weather/64x64/day/116.png", code: 1003 },
  { text: "흐림", icon: "//cdn.weatherapi.com/weather/64x64/day/122.png", code: 1009 },
  { text: "흐린 후 비", icon: "//cdn.weatherapi.com/weather/64x64/day/176.png", code: 1063 },
  { text: "소나기", icon: "//cdn.weatherapi.com/weather/64x64/day/353.png", code: 1183 },
  { text: "천둥번개", icon: "//cdn.weatherapi.com/weather/64x64/day/389.png", code: 1276 },
];

// Deterministic mock helper based on a query string
function getDeterministicWeather(city: string, dayOffset = 0) {
  let hash = 0;
  const combinedStr = `${city}-${dayOffset}`;
  for (let i = 0; i < combinedStr.length; i++) {
    hash = combinedStr.charCodeAt(i) + ((hash << 5) - hash);
  }
  hash = Math.abs(hash);

  const conditionIdx = hash % WEATHER_CONDITIONS.length;
  const condition = WEATHER_CONDITIONS[conditionIdx];

  // Temperatures based on season/offset (July average around 22-30C)
  const baseTemp = 24 + (hash % 8) - 4; // 20C to 28C
  const tempOffset = dayOffset * (1 - (hash % 3)); // slight variation
  const currentTemp = baseTemp + tempOffset;
  const maxTemp = currentTemp + 3 + (hash % 3);
  const minTemp = currentTemp - 4 - (hash % 3);

  const humidity = 60 + (hash % 31); // 60% to 90%
  const windKph = 5 + (hash % 16); // 5 to 20 kph
  const uv = 3 + (hash % 6); // 3 to 8
  const chanceOfRain = condition.text.includes("비") || condition.text.includes("소나기") || condition.text.includes("천둥") ? 60 + (hash % 31) : hash % 30;

  return {
    temp: Math.round(currentTemp * 10) / 10,
    maxTemp: Math.round(maxTemp * 10) / 10,
    minTemp: Math.round(minTemp * 10) / 10,
    condition,
    humidity,
    windKph,
    uv,
    chanceOfRain,
  };
}

// Generate complete 3-day forecast mock data
function generateMockWeatherData(query: string) {
  // Normalize query name
  let cityName = query.trim();
  let krName = cityName;
  let enName = cityName;

  // Simple translations for major cities
  const cityMap: Record<string, { kr: string; en: string; region: string }> = {
    seoul: { kr: "서울", en: "Seoul", region: "Seoul" },
    서울: { kr: "서울", en: "Seoul", region: "Seoul" },
    busan: { kr: "부산", en: "Busan", region: "Busan" },
    부산: { kr: "부산", en: "Busan", region: "Busan" },
    incheon: { kr: "인천", en: "Incheon", region: "Incheon" },
    인천: { kr: "인천", en: "Incheon", region: "Incheon" },
    daegu: { kr: "대구", en: "Daegu", region: "Daegu" },
    대구: { kr: "대구", en: "Daegu", region: "Daegu" },
    daejeon: { kr: "대전", en: "Daejeon", region: "Daejeon" },
    대전: { kr: "대전", en: "Daejeon", region: "Daejeon" },
    gwangju: { kr: "광주", en: "Gwangju", region: "Gwangju" },
    광주: { kr: "광주", en: "Gwangju", region: "Gwangju" },
    ulsan: { kr: "울산", en: "Ulsan", region: "Ulsan" },
    울산: { kr: "울산", en: "Ulsan", region: "Ulsan" },
    jeju: { kr: "제주", en: "Jeju", region: "Jeju" },
    제주: { kr: "제주", en: "Jeju", region: "Jeju" },
  };

  const normalized = cityName.toLowerCase();
  if (cityMap[normalized]) {
    krName = cityMap[normalized].kr;
    enName = cityMap[normalized].en;
  } else if (/^[a-zA-Z\s,]+$/.test(cityName)) {
    // English input
    enName = cityName;
    krName = cityName;
  } else {
    // Korean input
    krName = cityName;
    enName = cityName;
  }

  const todayData = getDeterministicWeather(enName, 0);
  const tomorrowData = getDeterministicWeather(enName, 1);
  const dayAfterData = getDeterministicWeather(enName, 2);

  // Generate hourly data for today
  const hours = Array.from({ length: 24 }).map((_, h) => {
    // Generate diurnal temperature variation (cooler at night, warmer at 2-3 PM)
    const diurnalDiff = -6 * Math.cos(((h - 4) * Math.PI) / 12); // min at 4am, max at 4pm
    const hourTemp = Math.round((todayData.temp + diurnalDiff) * 10) / 10;
    
    // Condition varies slightly
    const hourHash = Math.abs(h + enName.length);
    const hourCondition = WEATHER_CONDITIONS[hourHash % 3]; // clear, cloudy, overcast
    
    return {
      time_epoch: Math.floor(Date.now() / 1000) - (3600 * 24) + (h * 3600),
      time: `2026-07-18 ${h.toString().padStart(2, "0")}:00`,
      temp_c: hourTemp,
      condition: {
        text: hourCondition.text,
        icon: hourCondition.icon,
        code: hourCondition.code,
      },
      wind_kph: Math.round((todayData.windKph + (hourHash % 5) - 2) * 10) / 10,
      humidity: Math.max(20, Math.min(100, todayData.humidity + (h % 10) - 5)),
      chance_of_rain: todayData.chanceOfRain,
    };
  });

  return {
    isDemo: true,
    location: {
      name: krName,
      region: cityMap[normalized]?.region || "지역",
      country: "South Korea",
      lat: 37.56,
      lon: 126.97,
      tz_id: "Asia/Seoul",
      localtime: "2026-07-18 18:00",
    },
    current: {
      temp_c: todayData.temp,
      is_day: 1,
      condition: {
        text: todayData.condition.text,
        icon: todayData.condition.icon,
        code: todayData.condition.code,
      },
      wind_kph: todayData.windKph,
      wind_dir: "WSW",
      humidity: todayData.humidity,
      feelslike_c: Math.round((todayData.temp + 1.2) * 10) / 10,
      uv: todayData.uv,
      vis_km: 10.0,
      precip_mm: todayData.chanceOfRain > 50 ? 2.5 : 0.0,
    },
    forecast: {
      forecastday: [
        {
          date: "오늘",
          day: {
            maxtemp_c: todayData.maxTemp,
            mintemp_c: todayData.minTemp,
            avgtemp_c: todayData.temp,
            daily_chance_of_rain: todayData.chanceOfRain,
            condition: {
              text: todayData.condition.text,
              icon: todayData.condition.icon,
            },
          },
          hour: hours,
        },
        {
          date: "내일",
          day: {
            maxtemp_c: tomorrowData.maxTemp,
            mintemp_c: tomorrowData.minTemp,
            avgtemp_c: tomorrowData.temp,
            daily_chance_of_rain: tomorrowData.chanceOfRain,
            condition: {
              text: tomorrowData.condition.text,
              icon: tomorrowData.condition.icon,
            },
          },
          hour: [],
        },
        {
          date: "모레",
          day: {
            maxtemp_c: dayAfterData.maxTemp,
            mintemp_c: dayAfterData.minTemp,
            avgtemp_c: dayAfterData.temp,
            daily_chance_of_rain: dayAfterData.chanceOfRain,
            condition: {
              text: dayAfterData.condition.text,
              icon: dayAfterData.condition.icon,
            },
          },
          hour: [],
        },
      ],
    },
  };
}

// API Routes
app.get("/api/weather", async (req, res) => {
  const query = (req.query.q as string) || "Seoul";
  const apiKey = process.env.WEATHER_API_KEY;

  if (!apiKey || apiKey === "MY_WEATHER_API_KEY" || apiKey.trim() === "") {
    // Return mock data with isDemo flag
    console.log(`[WEATHER API] Using mock data for query: "${query}" (API Key is not set)`);
    const mockData = generateMockWeatherData(query);
    return res.json(mockData);
  }

  try {
    const url = `http://api.weatherapi.com/v1/forecast.json?key=${apiKey}&q=${encodeURIComponent(query)}&days=3&aqi=no&alerts=no&lang=ko`;
    console.log(`[WEATHER API] Fetching real weather data for: "${query}"`);
    
    const response = await fetch(url);
    if (!response.ok) {
      const errText = await response.text();
      console.error(`[WEATHER API] API Error: ${response.status} - ${errText}`);
      
      // Fallback to mock on API errors so the user can still use the app
      const mockData = generateMockWeatherData(query);
      return res.json({ ...mockData, apiError: `WeatherAPI error: ${response.status}. Returned demo data.` });
    }

    const data = await response.json();
    return res.json({ ...data, isDemo: false });
  } catch (error: any) {
    console.error(`[WEATHER API] Network / Fetch error:`, error);
    // Fallback to mock on connection errors
    const mockData = generateMockWeatherData(query);
    return res.json({ ...mockData, apiError: `Network error: ${error.message}. Returned demo data.` });
  }
});

// Search suggestions autocomplete proxy
app.get("/api/weather/search", async (req, res) => {
  const query = (req.query.q as string) || "";
  if (!query.trim()) {
    return res.json([]);
  }

  const apiKey = process.env.WEATHER_API_KEY;
  if (!apiKey || apiKey === "MY_WEATHER_API_KEY" || apiKey.trim() === "") {
    // Mock suggestions for demo mode
    const popularCities = [
      { name: "Seoul", region: "Seoul", country: "South Korea" },
      { name: "Incheon", region: "Incheon", country: "South Korea" },
      { name: "Busan", region: "Busan", country: "South Korea" },
      { name: "Daegu", region: "Daegu", country: "South Korea" },
      { name: "Daejeon", region: "Daejeon", country: "South Korea" },
      { name: "Gwangju", region: "Gwangju", country: "South Korea" },
      { name: "Ulsan", region: "Ulsan", country: "South Korea" },
      { name: "Jeju", region: "Jeju", country: "South Korea" },
      { name: "New York", region: "New York", country: "United States" },
      { name: "London", region: "City of London", country: "United Kingdom" },
      { name: "Tokyo", region: "Tokyo", country: "Japan" },
      { name: "Paris", region: "Ile-de-France", country: "France" },
    ];
    
    const q = query.toLowerCase();
    const filtered = popularCities.filter(
      c => c.name.toLowerCase().includes(q) || 
           (c.name === "Seoul" && "서울".includes(q)) ||
           (c.name === "Busan" && "부산".includes(q)) ||
           (c.name === "Incheon" && "인천".includes(q)) ||
           (c.name === "Daegu" && "대구".includes(q)) ||
           (c.name === "Daejeon" && "대전".includes(q)) ||
           (c.name === "Gwangju" && "광주".includes(q)) ||
           (c.name === "Ulsan" && "울산".includes(q)) ||
           (c.name === "Jeju" && "제주".includes(q))
    );
    return res.json(filtered);
  }

  try {
    const url = `http://api.weatherapi.com/v1/search.json?key=${apiKey}&q=${encodeURIComponent(query)}`;
    const response = await fetch(url);
    if (!response.ok) {
      return res.json([]);
    }
    const data = await response.json();
    return res.json(data);
  } catch (e) {
    return res.json([]);
  }
});

// Setup Vite Dev Server / Static files serving
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
