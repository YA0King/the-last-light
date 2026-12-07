// The Last Light — screenshot staging behind ?shot=start|cover|win.
// Each scene plays the real puzzle forward from a fresh state by calling
// the same applyHotspot the mouse clicks call, so the frame is exactly
// what a player sees after those clicks. Time is frozen, so the frame is
// deterministic: the same shot always renders the same pixels.
import { applyHotspot, createGameState } from './state.js';

export const SHOT_TIME = 6.4; // frozen seconds: rain mid-fall, candle lit

/**
 * Set up `state` for the named shot and return the dialogue line to show.
 * Unknown names stage the start scene.
 */
export function stageShot(name, state) {
  const fresh = createGameState();
  Object.assign(state, fresh);
  state.frozen = true;
  if (name === 'cover') {
    // Mid-game, at its most complete: logbook read, key and oil in the
    // satchel, cabinet standing open, lamp oiled and waiting for the crank.
    applyHotspot(state, 'logbook');
    state.logbookOpen = false;
    applyHotspot(state, 'coat');
    applyHotspot(state, 'cabinet');
    applyHotspot(state, 'lamp');
    state.ship = 0.45;
    state.pose = 'wipe';
    return state.dialogue;
  }
  if (name === 'win') {
    applyHotspot(state, 'logbook');
    state.logbookOpen = false;
    applyHotspot(state, 'coat');
    applyHotspot(state, 'cabinet');
    applyHotspot(state, 'lamp');
    applyHotspot(state, 'crank'); // seized — the spindle sticks
    state.selectedItem = 'oil';
    applyHotspot(state, 'crank'); // a drop of oil frees her
    state.selectedItem = null;
    applyHotspot(state, 'crank'); // turns her — the light returns
    state.ship = 0.62;
    return state.dialogue;
  }
  // start: the opening frame, lamp dark, satchel empty.
  state.ship = 0.12;
  return state.dialogue;
}
