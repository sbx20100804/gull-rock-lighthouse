// main.js — the game itself: boots the stage, routes every click, walks Wren,
// and keeps the story, the art, the sound and the inventory in step.
// Play: click a glowing spot to walk there and look or act; click an item in
// your pack, then click where to use it. Light the lamp before your matches run out.
import { CANVAS_W, CANVAS_H, SCENE_NAMES, OBJECTIVES } from './config.js';
import { SoundEngine } from './audio.js';
import { paintScene, drawWren } from './art.js';
import { SCENES, freshState, lookAt, useOn, hintFor } from './story.js';
import { InventoryBar } from './inventory.js';
import { DialogueBar } from './dialogue.js';
import { Player } from './player.js';
import { applyShot } from './shots.js';

const $ = (id) => document.getElementById(id);
const canvas = $('scene');
const ctx = canvas.getContext('2d');
const hotspotsEl = $('hotspots');
const tooltipEl = $('tooltip');
const sceneLabelEl = $('scene-label');
const objectiveEl = $('objective');
const overlayEl = $('overlay');

const sound = new SoundEngine();
const state = freshState();
const player = new Player(state.wren);
player.onStep = () => sound.step();

const dialogue = new DialogueBar($('dialogue'), $('speaker'), $('line'), () => {
  if (state.won) showOverlay('win');
  else if (state.lost) showOverlay('lose');
});
const inventoryBar = new InventoryBar($('inv-slots'), (selected) => {
  state.selected = selected;
  document.querySelectorAll('.hotspot').forEach((h) => h.classList.toggle('armed', !!selected));
  document.getElementById('stage').style.cursor = selected ? 'crosshair' : 'default';
  refreshInventory();
});

let lastTime = performance.now();
let pendingOverlay = null;

function refreshInventory() {
  inventoryBar.render(state.inventory);
}

function currentObjective() {
  const f = state.flags;
  if (f.lampLit) return OBJECTIVES.lit;
  if (state.scene === 'lamp') return OBJECTIVES.lamp;
  if (f.doorOpen) return OBJECTIVES.door;
  if (f.keyTaken || f.gullFed) return OBJECTIVES.key;
  return OBJECTIVES.start;
}

function playSound(name) {
  if (!name) return;
  sound.ensure();
  const fn = sound[name];
  if (typeof fn === 'function') fn.call(sound);
}

function applyResult(result) {
  if (!result) return;
  if (result.scene) changeScene(result.scene);
  playSound(result.sound);
  if (result.lines) dialogue.say(result.lines);
  if (result.win) { state.won = true; }
  if (result.lose) { state.lost = true; sound.sadTone(); }
  state.flags.moves += 1;
  objectiveEl.textContent = currentObjective();
  refreshInventory();
}

function changeScene(sceneId) {
  state.scene = sceneId;
  const floorY = SCENES[sceneId].floorY;
  state.wren.y = floorY;
  state.wren.x = sceneId === 'cottage' ? 1150 : sceneId === 'cliff' ? 90 : 130;
  state.wren.dir = sceneId === 'cottage' ? -1 : 1;
  state.wren.targetX = null;
  state.wren.moving = false;
  sceneLabelEl.textContent = SCENE_NAMES[sceneId];
  objectiveEl.textContent = currentObjective();
  buildHotspots();
}

function buildHotspots() {
  hotspotsEl.innerHTML = '';
  const defs = SCENES[state.scene].hotspots;
  for (const def of defs) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'hotspot';
    btn.dataset.id = def.id;
    btn.setAttribute('aria-label', def.label);
    btn.style.left = `${def.x}%`;
    btn.style.top = `${def.y}%`;
    btn.style.width = `${def.r * 2}%`;
    btn.style.aspectRatio = '1';
    if (state.selected) btn.classList.add('armed');
    btn.addEventListener('mouseenter', () => {
      tooltipEl.textContent = def.label;
      tooltipEl.style.left = `${def.x}%`;
      tooltipEl.style.top = `${def.y}%`;
      tooltipEl.hidden = false;
    });
    btn.addEventListener('mouseleave', () => { tooltipEl.hidden = true; });
    btn.addEventListener('click', (ev) => {
      ev.stopPropagation();
      onHotspot(def);
    });
    hotspotsEl.appendChild(btn);
  }
}

function onHotspot(def) {
  if (state.won || state.lost) return;
  if (dialogue.busy()) { dialogue.advance(); return; }
  sound.ensure();
  sound.click();
  tooltipEl.hidden = true;
  const itemId = state.selected;
  player.walkTo(def.standX, () => {
    const result = useOn(state, def.id, itemId);
    if (itemId) {
      state.selected = null;
      inventoryBar.clear();
      document.getElementById('stage').style.cursor = 'default';
    }
    applyResult(result);
  });
}

function showOverlay(kind) {
  const title = $('overlay-title');
  const text = $('overlay-text');
  const stats = $('overlay-stats');
  const btn = $('overlay-btn');
  const f = state.flags;
  if (kind === 'win') {
    title.textContent = 'The Light Is Back';
    text.textContent = 'The great lens wakes, and gold light sweeps the bay.\nOut on the grey water, the Merryweather turns for home.\nGull Rock shines again — and so do you, keeper.';
    stats.textContent = `Matches left: ${f.matchesLeft} of 3 · Steps taken: ${f.moves} · Pip supervised the whole time.`;
    btn.textContent = 'Play again';
    playSound('fanfare');
  } else if (kind === 'lose') {
    title.textContent = 'The Night Stays Dark';
    text.textContent = 'The last match gutters out. Somewhere beyond the rocks,\nthe Merryweather sails on, blind in the storm.\nThe lamp is still waiting, keeper. Try again — wiser this time.';
    stats.textContent = `Matches spent: 3 of 3 · Steps taken: ${f.moves} · Hint: oil first, clean lens second, match last.`;
    btn.textContent = 'Try again';
  } else {
    title.textContent = 'The Last Light of Gull Rock';
    text.textContent = 'Dusk on Gull Rock. The great lamp is dark, a storm is coming,\nand the fishing boat Merryweather is sailing home through it.\nYou are Wren, the keeper. Find matches, oil and a way up the tower —\nand light the lamp before your matches run out.\n\nClick a glowing spot to walk there. Click an item, then click where to use it.';
    stats.textContent = 'A point and click adventure · Pip the cat remembers everything you do';
    btn.textContent = 'Begin the night';
  }
  pendingOverlay = kind;
  overlayEl.hidden = false;
  btn.onclick = () => {
    overlayEl.hidden = true;
    pendingOverlay = null;
    if (kind === 'title') {
      sound.ensure();
      sound.startWind();
      sound.startMusic();
      dialogue.say([
        { speaker: 'Wren', text: 'The lamp’s dark, the wind’s rising, and the Merryweather is out there. One night, one light. Let’s get to work.' },
        { speaker: 'Pip', text: 'Mrrp. I’ll supervise from the rug. Somebody has to.' },
      ]);
    } else {
      resetGame();
    }
  };
}

function resetGame() {
  const keep = freshState();
  Object.assign(state, keep);
  state.wren = keep.wren;
  player.wren = state.wren;
  dialogue.clear();
  changeScene('cottage');
  refreshInventory();
  objectiveEl.textContent = currentObjective();
}

function tick(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  const time = now / 1000;
  player.update(dt, now);
  paintScene(ctx, state.scene, state, time);
  drawWren(ctx, state.wren.x, state.wren.y, state.wren.dir, state.wren.phase, state.wren.moving);
  requestAnimationFrame(tick);
}

function bindChrome() {
  $('sound-btn').addEventListener('click', () => {
    sound.ensure();
    sound.setMuted(!sound.muted);
    $('sound-btn').innerHTML = sound.muted ? '&#9834; Sound: off' : '&#9834; Sound: on';
  });
  $('hint-btn').addEventListener('click', () => {
    if (dialogue.busy()) { dialogue.advance(); return; }
    sound.ensure();
    dialogue.say([hintFor(state)]);
  });
  $('restart-btn').addEventListener('click', () => {
    if (dialogue.busy()) dialogue.clear();
    resetGame();
  });
  document.addEventListener('keydown', (ev) => {
    if (ev.key === 'm' || ev.key === 'M') $('sound-btn').click();
    else if (ev.key === 'h' || ev.key === 'H') $('hint-btn').click();
    else if (ev.key === 'r' || ev.key === 'R') $('restart-btn').click();
    else if (ev.key === 'Escape' && dialogue.busy()) dialogue.advance();
  });
  // Clicking empty floor walks Wren there (pure movement, no action).
  $('stage').addEventListener('click', (ev) => {
    if (ev.target !== canvas) return;
    if (state.won || state.lost || dialogue.busy()) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((ev.clientX - rect.left) / rect.width) * CANVAS_W;
    sound.ensure();
    player.walkTo(Math.max(60, Math.min(CANVAS_W - 60, x)));
  });
}

// ---- boot ----
sceneLabelEl.textContent = SCENE_NAMES[state.scene];
objectiveEl.textContent = currentObjective();
bindChrome();
buildHotspots();
refreshInventory();

const shot = new URLSearchParams(location.search).get('shot');
if (shot) {
  const preset = applyShot(state, shot);
  if (preset) {
    changeScene(state.scene);
    // Keep the preset's walk position instead of the scene-entry one.
    state.wren.x = preset.keepX ?? state.wren.x;
    refreshInventory();
    objectiveEl.textContent = currentObjective();
    if (preset.lines && preset.lines.length) {
      dialogue.say(preset.lines);
      dialogue.reveal();
    }
    if (preset.overlay === 'win') showOverlay('win');
  }
} else {
  showOverlay('title');
}

// Debug handle for play-testing (not part of the visible game).
window.__game = { state, lookAt, useOn };

requestAnimationFrame(tick);
