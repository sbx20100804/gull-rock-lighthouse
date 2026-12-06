// The Last Light of Gull Rock — shared constants for the whole game.
export const CANVAS_W = 1280;
export const CANVAS_H = 720;
export const FLOOR_Y = 560; // where the keeper's feet walk in the cottage and lamp room
export const WALK_SPEED = 260; // pixels per second
export const START_MATCHES = 3;

// Palette — one warm dusk voice across every scene.
export const PALETTE = {
  duskTop: '#2b3a6b',
  duskMid: '#7a5a7e',
  duskLow: '#e08a5a',
  seaDark: '#1d3350',
  seaLight: '#3f6d8f',
  woodDark: '#4a3220',
  woodMid: '#6e4a2c',
  woodLight: '#8a6238',
  lampGold: '#ffd682',
  cream: '#f3e9d2',
  ink: '#141024',
};

export const SCENE_NAMES = {
  cottage: "The Keeper's Cottage",
  cliff: 'Cliff Path — Gull Rock',
  lamp: 'The Lamp Room',
};

export const OBJECTIVES = {
  start: 'The lamp is dark and the Merryweather is coming in. Find matches, oil and a way up the tower.',
  key: 'The gull has your brass key. Something fishy might win it back.',
  door: 'The tower door is open. Climb up and tend the lamp.',
  lamp: 'Clean the lens, fill the lamp with oil, then strike a match.',
  lit: 'The light is back. The Merryweather will see Gull Rock tonight.',
};
