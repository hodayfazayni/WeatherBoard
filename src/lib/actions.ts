"use server";

const API_KEY = process.env.API_KEY;
const BASE_URL = 'https://dataservice.accuweather.com';

const NEW_YORK_KEY = '349727';

export async function getWeatherForNewYork() {
  try {
    const res = await fetch(
      `${BASE_URL}/currentconditions/v1/${NEW_YORK_KEY}?apikey=${API_KEY}&language=en`
    );
    if (!res.ok) throw new Error('Failed to fetch current weather');
    
    const data = await res.json();
    return {
      cityName: 'New York',
      weather: data[0]
    };
  } catch (error) {
    console.error(error);
    return null;
  }
}

export async function getForecastForNewYork() {
  try {
    const res = await fetch(
      `${BASE_URL}/forecasts/v1/daily/5day/${NEW_YORK_KEY}?apikey=${API_KEY}&language=en&metric=true`
    );
    if (!res.ok) throw new Error('Failed to fetch forecast');
    
    const data = await res.json();
    return {
      cityName: 'New York',
      forecast: data.DailyForecasts 
    };
  } catch (error) {
    console.error(error);
    return null;
  }
}

export async function getHourlyForecastForNewYork() {
  try {
    const res = await fetch(
      `${BASE_URL}/forecasts/v1/hourly/12hour/${NEW_YORK_KEY}?apikey=${API_KEY}&language=en&metric=true`
    );
    if (!res.ok) throw new Error('Failed to fetch hourly forecast');
    
    const data = await res.json();
    return {
      cityName: 'New York',
      hourlyForecast: data 
    };
  } catch (error) {
    console.error(error);
    return null;
  }
}