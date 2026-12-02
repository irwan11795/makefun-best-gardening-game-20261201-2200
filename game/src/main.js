// GOLDENROW FARM — bootstrap: load the season photo, stage a ?shot= scene or
// start interactive play, run the render loop, and keep the DOM HUD in sync.
import { World } from './world.js';
import { drawScene } from './render.js';
import { bindInput } from './input.js';
import { stageShot } from './shots.js';
import { SEASONS, TOTAL_DAYS, DAYS_PER_SEASON, STAGES } from './config.js';
import { CROPS, PESTS, BUILDS, RECIPES, cropById, pestById, buildById } from './data.js';

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 1) || 1;
const shotName = params.get('shot');
const selftest = params.get('selftest') === '1';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const world = new World(seed);
let photo = null;
let shotMode = false;

// Report script errors into the DOM so headless checks can see them.
const errBox = document.getElementById('jserrors');
window.addEventListener('error', (ev) => {
  errBox.textContent += `ERROR: ${ev.message}\n`;
  errBox.hidden = false;
});
window.addEventListener('unhandledrejection', (ev) => {
  errBox.textContent += `REJECTION: ${ev.reason}\n`;
  errBox.hidden = false;
});

function loadPhoto(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function el(id) { return document.getElementById(id); }

const ui = {
  hotbar: el('hotbar'), tools: el('tools'), nextDay: el('nextday'),
  threats: el('threats'), shopBtn: el('shopbtn'), cookBtn: el('cookbtn'),
  shopClose: el('shopclose'), shopList: el('shoplist'), againBtn: el('againbtn'),

  refresh() {
    // Top bar.
    const s = world.season();
    el('season').textContent = `${s.name} ${world.dayInSeason()}/7 • ${world.weather.label} ${s.temp}`;
    el('coins').textContent = `${world.coins}c`;
    el('water').textContent = `${world.water}/${world.waterCap()}`;
    el('waterbar').style.width = `${Math.round((world.water / world.waterCap()) * 100)}%`;
    el('compost').textContent = `${world.compost} kg`;
    el('energy').textContent = `⚡ ${world.energy}/10`;
    el('festivalin').textContent = world.festival
      ? 'HARVEST FESTIVAL — TODAY!'
      : `HARVEST FESTIVAL IN ${world.daysLeft()} d`;
    // Calendar strip: 4 seasons x 7 days, current day highlighted.
    const cal = el('calendar');
    cal.innerHTML = '';
    for (let si = 0; si < 4; si++) {
      const lab = document.createElement('span');
      lab.className = 'callab';
      lab.textContent = SEASONS[si].name.toUpperCase();
      cal.appendChild(lab);
      for (let k = 1; k <= DAYS_PER_SEASON; k++) {
        const d = si * DAYS_PER_SEASON + k;
        const cell = document.createElement('span');
        cell.className = 'calday' + (d === world.day ? ' now' : '') + (d < world.day ? ' past' : '');
        cell.style.background = SEASONS[si].color;
        cell.textContent = d;
        cell.title = `${SEASONS[si].name} ${k}`;
        cal.appendChild(cell);
      }
    }
    // Hotbar: this season's 6 crops + moonbloom slot + water.
    const hb = el('seedslots');
    hb.innerHTML = '';
    const crops = world.seasonCrops();
    for (const c of crops) {
      const slot = document.createElement('button');
      slot.className = 'seed' + (world.selectedCrop === c.id ? ' sel' : '');
      slot.dataset.crop = c.id;
      slot.innerHTML = `<span class="dot" style="background:${c.color}"></span>` +
        `<span class="sname">${c.name}</span>` +
        `<span class="scount">×${world.seeds[c.id]}</span>` +
        `<span class="sprice">${c.cost}c</span>`;
      slot.title = `${c.name} — ${c.days} days to grow, sells ${c.sell}c. Click to select, Shift+click to buy 1 seed.`;
      hb.appendChild(slot);
    }
    const waterSlot = document.createElement('div');
    waterSlot.className = 'seed water';
    waterSlot.innerHTML = `<span class="dot" style="background:#4d9de0"></span>` +
      `<span class="sname">Water</span><span class="scount">${world.water}</span>` +
      `<span class="sprice">−5</span>`;
    hb.appendChild(waterSlot);
    const moonSlot = document.createElement('div');
    moonSlot.className = 'seed moon';
    moonSlot.innerHTML = `<span class="dot" style="background:#7fb2ff"></span>` +
      `<span class="sname">Moonbloom</span><span class="scount">5×</span>` +
      `<span class="sprice">night</span>`;
    hb.appendChild(moonSlot);
    // Tool buttons.
    for (const b of ui.tools.querySelectorAll('[data-tool]')) {
      b.classList.toggle('sel', world.tool === b.dataset.tool);
    }
    // Threats panel.
    const th = el('threatlist');
    th.innerHTML = '';
    if (world.threats.length === 0) {
      th.innerHTML = '<div class="calm">No pests right now. The garden is quiet… for now.</div>';
    }
    world.threats.forEach((t, i) => {
      const p = pestById(t.pestId);
      const buildFor = { crows: 'scarecrow', aphids: 'ladybugs', mole: 'cat', slugs: 'ashbin', moths: 'lantern', rabbits: 'fence', deer: 'dog', frost: 'greenhouse' }[t.pestId];
      const held = buildFor && world.hasBuild(buildFor);
      const row = document.createElement('div');
      row.className = 'threat';
      row.innerHTML = `<div class="tname">⚠ ${p.name} <span class="tdist">${t.dist} m</span></div>` +
        `<div class="tstatus">${t.status} — bed ${t.bed + 1}</div>` +
        `<div class="tcounter">STOPS IT: ${p.counter} ${held ? '· READY ✓' : `· ${p.cost}c`}</div>` +
        `<button class="tbtn" data-threat="${i}">${held ? 'TURN AWAY' : `USE ${p.counter} (−${p.cost}c)`}</button>`;
      th.appendChild(row);
    });
    // Pest field guide (all 12, with counters) — collapsible line under threats.
    el('pestguide').textContent = PESTS.map((p) => `${p.name} → ${p.counter}`).join('  ·  ');
    // Bottom bar: harvest inventory + checklist + log.
    const inv = el('inventory');
    inv.innerHTML = '';
    const held = CROPS.filter((c) => world.harvest[c.id] > 0);
    if (held.length === 0) inv.innerHTML = '<span class="invempty">Harvest basket is empty — plant, water, harvest!</span>';
    for (const c of held) {
      const chip = document.createElement('span');
      chip.className = 'invchip';
      chip.innerHTML = `<span class="dot" style="background:${c.color}"></span>${c.name} ×${world.harvest[c.id]}`;
      inv.appendChild(chip);
    }
    const tasks = world.todayTasks();
    el('checklist').innerHTML = tasks.map((t) =>
      `<span class="${t.done ? 'done' : ''}">${t.done ? '☑' : '☐'} ${t.text}</span>`).join(' ');
    el('gamelog').textContent = world.log[0] || 'Welcome to Goldenrow Valley, Wren.';
    // Festival overlay.
    if (world.festival) {
      el('festival').hidden = false;
      el('gradetext').textContent = `GRADE ${world.grade}`;
      el('festivalstats').textContent =
        `${world.earned}c earned · ${world.harvested} crops harvested · ${world.builds.length} builds · ${world.coins}c in the purse`;
    }
    document.title = `GOLDENROW FARM — ${s.name} Day ${world.dayInSeason()}/7`;
  },

  openShop(tab) {
    const shop = el('shop');
    shop.hidden = false;
    el('shoptitle').textContent = tab === 'builds' ? 'BUILDS — 20 ways to grow the farm' : 'RECIPES — 36 dishes from your harvest';
    const list = el('shoplist');
    list.innerHTML = '';
    if (tab === 'builds') {
      for (const b of BUILDS) {
        const owned = world.hasBuild(b.id);
        const row = document.createElement('div');
        row.className = 'shoprow';
        row.innerHTML = `<span class="shopname">${b.name}</span><span class="shopfx">${b.effect}</span>` +
          `<button data-build="${b.id}" ${owned || world.coins < b.cost ? 'disabled' : ''}>${owned ? 'OWNED ✓' : `BUY ${b.cost}c`}</button>`;
        list.appendChild(row);
      }
    } else {
      RECIPES.forEach(([name, needs, sell], i) => {
        const have = needs.every(([cid, n]) => (world.harvest[cid] || 0) >= n);
        const row = document.createElement('div');
        row.className = 'shoprow';
        const ing = needs.map(([cid, n]) => `${n}× ${cropById(cid).name}`).join(' + ');
        row.innerHTML = `<span class="shopname">${name}</span><span class="shopfx">${ing}</span>` +
          `<button data-recipe="${i}" ${have ? '' : 'disabled'}>${have ? `COOK → ${sell}c` : `SELL ${sell}c`}</button>`;
        list.appendChild(row);
      });
    }
  },
  closeShop() { el('shop').hidden = true; },
  closeFestival() { el('festival').hidden = true; },
};

function fitStage() {
  const stage = document.getElementById('stage');
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
  stage.style.transform = `translate(-50%, -50%) scale(${scale})`;
}

window.addEventListener('resize', fitStage);

async function boot() {
  fitStage();
  if (shotName) {
    shotMode = true;
    const scene = stageShot(shotName, world);
    void scene;
    photo = await loadPhoto(`assets/${world.season().photo}`);
    ui.refresh();
    drawScene(ctx, world, photo, 0.8);
    document.getElementById('stage').dataset.ready = '1';
  } else {
    photo = await loadPhoto(`assets/${world.season().photo}`);
    ui.refresh();
    bindInput(canvas, world, ui);
    let last = performance.now();
    let lastPhoto = world.season().photo;
    function frame(now) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      world.step(dt);
      if (world.season().photo !== lastPhoto) {
        lastPhoto = world.season().photo;
        loadPhoto(`assets/${lastPhoto}`).then((img) => { photo = img; });
      }
      drawScene(ctx, world, photo, now / 1000);
      if (world.festival) ui.refresh();
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    // Keep HUD fresh on a slow tick too (threat timers are day-based, cheap).
    setInterval(() => ui.refresh(), 500);
  }
  if (selftest) runSelftest();
}

function runSelftest() {
  const out = [];
  try {
    const w = new World(7);
    out.push(`start day=${w.day} coins=${w.coins} water=${w.water}`);
    w.selectedCrop = 'tomato';
    w.tool = 'seed';
    // Summer is season 1; day 1 is spring — switch to summer for the test.
    w.day = 8;
    out.push(`plant: ${w.clickBed(0)} crop=${w.beds[0].crop} stage=${w.beds[0].stage} seedsLeft=${w.seeds.tomato}`);
    out.push(`water: ${w.clickBed(0)} water=${w.water} watered=${w.beds[0].watered}`);
    w.beds[0].progress = 1; w.updateStage(0);
    out.push(`harvest: ${w.clickBed(0)} coins=${w.coins} harvestTomato=${w.harvest.tomato}`);
    w.nextDay();
    out.push(`nextDay: day=${w.day} season=${w.season().name} weather=${w.weather.label} threats=${w.threats.length}`);
    w.threats = [{ pestId: 'crows', bed: 2, dist: 12, status: 'CIRCLING THE BEDS' }];
    out.push(`counter: ${w.counterPest(0)} coins=${w.coins} threats=${w.threats.length}`);
    out.push(`buySeeds: ${w.buySeeds('corn', 2)} seedsCorn=${w.seeds.corn}`);
    out.push(`buyBuild: ${w.buyBuild('scarecrow')} builds=${w.builds.join(',')}`);
    w.harvest.tomato = 2;
    out.push(`cook: ${w.cook(6)} coins=${w.coins}`);
    out.push(`crops=${CROPS.length} pests=${PESTS.length} builds=${BUILDS.length} recipes=${RECIPES.length}`);
    out.push('SELFTEST OK');
  } catch (e) {
    out.push(`SELFTEST FAIL: ${e.message}`);
  }
  const box = document.getElementById('selftest');
  box.textContent = out.join('\n');
  box.hidden = false;
  document.title = out[out.length - 1];
}

boot();
