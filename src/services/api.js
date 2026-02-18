
const BASE_URL = 'https://api.open-meteo.com/v1';
const GEO_URL = 'https://geocoding-api.open-meteo.com/v1';

export const fetchWeather = async (latitude, longitude) => {
  try {
    const response = await fetch(
      `${BASE_URL}/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true`
    );
    if (!response.ok) throw new Error('Weather fetch failed');
    return await response.json();
  } catch (error) {
    console.error('Error fetching weather:', error);
    throw error;
  }
};

export const searchCities = async (query) => {
  try {
    if (!query || query.length < 2) return [];
    const response = await fetch(
      `${GEO_URL}/search?name=${encodeURIComponent(query)}&count=5&language=en&format=json`
    );
    if (!response.ok) throw new Error('City search failed');
    const data = await response.json();
    return data.results || []; // Open-Meteo returns { results: [] }
  } catch (error) {
    console.error('Error searching cities:', error);
    throw error;
  }
};
