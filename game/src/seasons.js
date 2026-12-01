// HARVEST VALE — seasons, calendar and weather.
// Four seasons of 28 days each; the calendar mini-panel shows all 28 days
// and the current day, so the season is always visible on screen.
export const SEASONS = [
  { name: 'Spring', short: 'SPR', ground: '#79c94f', grass: '#8fd45f', sky: '#a8dcf0', leaf: '#4c9a3f', accent: '#ff8fb3' },
  { name: 'Summer', short: 'SUM', ground: '#8fce4d', grass: '#a5d84f', sky: '#ffe9a8', leaf: '#2f7d32', accent: '#ffb703' },
  { name: 'Autumn', short: 'AUT', ground: '#c98f4a', grass: '#d9a55c', sky: '#ffd9a0', leaf: '#b3541e', accent: '#e36414' },
  { name: 'Winter', short: 'WIN', ground: '#dfe9ee', grass: '#cfe0e8', sky: '#dfe9f5', leaf: '#7fa3b8', accent: '#7fb3d5' },
];

export const DAYS_PER_SEASON = 28;

export const WEATHER_LABEL = { sunny: 'Cerah', cloudy: 'Berawan', rain: 'Hujan' };

/** Roll the weather for a new day: rain waters every plot for free. */
export function rollWeather(rng) {
  const r = rng();
  if (r < 0.22) return 'rain';
  if (r < 0.38) return 'cloudy';
  return 'sunny';
}

/** Season index (0-3) from an absolute day counter starting at 0. */
export function seasonOf(absDay) {
  return Math.floor(absDay / DAYS_PER_SEASON) % 4;
}

/** Day of the season, 1-28, from an absolute day counter starting at 0. */
export function dayOfSeason(absDay) {
  return (absDay % DAYS_PER_SEASON) + 1;
}

/** Absolute day counter for a season index and a day-of-season. */
export function absDay(seasonIdx, day) {
  return seasonIdx * DAYS_PER_SEASON + (day - 1);
}
