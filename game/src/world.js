// GOLDENROW FARM — world state and rules. Pure logic, no DOM: plant, water,
// compost, harvest, pests + named counters, weather, builds, recipes, NEXT DAY,
// and the Day-28 Harvest Festival grade. Deterministic under a fixed seed.
import { BEDS, SEASONS, TOTAL_DAYS, DAYS_PER_SEASON, WATER_COST, MAX_WATER, MAX_ENERGY, WEATHERS } from './config.js';
import { CROPS, PESTS, BUILDS, RECIPES, cropById, pestById, buildById } from './data.js';
import { mulberry32, pick, int } from './random.js';

export const EVENT_OVER = 1;

export class World {
  constructor(seed = 1) {
    this.seed = seed;
    this.reset();
  }

  reset() {
    this.rng = mulberry32(this.seed);
    this.day = 1;
    this.coins = 40;
    this.water = 70;
    this.compost = 5;
    this.energy = MAX_ENERGY;
    this.earned = 0; // coins earned from harvests + cooking (festival grade)
    this.harvested = 0; // total units harvested
    this.tool = 'seed'; // 'seed' | 'water' | 'compost'
    this.selectedCrop = 'tomato';
    this.beds = BEDS.map(() => ({ crop: null, stage: 0, progress: 0, watered: false, wilted: false, composted: false }));
    this.seeds = {}; // cropId -> count
    for (const c of CROPS) this.seeds[c.id] = 0;
    this.seeds.tomato = 6; this.seeds.corn = 4; this.seeds.sunflower = 4;
    this.seeds.peas = 4; this.seeds.lettuce = 4; this.seeds.carrot = 4;
    this.harvest = {}; // cropId -> units in the harvest basket
    for (const c of CROPS) this.harvest[c.id] = 0;
    this.builds = []; // owned build ids
    this.threats = []; // { pestId, bed, dist, status }
    this.floaters = []; // { x, y, text, color, fixed }
    this.log = [];
    this.weather = this.rollWeather();
    this.festival = false;
    this.grade = null;
    this.waterFx = null; // { bed, t } watering animation
    this.rainFx = this.weather.id === 'rain';
    this.hoverBed = -1;
    this.selectedBed = -1;
  }

  seasonIndex() { return Math.min(3, Math.floor((this.day - 1) / DAYS_PER_SEASON)); }
  season() { return SEASONS[this.seasonIndex()]; }
  dayInSeason() { return ((this.day - 1) % DAYS_PER_SEASON) + 1; }
  daysLeft() { return TOTAL_DAYS - this.day; }
  seasonCrops() { return CROPS.filter((c) => c.season === this.seasonIndex()); }
  hasBuild(id) { return this.builds.includes(id); }

  rollWeather() {
    const r = this.rng();
    if (r < 0.34) return WEATHERS[0]; // sunny
    if (r < 0.55) return WEATHERS[1]; // cloudy
    if (r < 0.78) return WEATHERS[2]; // rain
    if (r < 0.90) return WEATHERS[3]; // heatwave
    return WEATHERS[4]; // storm
  }

  say(msg) {
    this.log.unshift(msg);
    if (this.log.length > 4) this.log.pop();
  }

  addFloater(x, y, text, color = '#ffd94d', fixed = false) {
    this.floaters.push({ x, y, text, color, fixed, t: 0 });
    if (this.floaters.length > 8) this.floaters.shift();
  }

  bedCenter(i) {
    const q = BEDS[i].quad;
    return { x: (q[0][0] + q[1][0] + q[2][0] + q[3][0]) / 4, y: (q[0][1] + q[1][1] + q[2][1] + q[3][1]) / 4 };
  }

  // ---- actions ----
  plant(i) {
    const bed = this.beds[i];
    const crop = cropById(this.selectedCrop);
    if (!crop) return false;
    if (bed.crop) { this.say('Bed is already planted.'); return false; }
    if (crop.season !== this.seasonIndex()) { this.say(`${crop.name} is a ${SEASONS[crop.season].name} crop.`); return false; }
    if (this.seeds[crop.id] <= 0) { this.say(`No ${crop.name} seeds left — buy more.`); return false; }
    if (this.energy <= 0) { this.say('Wren is out of energy — NEXT DAY to rest.'); return false; }
    this.seeds[crop.id] -= 1;
    this.energy -= 1;
    bed.crop = crop.id;
    bed.stage = 0;
    bed.progress = 0;
    bed.watered = false;
    bed.wilted = false;
    bed.composted = false;
    const c = this.bedCenter(i);
    this.addFloater(c.x, c.y - 40, `${crop.name} planted`, '#bfe8a0');
    this.say(`Planted ${crop.name} in bed ${i + 1}.`);
    return true;
  }

  waterBed(i) {
    const bed = this.beds[i];
    if (!bed.crop) { this.say('Nothing to water in that bed.'); return false; }
    if (bed.watered) { this.say('Already watered today.'); return false; }
    if (this.water < WATER_COST) { this.say('Rain barrel is empty — wait for rain.'); return false; }
    if (this.energy <= 0) { this.say('Wren is out of energy — NEXT DAY to rest.'); return false; }
    const crop = cropById(bed.crop);
    if (crop.moon && this.weather.id !== 'rain' && this.day % 2 === 0) {
      // Moonbloom only drinks after dusk: on even days the evening watering counts double.
      bed.progress += 0.15;
    }
    this.water -= WATER_COST;
    this.energy -= 1;
    bed.watered = true;
    this.waterFx = { bed: i, t: 0 };
    const c = this.bedCenter(i);
    this.addFloater(c.x, c.y - 40, '−5 water', '#7fb2e5');
    this.say(`Watered the ${crop.name}.`);
    return true;
  }

  compostBed(i) {
    const bed = this.beds[i];
    if (!bed.crop) { this.say('Plant something first.'); return false; }
    if (bed.composted) { this.say('Already composted.'); return false; }
    if (this.compost < 1) { this.say('No compost left — harvests make compost.'); return false; }
    this.compost -= 1;
    bed.composted = true;
    bed.progress += 0.25;
    this.updateStage(i);
    const c = this.bedCenter(i);
    this.addFloater(c.x, c.y - 40, 'compost ×2 growth', '#c9a86a');
    this.say('Compost spread — this bed grows twice as fast.');
    return true;
  }

  updateStage(i) {
    const bed = this.beds[i];
    if (!bed.crop) return;
    const crop = cropById(bed.crop);
    bed.stage = Math.min(3, Math.floor(bed.progress * 4));
    if (bed.progress >= 1) bed.stage = 3;
    void crop;
  }

  harvestBed(i) {
    const bed = this.beds[i];
    if (!bed.crop || bed.stage < 3) { this.say('Not ready yet.'); return false; }
    const crop = cropById(bed.crop);
    let units = crop.yield;
    if (this.hasBuild('greenhouse') && crop.season === 3) units += 1;
    let coins = crop.sell * units;
    if (this.hasBuild('marketstall')) coins = Math.round(coins * 1.25);
    this.harvest[crop.id] += units;
    this.coins += coins;
    this.earned += coins;
    this.harvested += units;
    this.compost += 1;
    const c = this.bedCenter(i);
    this.addFloater(c.x, c.y - 60, `+${coins}c`, '#ffd94d');
    this.addFloater(c.x, c.y - 30, `+${units} ${crop.name}`, '#ffffff');
    this.say(`Harvested ${units} ${crop.name} — sold for ${coins}c.`);
    bed.crop = null; bed.stage = 0; bed.progress = 0; bed.watered = false; bed.wilted = false; bed.composted = false;
    return true;
  }

  clickBed(i) {
    if (this.festival) return false;
    const bed = this.beds[i];
    if (this.tool === 'water') return this.waterBed(i);
    if (this.tool === 'compost') return this.compostBed(i);
    // seed tool: empty bed plants, ready bed harvests, planted bed waters
    if (!bed.crop) return this.plant(i);
    if (bed.stage >= 3) return this.harvestBed(i);
    return this.waterBed(i);
  }

  buySeeds(cropId, n = 1) {
    const crop = cropById(cropId);
    if (!crop) return false;
    let price = crop.cost;
    if (this.hasBuild('seedlibrary')) price = Math.max(1, price - 1);
    const total = price * n;
    if (this.coins < total) { this.say(`Need ${total}c for ${n}× ${crop.name} seeds.`); return false; }
    this.coins -= total;
    this.seeds[cropId] += n;
    this.say(`Bought ${n}× ${crop.name} seeds for ${total}c.`);
    return true;
  }

  counterPest(ti) {
    const th = this.threats[ti];
    if (!th) return false;
    const pest = pestById(th.pestId);
    const buildFor = { crows: 'scarecrow', aphids: 'ladybugs', mole: 'cat', slugs: 'ashbin', moths: 'lantern', rabbits: 'fence', deer: 'dog', frost: 'greenhouse' }[th.pestId];
    if (buildFor && this.hasBuild(buildFor)) {
      this.threats.splice(ti, 1);
      this.say(`${pest.counter} is already standing — ${pest.name} turned away.`);
      return true;
    }
    if (this.coins < pest.cost) { this.say(`Need ${pest.cost}c for ${pest.counter}.`); return false; }
    this.coins -= pest.cost;
    this.threats.splice(ti, 1);
    this.say(`${pest.counter} stopped the ${pest.name} (−${pest.cost}c).`);
    return true;
  }

  buyBuild(id) {
    const b = buildById(id);
    if (!b || this.hasBuild(id)) return false;
    if (this.coins < b.cost) { this.say(`Need ${b.cost}c for ${b.name}.`); return false; }
    this.coins -= b.cost;
    this.builds.push(id);
    this.say(`Built ${b.name} (−${b.cost}c). ${b.effect}.`);
    return true;
  }

  cook(ri) {
    const [name, needs, sell] = RECIPES[ri];
    for (const [cid, n] of needs) {
      if ((this.harvest[cid] || 0) < n) { this.say(`Need ${n}× ${cropById(cid).name} for ${name}.`); return false; }
    }
    for (const [cid, n] of needs) this.harvest[cid] -= n;
    this.coins += sell;
    this.earned += sell;
    this.say(`Cooked ${name} — sold for ${sell}c.`);
    return true;
  }

  spawnPests() {
    const count = int(this.rng, 0, 2);
    const pool = PESTS.filter((p) => {
      if (p.id === 'moths') return this.beds.some((b) => b.crop === 'moonbloom');
      if (p.id === 'frost') return this.seasonIndex() === 3;
      if (p.id === 'drought') return this.water < 30;
      return true;
    });
    for (let k = 0; k < count; k++) {
      const pest = pick(this.rng, pool);
      const bed = int(this.rng, 0, 5);
      const buildFor = { crows: 'scarecrow', aphids: 'ladybugs', mole: 'cat', slugs: 'ashbin', moths: 'lantern', rabbits: 'fence', deer: 'dog', frost: 'greenhouse' }[pest.id];
      if (buildFor && this.hasBuild(buildFor)) continue; // the build holds the line
      if (this.threats.some((t) => t.pestId === pest.id)) continue;
      this.threats.push({ pestId: pest.id, bed, dist: pest.dist, status: pest.status });
    }
  }

  nextDay() {
    if (this.festival) return false;
    // Un-countered pests damage their bed.
    for (const th of this.threats) {
      const bed = this.beds[th.bed];
      if (bed.crop) {
        bed.progress = Math.max(0, bed.progress - 0.35);
        this.updateStage(th.bed);
        if (bed.progress <= 0 && bed.stage === 0) bed.wilted = true;
        this.say(`${pestById(th.pestId).name} damaged bed ${th.bed + 1}!`);
      }
    }
    this.threats = [];
    // Growth: watered beds grow; dry beds stall and may wilt.
    for (let i = 0; i < 6; i++) {
      const bed = this.beds[i];
      if (!bed.crop) continue;
      if (bed.watered) {
        let rate = 1 / cropById(bed.crop).days;
        if (bed.composted) rate *= 2;
        if (this.hasBuild('coldframe') && cropById(bed.crop).season === 3) rate *= 1.5;
        bed.progress = Math.min(1.2, bed.progress + rate * this.weather.growth);
      } else if (this.weather.id !== 'rain') {
        bed.progress = Math.max(0, bed.progress - 0.1);
        if (bed.progress === 0) bed.wilted = true;
      }
      bed.watered = false;
      this.updateStage(i);
    }
    // Weather for the new day.
    this.day += 1;
    if (this.day > TOTAL_DAYS) {
      this.finishFestival();
      return true;
    }
    this.weather = this.rollWeather();
    this.rainFx = this.weather.id === 'rain';
    if (this.weather.id === 'rain') {
      this.water = Math.min(this.waterCap(), this.water + 30 + (this.hasBuild('rainbarrel') ? 10 : 0));
      for (const bed of this.beds) if (bed.crop) bed.watered = true;
      this.say('Rain fell — the barrel is full and every bed is watered.');
    } else if (this.weather.id === 'heatwave') {
      this.water = Math.max(0, this.water - 15);
      this.say('Heatwave — the barrel lost water.');
    } else if (this.weather.id === 'storm') {
      this.water = Math.min(this.waterCap(), this.water + 20);
      this.say('A storm rolled through.');
    }
    // Passive build income.
    let income = 0;
    if (this.hasBuild('beehive')) income += 2;
    if (this.hasBuild('coop')) income += 3;
    if (this.hasBuild('goatpen')) income += 3;
    if (this.hasBuild('windmill')) income += 4;
    if (income > 0) { this.coins += income; this.say(`Morning income +${income}c from your builds.`); }
    if (this.hasBuild('compostbin')) this.compost += 2;
    if (this.hasBuild('well')) this.water = Math.min(this.waterCap(), this.water + 15);
    if (this.hasBuild('irrigation')) {
      let n = 0;
      for (const bed of this.beds) if (bed.crop && !bed.watered && n < 2 && this.water >= WATER_COST) { bed.watered = true; this.water -= WATER_COST; n += 1; }
      if (n > 0) this.say(`Irrigation watered ${n} bed${n > 1 ? 's' : ''}.`);
    }
    this.energy = MAX_ENERGY; // a night's sleep restores Wren fully
    this.spawnPests();
    this.say(`Day ${this.day} — ${this.season().name} ${this.dayInSeason()}/7, ${this.weather.label}.`);
    return true;
  }

  waterCap() {
    return this.hasBuild('rainbarrel') ? MAX_WATER + 20 : MAX_WATER;
  }

  finishFestival() {
    this.festival = true;
    const score = this.earned + this.coins + this.harvested * 2 + this.builds.length * 5;
    this.grade = score >= 600 ? 'A' : score >= 350 ? 'B' : 'C';
    this.say(`HARVEST FESTIVAL — grade ${this.grade}! ${this.earned}c earned, ${this.harvested} crops harvested.`);
  }

  // Today's checklist, shown in the bottom bar.
  todayTasks() {
    const watered = this.beds.filter((b) => b.crop && b.watered).length;
    const planted = this.beds.filter((b) => b.crop).length;
    const ready = this.beds.filter((b) => b.crop && b.stage >= 3).length;
    const stopped = 2 - this.threats.length;
    return [
      { label: `water ${planted} beds`, done: watered >= planted && planted > 0, text: `water ${watered}/${planted} beds` },
      { label: `harvest ${ready} ready`, done: ready === 0, text: `harvest ${ready} ready` },
      { label: 'scare pests', done: this.threats.length === 0, text: `pests stopped ${Math.max(0, stopped)}/2` },
    ];
  }

  step(dt) {
    if (this.waterFx) {
      this.waterFx.t += dt;
      if (this.waterFx.t > 0.9) this.waterFx = null;
    }
    for (const f of this.floaters) if (!f.fixed) f.t += dt;
    this.floaters = this.floaters.filter((f) => f.fixed || f.t < 1.6);
  }
}
