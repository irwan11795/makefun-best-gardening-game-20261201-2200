// GOLDENROW FARM — input: canvas clicks hit-test the bed quads; HUD buttons
// wire to world actions and re-render the panels.
import { bedAt } from './render.js';
import { cropById } from './data.js';

export function bindInput(canvas, world, ui) {
  function toGame(ev) {
    const r = canvas.getBoundingClientRect();
    return {
      x: (ev.clientX - r.left) * (canvas.width / r.width),
      y: (ev.clientY - r.top) * (canvas.height / r.height),
    };
  }

  canvas.addEventListener('pointermove', (ev) => {
    const p = toGame(ev);
    const bed = bedAt(p.x, p.y);
    if (bed !== world.hoverBed) {
      world.hoverBed = bed;
      canvas.style.cursor = bed >= 0 ? 'pointer' : 'default';
    }
  });

  canvas.addEventListener('pointerleave', () => { world.hoverBed = -1; });

  canvas.addEventListener('pointerdown', (ev) => {
    const p = toGame(ev);
    const bed = bedAt(p.x, p.y);
    if (bed >= 0) {
      world.selectedBed = bed;
      world.clickBed(bed);
      ui.refresh();
    }
  });

  ui.hotbar.addEventListener('click', (ev) => {
    const slot = ev.target.closest('[data-crop]');
    if (!slot) return;
    const crop = cropById(slot.dataset.crop);
    if (!crop) return;
    if (ev.shiftKey) {
      world.buySeeds(crop.id, 1);
    } else {
      world.selectedCrop = crop.id;
      world.tool = 'seed';
      world.say(`Selected ${crop.name} seeds. Click an empty bed to plant.`);
    }
    ui.refresh();
  });

  ui.tools.addEventListener('click', (ev) => {
    const btn = ev.target.closest('[data-tool]');
    if (!btn) return;
    world.tool = btn.dataset.tool;
    world.say(
      world.tool === 'seed' ? 'Tool: seeds — click a bed to plant or harvest.'
      : world.tool === 'water' ? 'Tool: watering can — click a bed to water (−5 water).'
      : 'Tool: compost — click a planted bed to double its growth.',
    );
    ui.refresh();
  });

  ui.nextDay.addEventListener('click', () => {
    world.nextDay();
    ui.refresh();
  });

  ui.threats.addEventListener('click', (ev) => {
    const btn = ev.target.closest('[data-threat]');
    if (!btn) return;
    world.counterPest(Number(btn.dataset.threat));
    ui.refresh();
  });

  ui.shopBtn.addEventListener('click', () => ui.openShop('builds'));
  ui.cookBtn.addEventListener('click', () => ui.openShop('recipes'));
  ui.shopClose.addEventListener('click', () => ui.closeShop());
  ui.shopList.addEventListener('click', (ev) => {
    const buy = ev.target.closest('[data-build]');
    const cook = ev.target.closest('[data-recipe]');
    if (buy) { world.buyBuild(buy.dataset.build); ui.refresh(); ui.openShop('builds'); }
    if (cook) { world.cook(Number(cook.dataset.recipe)); ui.refresh(); ui.openShop('recipes'); }
  });

  ui.againBtn.addEventListener('click', () => {
    world.reset();
    ui.closeFestival();
    ui.refresh();
  });
}
