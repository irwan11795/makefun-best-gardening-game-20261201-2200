// GOLDENROW FARM — content tables: 24 crops, 12 pests (each with a named counter),
// 20 builds, 36 recipes. Crop fields: id, name, season, days to ready, seed cost,
// sell price, yield (units per harvest), dot colour for the HUD.
export const CROPS = [
  // Spring (6)
  { id: 'peas', name: 'Peas', season: 0, days: 3, cost: 2, sell: 8, yield: 3, color: '#7ec850' },
  { id: 'lettuce', name: 'Lettuce', season: 0, days: 2, cost: 2, sell: 7, yield: 2, color: '#9ed67a' },
  { id: 'radish', name: 'Radish', season: 0, days: 2, cost: 1, sell: 6, yield: 2, color: '#e25b7a' },
  { id: 'strawberry', name: 'Strawberry', season: 0, days: 4, cost: 4, sell: 14, yield: 2, color: '#e83a5f' },
  { id: 'carrot', name: 'Carrot', season: 0, days: 3, cost: 2, sell: 9, yield: 3, color: '#f08a24' },
  { id: 'herb', name: 'Herb', season: 0, days: 2, cost: 2, sell: 8, yield: 2, color: '#4da34d' },
  // Summer (6)
  { id: 'tomato', name: 'Tomato', season: 1, days: 3, cost: 3, sell: 12, yield: 3, color: '#e23b2e' },
  { id: 'corn', name: 'Corn', season: 1, days: 4, cost: 3, sell: 13, yield: 3, color: '#f2c531' },
  { id: 'sunflower', name: 'Sunflower', season: 1, days: 3, cost: 2, sell: 10, yield: 2, color: '#f2b705' },
  { id: 'pepper', name: 'Pepper', season: 1, days: 3, cost: 3, sell: 12, yield: 2, color: '#c94f2e' },
  { id: 'cucumber', name: 'Cucumber', season: 1, days: 3, cost: 2, sell: 11, yield: 3, color: '#5da24a' },
  { id: 'melon', name: 'Melon', season: 1, days: 5, cost: 5, sell: 20, yield: 2, color: '#7ec850' },
  // Autumn (6)
  { id: 'pumpkin', name: 'Pumpkin', season: 2, days: 5, cost: 4, sell: 18, yield: 2, color: '#e07b39' },
  { id: 'squash', name: 'Squash', season: 2, days: 4, cost: 3, sell: 14, yield: 2, color: '#e8a33d' },
  { id: 'apple', name: 'Apple', season: 2, days: 4, cost: 4, sell: 16, yield: 3, color: '#d42a2a' },
  { id: 'beet', name: 'Beet', season: 2, days: 3, cost: 2, sell: 10, yield: 2, color: '#8e2f5c' },
  { id: 'kale', name: 'Kale', season: 2, days: 3, cost: 2, sell: 11, yield: 2, color: '#3f7d3a' },
  { id: 'onion', name: 'Onion', season: 2, days: 3, cost: 2, sell: 9, yield: 3, color: '#e8dcc0' },
  // Winter — greenhouse (6)
  { id: 'leek', name: 'Leek', season: 3, days: 3, cost: 2, sell: 10, yield: 2, color: '#a8c686' },
  { id: 'moonbloom', name: 'Moonbloom', season: 3, days: 4, cost: 6, sell: 30, yield: 2, color: '#7fb2ff', moon: true },
  { id: 'winterherb', name: 'Winter Herb', season: 3, days: 2, cost: 2, sell: 8, yield: 2, color: '#6a9a7a' },
  { id: 'cabbage', name: 'Cabbage', season: 3, days: 3, cost: 2, sell: 11, yield: 2, color: '#9ed67a' },
  { id: 'garlic', name: 'Garlic', season: 3, days: 3, cost: 2, sell: 10, yield: 2, color: '#f2ead8' },
  { id: 'turnip', name: 'Turnip', season: 3, days: 3, cost: 2, sell: 9, yield: 3, color: '#d8c8f0' },
];

// Pests: id, name, counter (named), counter cost, status line, distance (m).
export const PESTS = [
  { id: 'crows', name: 'CROW FLOCK', counter: 'SCARECROW', cost: 20, status: 'CIRCLING THE BEDS', dist: 12 },
  { id: 'aphids', name: 'APHID SWARM', counter: 'LADYBUGS', cost: 8, status: 'SPREADING', dist: 4 },
  { id: 'mole', name: 'MOLE "DIGGS"', counter: 'CAT BISCUIT', cost: 15, status: 'DIGGING 3 m', dist: 3 },
  { id: 'slugs', name: 'SLUGS', counter: 'WOOD ASH', cost: 5, status: 'ON THE LETTUCE', dist: 2 },
  { id: 'moths', name: 'NIGHT MOTHS', counter: 'LANTERN', cost: 12, status: 'DRAWN TO THE GLOW', dist: 6 },
  { id: 'rabbits', name: 'RABBITS', counter: 'FENCE', cost: 18, status: 'NIBBLING THE EDGE', dist: 9 },
  { id: 'deer', name: 'DEER', counter: 'DOG "RUSTY"', cost: 25, status: 'AT THE ORCHARD', dist: 20 },
  { id: 'cutworms', name: 'CUTWORMS', counter: 'COMPOST TEA', cost: 6, status: 'UNDER THE SOIL', dist: 1 },
  { id: 'mildew', name: 'MILDEW', counter: 'SUN + PRUNE', cost: 4, status: 'ON THE LEAVES', dist: 2 },
  { id: 'drought', name: 'DROUGHT', counter: 'RAIN BARREL', cost: 10, status: 'BARREL RUNNING LOW', dist: 0 },
  { id: 'frost', name: 'FROST', counter: 'GREENHOUSE', cost: 30, status: 'TONIGHT −4°C', dist: 0 },
  { id: 'snails', name: 'SNAIL CREW', counter: 'BEER TRAP', cost: 7, status: 'SLOW BUT STEADY', dist: 5 },
];

// Builds: id, name, cost, effect (plain text; a few have real mechanics in world.js).
export const BUILDS = [
  { id: 'scarecrow', name: 'Scarecrow', cost: 20, effect: 'Crows never land again' },
  { id: 'rainbarrel', name: 'Rain Barrel', cost: 25, effect: '+20 max water, rain fills +10' },
  { id: 'greenhouse', name: 'Greenhouse', cost: 60, effect: 'Frost never bites; winter crops +1 yield' },
  { id: 'lantern', name: 'Lantern', cost: 12, effect: 'Night moths stay away' },
  { id: 'cat', name: 'Cat "Biscuit"', cost: 15, effect: 'Mole Diggs moves out for good' },
  { id: 'dog', name: 'Dog "Rusty"', cost: 25, effect: 'Deer keep their distance' },
  { id: 'beehive', name: 'Beehive', cost: 30, effect: '+2c every morning from honey' },
  { id: 'fence', name: 'Fence', cost: 18, effect: 'Rabbits bounce off' },
  { id: 'compostbin', name: 'Compost Bin', cost: 10, effect: '+2 compost every morning' },
  { id: 'ashbin', name: 'Wood Ash Bin', cost: 5, effect: 'Slugs turn back' },
  { id: 'ladybugs', name: 'Ladybug House', cost: 8, effect: 'Aphids get eaten on sight' },
  { id: 'irrigation', name: 'Irrigation', cost: 40, effect: 'Auto-waters 2 beds each dawn' },
  { id: 'coldframe', name: 'Cold Frame', cost: 22, effect: 'Winter crops grow 1 day faster' },
  { id: 'toolshed', name: 'Tool Shed', cost: 35, effect: '+2 energy every morning' },
  { id: 'coop', name: 'Chicken Coop', cost: 28, effect: '+3c every morning from eggs' },
  { id: 'goatpen', name: 'Goat Pen', cost: 32, effect: '+3c every morning from milk' },
  { id: 'seedlibrary', name: 'Seed Library', cost: 20, effect: 'Seeds cost 1c less' },
  { id: 'marketstall', name: 'Market Stall', cost: 45, effect: 'Harvests sell for +25%' },
  { id: 'windmill', name: 'Windmill', cost: 50, effect: '+4c every morning' },
  { id: 'well', name: 'Well', cost: 38, effect: '+15 water every morning' },
];

// Recipes: [name, [[cropId, qty], ...], sell price]. Cooked food sells for more than raw.
export const RECIPES = [
  ['Pea Soup', [['peas', 2]], 24],
  ['Garden Salad', [['lettuce', 2], ['radish', 1]], 26],
  ['Strawberry Jam', [['strawberry', 2]], 32],
  ['Carrot Cake', [['carrot', 2]], 30],
  ['Herb Tea', [['herb', 2]], 22],
  ['Spring Rolls', [['peas', 1], ['lettuce', 1], ['carrot', 1]], 28],
  ['Tomato Soup', [['tomato', 2]], 30],
  ['Cornbread', [['corn', 2]], 30],
  ['Sunflower Oil', [['sunflower', 2]], 28],
  ['Stuffed Pepper', [['pepper', 2]], 32],
  ['Cucumber Pickles', [['cucumber', 2]], 28],
  ['Melon Sorbet', [['melon', 1]], 34],
  ['Pumpkin Pie', [['pumpkin', 2]], 46],
  ['Roast Squash', [['squash', 2]], 34],
  ['Apple Jam', [['apple', 2]], 38],
  ['Beet Salad', [['beet', 2]], 26],
  ['Kale Chips', [['kale', 2]], 28],
  ['Onion Soup', [['onion', 2]], 26],
  ['Leek Soup', [['leek', 2]], 28],
  ['Moonbloom Tea', [['moonbloom', 1]], 60],
  ['Winter Stew', [['cabbage', 1], ['turnip', 1], ['leek', 1]], 40],
  ['Garlic Bread', [['garlic', 2]], 28],
  ['Cabbage Rolls', [['cabbage', 2]], 30],
  ['Pickled Turnip', [['turnip', 2]], 24],
  ['Farm Feast', [['tomato', 1], ['corn', 1], ['pumpkin', 1]], 52],
  ['Harvest Platter', [['carrot', 1], ['beet', 1], ['kale', 1]], 40],
  ['Berry Tart', [['strawberry', 2], ['apple', 1]], 48],
  ['Golden Curry', [['pumpkin', 1], ['carrot', 1], ['onion', 1]], 44],
  ['Garden Pie', [['peas', 1], ['corn', 1], ['squash', 1]], 42],
  ['Moonlight Salad', [['moonbloom', 1], ['lettuce', 1]], 58],
  ['Roast Dinner', [['turnip', 1], ['cabbage', 1], ['carrot', 1]], 38],
  ['Herb Roast', [['herb', 2], ['garlic', 1]], 36],
  ['Sweet Jam Duo', [['strawberry', 1], ['apple', 1]], 40],
  ['Spiced Soup', [['pepper', 1], ['onion', 1], ['garlic', 1]], 38],
  ['Farm Breakfast', [['leek', 1], ['herb', 1], ['radish', 1]], 32],
  ['Festival Cake', [['pumpkin', 1], ['strawberry', 1], ['melon', 1]], 62],
];

export function cropById(id) {
  return CROPS.find((c) => c.id === id);
}
export function pestById(id) {
  return PESTS.find((p) => p.id === id);
}
export function buildById(id) {
  return BUILDS.find((b) => b.id === id);
}
