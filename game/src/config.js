// GOLDENROW FARM — static configuration: stage size, seasons, bed hit-boxes.
// Bed quads follow the raised-bed rows in the four season photos (same farm, same
// angle): six diagonal strips in the centre of the frame, slanting up-right.
// Each quad: [top-left, top-right, bottom-right, bottom-left] in 1280x720 space.
export const W = 1280;
export const H = 720;
export const TOTAL_DAYS = 28;
export const DAYS_PER_SEASON = 7;

export const SEASONS = [
  { id: 'spring', name: 'Spring', color: '#7ec850', photo: 'spring.jpg', temp: '14°C' },
  { id: 'summer', name: 'Summer', color: '#f2b705', photo: 'summer.jpg', temp: '24°C' },
  { id: 'autumn', name: 'Autumn', color: '#e07b39', photo: 'autumn.jpg', temp: '16°C' },
  { id: 'winter', name: 'Winter', color: '#7fb2e5', photo: 'winter.jpg', temp: '-2°C' },
];

export const WEATHERS = [
  { id: 'sunny', label: 'Sunny', water: 0, growth: 1 },
  { id: 'cloudy', label: 'Cloudy', water: 0, growth: 1 },
  { id: 'rain', label: 'Rain', water: 30, growth: 1 },
  { id: 'heatwave', label: 'Heatwave', water: -15, growth: 0.5 },
  { id: 'storm', label: 'Storm', water: 20, growth: 0.5 },
];

export const BEDS = [
  { quad: [[245, 400], [325, 388], [250, 555], [155, 575]] },
  { quad: [[360, 395], [440, 382], [365, 555], [270, 575]] },
  { quad: [[475, 390], [555, 378], [480, 555], [385, 575]] },
  { quad: [[590, 385], [670, 372], [595, 555], [500, 575]] },
  { quad: [[705, 380], [785, 368], [710, 550], [615, 570]] },
  { quad: [[820, 375], [900, 362], [825, 545], [730, 565]] },
];

export const STAGES = ['SEED', 'SPROUT', 'GROWING', 'READY'];
export const WATER_COST = 5;
export const MAX_WATER = 100;
export const MAX_ENERGY = 10;
