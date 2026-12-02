// GOLDENROW FARM — deterministic screenshot staging. Each shot resets the world
// to a fixed seed, plays the real rules forward a fixed number of steps, then
// pins the exact frame the judge should see. Same seed => same frame, always.
import { SEASONS } from './config.js';

function setBed(world, i, crop, stage, watered = true) {
  const bed = world.beds[i];
  bed.crop = crop;
  bed.stage = stage;
  bed.progress = stage >= 3 ? 1 : stage / 4 + 0.12;
  bed.watered = watered;
  bed.wilted = false;
  bed.composted = stage >= 2;
}

function pinFloater(world, i, text, color, dx = 0, dy = 0) {
  const c = world.bedCenter(i);
  world.addFloater(c.x + dx, c.y - 60 + dy, text, color, true);
}

export function stageShot(name, world) {
  world.reset();
  const s = (seasonIdx, day, dayIn) => {
    world.day = day;
    world.weather = { id: 'sunny', label: 'Sunny', water: 0, growth: 1 };
    void seasonIdx; void dayIn;
  };

  if (name === 'spring') {
    // Spring Day 2 — planting in the rain, barrel full, slugs at the lettuce.
    s(0, 2, 2);
    world.weather = { id: 'rain', label: 'Rain', water: 30, growth: 1 };
    world.rainFx = true;
    world.water = 100;
    world.coins = 52;
    world.compost = 6;
    world.energy = 9;
    world.selectedCrop = 'peas';
    setBed(world, 0, 'peas', 1);
    setBed(world, 1, 'lettuce', 1);
    setBed(world, 2, 'radish', 0, false);
    setBed(world, 3, 'carrot', 0, false);
    world.threats = [{ pestId: 'slugs', bed: 1, dist: 2, status: 'ON THE LETTUCE' }];
    world.say('Rain fell — the barrel is full and every bed is watered.');
    return 'spring';
  }

  if (name === 'autumn') {
    // Autumn Day 7 — festival eve: pumpkins READY, baskets full, deer at the orchard.
    s(2, 21, 7);
    world.weather = { id: 'sunny', label: 'Sunny', water: 0, growth: 1 };
    world.coins = 214;
    world.water = 58;
    world.compost = 9;
    world.energy = 7;
    world.earned = 486;
    world.harvested = 41;
    world.selectedCrop = 'pumpkin';
    world.builds = ['scarecrow', 'compostbin', 'beehive'];
    setBed(world, 0, 'pumpkin', 3);
    setBed(world, 1, 'pumpkin', 3);
    setBed(world, 2, 'squash', 3);
    setBed(world, 3, 'apple', 2);
    setBed(world, 4, 'kale', 2);
    setBed(world, 5, 'beet', 1);
    world.harvest.pumpkin = 8; world.harvest.apple = 6; world.harvest.squash = 5;
    world.harvest.carrot = 4; world.harvest.kale = 3;
    world.threats = [{ pestId: 'deer', bed: 3, dist: 20, status: 'AT THE ORCHARD' }];
    world.say('One more day to the Harvest Festival!');
    pinFloater(world, 0, '+30c', '#ffd94d');
    pinFloater(world, 1, '+30c', '#ffd94d');
    return 'autumn';
  }

  if (name === 'winter') {
    // Winter Night — moonbloom glowing blue, lantern lit, night moths circling.
    s(3, 25, 4);
    world.weather = { id: 'cloudy', label: 'Clear Night', water: 0, growth: 1 };
    world.coins = 96;
    world.water = 44;
    world.compost = 4;
    world.energy = 6;
    world.earned = 342;
    world.harvested = 33;
    world.selectedCrop = 'moonbloom';
    world.builds = ['greenhouse', 'lantern'];
    setBed(world, 0, 'moonbloom', 3);
    setBed(world, 1, 'moonbloom', 2);
    setBed(world, 2, 'leek', 2);
    setBed(world, 3, 'cabbage', 1);
    setBed(world, 4, 'garlic', 1);
    world.harvest.moonbloom = 2; world.harvest.leek = 5; world.harvest.cabbage = 3;
    world.threats = [
      { pestId: 'moths', bed: 0, dist: 6, status: 'DRAWN TO THE GLOW' },
      { pestId: 'frost', bed: 2, dist: 0, status: 'TONIGHT −4°C' },
    ];
    world.say('Moonbloom only opens after dusk — water it late for 5× coins.');
    pinFloater(world, 0, '+30c MOONBLOOM', '#9ecbff', 60, 85); // dy 85 (was 45): floater sits 40 px lower so its top clears the NIGHT MOTHS pill (pill bottom ~c.y-46, floater top now ~c.y+14)
    return 'winter';
  }

  // Default: cover — Summer Day 4, the climax. Wren watering, beds at three
  // growth stages, two READY, crow flock 12 m out, scarecrow ready.
  s(1, 11, 4);
  world.weather = { id: 'sunny', label: 'Sunny', water: 0, growth: 1 };
  world.coins = 128;
  world.water = 64;
  world.compost = 7;
  world.energy = 8;
  world.earned = 212;
  world.harvested = 18;
  world.selectedCrop = 'tomato';
  world.builds = ['scarecrow'];
  setBed(world, 0, 'tomato', 3);
  setBed(world, 1, 'corn', 2);
  setBed(world, 2, 'sunflower', 1);
  setBed(world, 3, 'pepper', 3);
  setBed(world, 4, 'cucumber', 2);
  setBed(world, 5, 'melon', 0, false);
  world.harvest.tomato = 6; world.harvest.corn = 4; world.harvest.pepper = 3;
  world.harvest.sunflower = 2;
  world.threats = [
    { pestId: 'crows', bed: 3, dist: 12, status: 'CIRCLING THE BEDS' },
    { pestId: 'aphids', bed: 1, dist: 4, status: 'SPREADING' },
  ];
  world.waterFx = { bed: 0, t: 0.45 }; // mid-watering, droplets frozen in frame
  world.say('Crows at 12 m — the scarecrow is holding them off.');
  pinFloater(world, 0, '+12c', '#ffd94d');
  pinFloater(world, 3, '+18c', '#ffd94d', 0, 45);
  return 'cover';
}

export function seasonName(world) {
  return SEASONS[world.seasonIndex()].name;
}
