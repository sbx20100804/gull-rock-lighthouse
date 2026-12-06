// story.js — the whole adventure as data and rules: scenes, hotspots, items,
// Pip's memory, and the puzzle chain. main.js asks this module what happens
// when Wren looks at or uses something; it never hard-codes a puzzle itself.
import { START_MATCHES } from './config.js';

export const ITEMS = {
  matches: { name: 'Matches', desc: 'A box of matches. Three left — strike them wisely.' },
  fish: { name: 'Dried fish', desc: 'Salted, smelly, and Pip’s favourite. The gull may like it too.' },
  oilcan: { name: 'Oil can', desc: 'Heavy with lamp oil. Enough for one good night.' },
  key: { name: 'Brass key', desc: 'The tower key, slightly pecked. The gull had it all along.' },
  cloth: { name: 'Lens cloth', desc: 'Soft cotton for the great lens. The glass is filthy.' },
};

// Hotspot positions are percentages of the 1280x720 stage. standX is where
// Wren walks to before the action happens.
export const SCENES = {
  cottage: {
    floorY: 600,
    hotspots: [
      { id: 'matches', x: 76.5, y: 50, r: 5, label: 'Matches on the table', standX: 960 },
      { id: 'oilcan', x: 16, y: 38, r: 5, label: 'Oil can on the shelf', standX: 200 },
      { id: 'fish', x: 14.5, y: 60, r: 4, label: 'Pantry jar', standX: 185 },
      { id: 'pip', x: 55, y: 84, r: 5, label: 'Pip the cat', standX: 740 },
      { id: 'window', x: 50, y: 30, r: 6, label: 'Window', standX: 760 },
      { id: 'chest', x: 10.5, y: 70, r: 5, label: 'Old sea chest', standX: 160 },
      { id: 'door', x: 93.5, y: 47, r: 7, label: 'Door to the cliff path', standX: 1150 },
    ],
  },
  cliff: {
    floorY: 620,
    hotspots: [
      { id: 'gull', x: 15, y: 62, r: 6, label: 'The gull on its nest', standX: 240 },
      { id: 'key', x: 22, y: 72, r: 4, label: 'Something shiny', standX: 280 },
      { id: 'towerdoor', x: 82.5, y: 68, r: 6, label: 'Tower door', standX: 1000 },
      { id: 'cloth', x: 76.8, y: 62, r: 4, label: 'Lens cloth on a hook', standX: 960 },
      { id: 'sign', x: 55, y: 62, r: 4, label: 'Warning sign', standX: 700 },
      { id: 'sea', x: 33, y: 65, r: 5, label: 'The sea and the Merryweather', standX: 420 },
      { id: 'back', x: 5, y: 85, r: 5, label: 'Back to the cottage', standX: 70 },
    ],
  },
  lamp: {
    floorY: 640,
    hotspots: [
      { id: 'lens', x: 50, y: 44, r: 7, label: 'The great lens', standX: 640 },
      { id: 'lamp', x: 50, y: 56, r: 4.5, label: 'The lamp', standX: 640 },
      { id: 'oiltank', x: 73.5, y: 72, r: 5, label: 'Oil tank', standX: 940 },
      { id: 'window', x: 15, y: 28, r: 8, label: 'Storm window', standX: 200 },
      { id: 'stairs', x: 10, y: 82, r: 6, label: 'Stairs down', standX: 130 },
    ],
  },
};

export function freshState() {
  return {
    scene: 'cottage',
    wren: { x: 640, y: 600, dir: 1, targetX: null, moving: false, phase: 0 },
    flags: {
      matchesTaken: false, fishTaken: false, oilTaken: false,
      clothTaken: false, keyTaken: false, doorOpen: false,
      gullFed: false, lensClean: false, lampFilled: false, lampLit: false,
      pipMet: false, pipHappy: false, triedDoor: false, matchesLeft: START_MATCHES,
      wastedMatch: false, moves: 0,
    },
    inventory: [],
    selected: null,
    won: false,
    lost: false,
  };
}

const L = (speaker, text) => ({ speaker, text });

// ---- looking: what Wren (or Pip) says about a thing ----
export function lookAt(state, hotspotId) {
  const f = state.flags;
  switch (hotspotId) {
    case 'matches': return [L('Wren', 'My last box of matches. Three sticks. No room for mistakes tonight.')];
    case 'oilcan': return [L('Wren', 'Lamp oil, from the winter barrel. The lamp drinks a whole can a night.')];
    case 'fish': return [L('Wren', 'Dried fish for Pip’s supper. Salted enough to make a gull weep.')];
    case 'pip':
      if (!f.pipMet) return [L('Pip', 'Mrrp. You’re up late, keeper. The lamp’s dark and the boat’s coming in.'), L('Pip', 'The gull took your key again, by the way. I saw the whole crime. I did nothing.')];
      if (f.gullFed) return [L('Pip', 'You gave away my fish. Bold. The gull owes you now — birds remember debts.'), L('Wren', 'You’re a cat. You don’t get to judge my trades.')];
      if (f.wastedMatch) return [L('Pip', 'That match was one of three, and you spent it on nothing. I counted. I always count.')];
      return [L('Pip', 'Purrr. Pet me again later, when the light is back. I’ll be right here, supervising.')];
    case 'window':
      return f.lampLit
        ? [L('Wren', 'The beam sweeps the water now. Out there, the Merryweather turns for home.')]
        : [L('Wren', 'Storm clouds piling up past the point. The Merryweather is out there somewhere, looking for my light.')];
    case 'chest': return [L('Wren', 'Grandad’s sea chest. Charts, a compass that lies, and one very smug shell. Nothing I need tonight.')];
    case 'door': return [L('Wren', 'The cliff path. Cold wind, wet stone, and the tower at the end of it.')];
    case 'gull':
      return f.gullFed
        ? [L('Gull', 'Kree! Kree! (Translation: the fish was excellent and I regret nothing.)')]
        : [L('Wren', 'That gull. It stole my brass key last Tuesday and it knows it. It’s watching me. Smug.'), L('Gull', 'Kree. (Translation: finders keepers.)')];
    case 'key': return [L('Wren', 'There — the brass key, dropped by the nest! The gull must have traded it for the fish.')];
    case 'towerdoor':
      return f.doorOpen
        ? [L('Wren', 'The tower door stands open. Up the stairs, to the lamp.')]
        : [L('Wren', 'Locked tight. The brass key opens it — if I can get it back from that thieving gull.')];
    case 'cloth': return [L('Wren', 'My lens cloth, hanging by the door where I left it. The great lens is filthy with soot.')];
    case 'sign': return [L('Wren', '“ROCKS BELOW.” Grandad painted it after the third boat. Cheerful, isn’t it?')];
    case 'sea': return [L('Wren', 'There — a sail on the grey water. The Merryweather, coming home through the storm. She needs my light.')];
    case 'back': return [L('Wren', 'Back inside, where it’s warm. The cottage smells of salt and old tea.')];
    case 'lens':
      if (f.lampLit) return [L('Wren', 'The lens throws the light clean across the bay. Beautiful. Worth every step.')];
      return f.lensClean
        ? [L('Wren', 'The lens is clean now — clear as a winter morning. It’s ready to carry the light.')]
        : [L('Wren', 'The great lens is black with soot. Light through this would be a smudge. It needs the cloth.')];
    case 'lamp':
      if (f.lampLit) return [L('Wren', 'Burning steady and bright. Gull Rock is awake again.')];
      if (!f.lampFilled) return [L('Wren', 'The lamp’s tank is dry as a bone. No oil, no flame — matches won’t help yet.')];
      if (!f.lensClean) return [L('Wren', 'The lamp is full, but the lens is still sooty. Lighting it now would waste a match on a dirty glow.')];
      return [L('Wren', 'Full of oil, clean lens. One match, and Gull Rock shines again.')];
    case 'oiltank': return [L('Wren', f.lampFilled ? 'The tank is full. The lamp will burn all night.' : 'The oil tank. Empty. My oil can would fill it — if I brought it.')];
    case 'stairs': return [L('Wren', 'Down the spiral stairs, back to the cliff. The wind sounds louder from up here.')];
    default: return [L('Wren', 'Nothing to see there.')];
  }
}

// ---- using: click a hotspot with an item selected (or with bare hands) ----
// Returns { lines, sound, scene, win, lose } — main.js applies the side effects.
export function useOn(state, hotspotId, itemId) {
  const f = state.flags;
  const noItem = (lines, sound = null) => ({ lines, sound });
  const go = (scene, lines, sound = null) => ({ lines, sound, scene });

  // Picking things up (bare hands on a takeable hotspot).
  if (!itemId) {
    switch (hotspotId) {
      case 'matches':
        if (f.matchesTaken) return noItem([L('Wren', 'The table’s bare now. The matches are in my pack.')]);
        f.matchesTaken = true;
        state.inventory.push('matches');
        return noItem([L('Wren', 'Matches — three sticks. I’ll make each one count.')], 'pickup');
      case 'oilcan':
        if (f.oilTaken) return noItem([L('Wren', 'The shelf holds only dust now.')]);
        f.oilTaken = true;
        state.inventory.push('oilcan');
        return noItem([L('Wren', 'Oil can, full and heavy. One night’s worth of light.')], 'pickup');
      case 'fish':
        if (f.fishTaken) return noItem([L('Wren', 'The jar is empty. Pip already mourns it.')]);
        f.fishTaken = true;
        state.inventory.push('fish');
        return noItem([L('Wren', 'A dried fish. Pip’s supper — or, if I’m clever, a gull’s ransom.')], 'pickup');
      case 'cloth':
        if (f.clothTaken) return noItem([L('Wren', 'The hook is bare. The cloth’s in my pack.')]);
        f.clothTaken = true;
        state.inventory.push('cloth');
        return noItem([L('Wren', 'Lens cloth, soft and clean. The great lens won’t know what hit it.')], 'pickup');
      case 'key':
        if (!f.gullFed) return noItem([L('Wren', 'No key here — just gull feathers and attitude. The gull has it.')]);
        if (f.keyTaken) return noItem([L('Wren', 'Just the nest now. The key’s safe in my pack.')]);
        f.keyTaken = true;
        state.inventory.push('key');
        return noItem([L('Wren', 'The brass key! Cold, a bit pecked, and mine again. The tower door won’t stand a chance.')], 'pickup');
      case 'pip':
        f.pipMet = true;
        f.pipHappy = true;
        return noItem([
          L('Pip', 'Mrrp. Good. You remembered I exist.'),
          L('Wren', 'You’re the best first mate on Gull Rock, Pip. Don’t tell the gull I said that.'),
        ], 'blip');
      case 'door': return go('cliff', [L('Wren', 'Out onto the cliff path. The wind tastes of rain already.')], 'door');
      case 'back': return go('cottage', [L('Wren', 'Back inside, out of the wind. Tea can wait — the lamp can’t.')], 'door');
      case 'stairs': return go('cliff', [L('Wren', 'Down the spiral stairs, boots on wet stone.')], 'door');
      case 'towerdoor':
        if (f.doorOpen) return go('lamp', [L('Wren', 'Up the tower stairs. The lamp room waits at the top.')], 'door');
        f.triedDoor = true;
        return noItem([L('Wren', 'Locked. The brass key opens it — the one the gull stole.')], 'denied');
      case 'lamp':
        if (f.lampLit) return noItem([L('Wren', 'It burns bright. No need to fuss with it now.')]);
        return noItem([L('Wren', 'I need a match to light it — and oil in the tank, and a clean lens, or the flame is wasted.')]);
      default: return noItem(lookAt(state, hotspotId));
    }
  }

  // Using an item on a hotspot.
  const wrong = (text) => noItem([L('Wren', text)], 'denied');
  switch (hotspotId) {
    case 'gull':
      if (itemId === 'fish') {
        f.gullFed = true;
        state.inventory = state.inventory.filter((i) => i !== 'fish');
        return noItem([
          L('Gull', 'Kree! Kree-kree! (Translation: A FISH. FOR ME. You drive a hard bargain, keeper.)'),
          L('Wren', 'There it goes — the key, dropped by the nest! Fair trade, you feathered thief.'),
        ], 'gull');
      }
      return wrong('The gull eyes it, unimpressed. It only has eyes for fish — and my key.');
    case 'towerdoor':
      if (itemId === 'key') {
        if (f.doorOpen) return noItem([L('Wren', 'Already open. Up we go.')]);
        f.doorOpen = true;
        state.inventory = state.inventory.filter((i) => i !== 'key');
        return go('lamp', [
          L('Wren', 'The key turns — click — and the tower door swings open. Salt air and lamp oil, all the way up.'),
        ], 'door');
      }
      return wrong('That won’t open a locked tower door.');
    case 'lens':
      if (itemId === 'cloth') {
        if (f.lensClean) return noItem([L('Wren', 'The lens is already spotless. It gleams.')]);
        f.lensClean = true;
        return noItem([
          L('Wren', 'Soot, gone. I polish the great lens until the storm sky shines in it. Clean as a winter morning.'),
        ], 'blip');
      }
      return wrong('The lens needs a proper cleaning — a cloth, not that.');
    case 'oiltank':
    case 'lamp':
      if (itemId === 'oilcan') {
        if (f.lampFilled) return noItem([L('Wren', 'The tank is already full.')]);
        f.lampFilled = true;
        state.inventory = state.inventory.filter((i) => i !== 'oilcan');
        return noItem([L('Wren', 'Glug, glug. The tank fills to the brim. One night of light, ready and waiting.')], 'blip');
      }
      if (itemId === 'matches') return strikeMatch(state);
      return wrong('That won’t help the lamp.');
    case 'pip':
      if (itemId === 'fish') {
        f.pipHappy = true;
        f.pipMet = true;
        state.inventory = state.inventory.filter((i) => i !== 'fish');
        return noItem([
          L('Pip', 'Mrrp!! For ME? Oh, you wonderful keeper. Purrrr.'),
          L('Wren', 'Enjoy it, old friend. But the gull still has my key — I’ll need another plan for that.'),
        ], 'pickup');
      }
      return wrong('Pip sniffs it, then looks at me like I’ve lost my mind.');
    default:
      return wrong('That doesn’t do anything here.');
  }
}

function strikeMatch(state) {
  const f = state.flags;
  if (f.lampLit) return { lines: [L('Wren', 'It’s already burning bright.')], sound: null };
  f.matchesLeft -= 1;
  if (!f.lampFilled) {
    f.wastedMatch = true;
    const out = {
      lines: [
        L('Wren', 'The match flares — and dies. The tank is empty; there’s nothing to catch. One match wasted.'),
        L('Pip', 'Somewhere, a gull is laughing. I counted that one, keeper.'),
      ],
      sound: 'match',
    };
    if (f.matchesLeft <= 0) out.lose = true;
    return out;
  }
  if (!f.lensClean) {
    f.wastedMatch = true;
    const out = {
      lines: [
        L('Wren', 'The wick catches — but the sooty lens swallows the light. A dirty glow, then nothing. One match wasted.'),
      ],
      sound: 'match',
    };
    if (f.matchesLeft <= 0) out.lose = true;
    return out;
  }
  f.lampLit = true;
  state.won = true;
  return {
    lines: [
      L('Wren', 'The match kisses the wick — and the great lens wakes. Light pours out over the bay, gold and steady.'),
      L('Pip', 'Mrrp. There it is. The Merryweather will see us now. Good work, keeper.'),
    ],
    sound: 'fanfare',
    win: true,
  };
}

export function hintFor(state) {
  const f = state.flags;
  if (f.lampLit) return L('Pip', 'The light is lit, keeper. Go watch it from the window. You earned the view.');
  if (state.scene === 'lamp') {
    if (!f.lensClean) return L('Pip', 'Clean the lens first — a sooty lens eats the light. The cloth hangs by the tower door.');
    if (!f.lampFilled) return L('Pip', 'Fill the tank with the oil can, then strike a match. Order matters.');
    return L('Pip', 'Full tank, clean lens. Strike a match on the lamp. One will do it.');
  }
  if (state.scene === 'cliff') {
    if (!f.keyTaken) return L('Pip', 'The gull has the key. It loves fish more than keys. You have a fish. Do the maths.');
    if (!f.doorOpen) return L('Pip', 'Use the brass key on the tower door. Then climb.');
    return L('Pip', 'Up the tower, keeper. The lamp room is waiting.');
  }
  if (!f.matchesTaken) return L('Pip', 'Matches first — on the table. No matches, no light.');
  if (!f.oilTaken) return L('Pip', 'Take the oil can from the shelf. A dry lamp is just a fancy ornament.');
  if (!f.fishTaken) return L('Pip', 'Take the dried fish from the pantry jar. Trust me. The gull will trade.');
  return L('Pip', 'Out the door, keeper. The cliff path leads to the tower — and the gull.');
}
