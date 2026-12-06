// shots.js — deterministic states for the maker's screenshots (?shot=start|play|lamp|end).
// Each preset is a real game state reached by the same rules as play: the same
// flags a player would have at that moment, so the render is the game itself.
export function applyShot(state, name) {
  const f = state.flags;
  if (name === 'start') {
    state.scene = 'cottage';
    state.wren.x = 760; state.wren.y = 600;
    f.matchesTaken = true; f.fishTaken = true;
    state.inventory = ['matches', 'fish'];
    return {
      keepX: 760,
      lines: [
        { speaker: 'Pip', text: 'Mrrp. You’re up late, keeper. The lamp’s dark and the boat’s coming in.' },
        { speaker: 'Pip', text: 'The gull took your key again, by the way. I saw the whole crime. I did nothing.' },
      ],
    };
  }
  if (name === 'play') {
    state.scene = 'cliff';
    state.wren.x = 900; state.wren.y = 620; state.wren.dir = -1;
    f.matchesTaken = true; f.oilTaken = true; f.fishTaken = true;
    f.gullFed = true; f.keyTaken = true; f.clothTaken = true; f.pipMet = true;
    state.inventory = ['matches', 'oilcan', 'key', 'cloth'];
    return {
      keepX: 900,
      lines: [
        { speaker: 'Wren', text: 'The brass key! Cold, a bit pecked, and mine again. The tower door won’t stand a chance.' },
      ],
    };
  }
  if (name === 'lamp') {
    state.scene = 'lamp';
    state.wren.x = 460; state.wren.y = 640; state.wren.dir = 1;
    f.matchesTaken = true; f.oilTaken = true; f.clothTaken = true;
    f.doorOpen = true; f.lampFilled = true; f.pipMet = true;
    state.inventory = ['matches', 'cloth'];
    return {
      keepX: 460,
      lines: [
        { speaker: 'Wren', text: 'The great lens is black with soot. Light through this would be a smudge. It needs the cloth.' },
      ],
    };
  }
  if (name === 'end') {
    state.scene = 'lamp';
    state.wren.x = 460; state.wren.y = 640; state.wren.dir = 1;
    f.matchesTaken = true; f.oilTaken = true; f.clothTaken = true;
    f.doorOpen = true; f.lampFilled = true; f.lensClean = true; f.pipMet = true;
    f.lampLit = true;
    state.inventory = ['matches'];
    state.won = true;
    return { keepX: 460, lines: [], overlay: 'win' };
  }
  return null;
}
