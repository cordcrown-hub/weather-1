export interface WeatherCondition {
  text: string;
  icon: string;
  code: number;
}

export interface WeatherLocation {
  name: string;
  region: string;
  country: string;
  lat: number;
  lon: number;
  tz_id: string;
  localtime: string;
}

export interface CurrentWeather {
  temp_c: number;
  is_day: number;
  condition: WeatherCondition;
  wind_kph: number;
  wind_dir: string;
  humidity: number;
  feelslike_c: number;
  uv: number;
  vis_km: number;
  precip_mm: number;
}

export interface HourlyForecast {
  time_epoch: number;
  time: string;
  temp_c: number;
  condition: WeatherCondition;
  wind_kph: number;
  humidity: number;
  chance_of_rain: number;
}

export interface ForecastDayInfo {
  maxtemp_c: number;
  mintemp_c: number;
  avgtemp_c: number;
  daily_chance_of_rain: number;
  condition: WeatherCondition;
}

export interface ForecastDay {
  date: string;
  day: {
    maxtemp_c: number;
    mintemp_c: number;
    avgtemp_c: number;
    daily_chance_of_rain: number;
    condition: {
      text: string;
      icon: string;
    };
  };
  hour: HourlyForecast[];
}

export interface WeatherForecast {
  forecastday: ForecastDay[];
}

export interface WeatherResponse {
  isDemo: boolean;
  apiError?: string;
  location: WeatherLocation;
  current: CurrentWeather;
  forecast: WeatherForecast;
}

export interface SearchSuggestion {
  name: string;
  region: string;
  country: string;
}
