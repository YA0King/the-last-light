// The Last Light — game state, puzzle chain and dialogue.
// One source of truth for what Bram has done and what he says next.
// The chain: logbook -> coat (Brass Key) -> cabinet (Oil Can) -> lamp (oil)
//          -> crank (seized: oil the spindle) -> crank (turn) -> the light returns.

export const HOTSPOT_IDS = ['logbook', 'coat', 'cabinet', 'lamp', 'crank', 'window'];

export const DIALOGUE = {
  intro:
    "The lamp went dark at dusk, and the Meridian is coming in through this storm. If she hits the rocks, that's on me. Read my logbook — it's on the desk.",
  logbook:
    "Oil first, then the crank. The can's in the supply cabinet — and the key's in my coat pocket. That's the whole of it, if the crank behaves.",
  key:
    "Good — the brass key. The cabinet's locked tight; this'll open her. The oil can's inside.",
  cabinet:
    "There's the oil. Pour it into the lamp — slow, now — then give the crank wheel a turn. She'll catch.",
  oil:
    "She's drinking it up. Now the crank — steady, and don't force her…",
  seized:
    "Blast — the crank's seized solid with rust. A drop of oil on the spindle would free her. I've oil to spare.",
  crankOiled:
    "There — she moves! Turn her now, and let's bring the light back.",
  win:
    "There she burns! Look at her — the beam's found the Meridian. She's turning away from the rocks. The North Light holds, because of you.",
  windowStorm:
    "Out there, past the rain — the Meridian, running blind for the rocks. She needs the light, and soon.",
  windowSafe:
    "Look at her go — safe around the point, riding the beam home. That's what the light is for.",
  coatEmpty:
    "My old coat. Salt in every seam, and nothing left in the pockets now.",
  cabinetOpen:
    "The cabinet stands open. Everything I need is already in my hands.",
  lampDry:
    "Dry as a bone. The oil can's in the supply cabinet — the key's in my coat pocket.",
  lampFull:
    "She's full now. The crank wheel's the last of it — give her a turn.",
  crankEarly:
    "Oil first, then turn. A dry lamp won't catch, however hard you crank.",
};

/** A fresh game: nothing found, lamp dark, ship still far out. */
export function createGameState() {
  return {
    stage: 'intro', // intro | read | key | cabinet | oil | seized | crankOiled | won
    hasKey: false,
    hasOil: false,
    cabinetOpen: false,
    lampOiled: false,
    crankOiled: false,
    lit: false,
    won: false,
    logbookOpen: false,
    selectedItem: null, // 'key' | 'oil' | null
    dialogue: DIALOGUE.intro,
    ship: 0.06, // 0 = far out, 1 = on the rocks
    shipSafe: false,
    pose: 'idle', // idle | wipe | point | reach
    flash: 0, // lightning flash 0..1, decays in the loop
    shake: 0,
  };
}

/**
 * Apply one hotspot click. Returns what the game should do about it:
 * { say } — the dialogue line to show, { sound } — the sound effect name,
 * { openLogbook } / { closeLogbook } — overlay requests.
 * The same function drives real clicks and the ?shot= staging, so a staged
 * frame is exactly what a player would see after those clicks. It also
 * keeps state.dialogue in step, so the dialogue bar always shows the
 * line of the last thing that happened.
 */
export function applyHotspot(state, id) {
  const result = applyHotspotInner(state, id);
  if (result.say) state.dialogue = result.say;
  return result;
}

function applyHotspotInner(state, id) {
  if (state.won && id !== 'window') {
    return { say: DIALOGUE.win, sound: 'click' };
  }
  switch (id) {
    case 'logbook': {
      if (state.stage === 'intro') state.stage = 'read';
      state.logbookOpen = true;
      return { say: DIALOGUE.logbook, sound: 'page', openLogbook: true };
    }
    case 'coat': {
      if (!state.hasKey) {
        state.hasKey = true;
        state.selectedItem = null;
        if (state.stage === 'read' || state.stage === 'intro') state.stage = 'key';
        state.pose = 'wipe';
        return { say: DIALOGUE.key, sound: 'key' };
      }
      return { say: DIALOGUE.coatEmpty, sound: 'click' };
    }
    case 'cabinet': {
      if (!state.cabinetOpen) {
        if (!state.hasKey) {
          return { say: "Locked tight. The key's in my coat pocket — check the left one.", sound: 'denied' };
        }
        state.cabinetOpen = true;
        state.hasOil = true;
        state.selectedItem = null;
        state.stage = 'cabinet';
        state.pose = 'idle';
        return { say: DIALOGUE.cabinet, sound: 'unlock' };
      }
      return { say: DIALOGUE.cabinetOpen, sound: 'click' };
    }
    case 'lamp': {
      if (!state.lampOiled) {
        if (!state.hasOil) {
          return { say: DIALOGUE.lampDry, sound: 'denied' };
        }
        state.lampOiled = true;
        state.stage = 'oil';
        state.pose = 'wipe';
        return { say: DIALOGUE.oil, sound: 'pour' };
      }
      return { say: DIALOGUE.lampFull, sound: 'click' };
    }
    case 'crank': {
      if (!state.lampOiled) {
        return { say: DIALOGUE.crankEarly, sound: 'denied' };
      }
      if (!state.crankOiled) {
        // The twist: the wheel is seized with rust. A bare click only
        // tells Bram so; the player must choose the Oil Can in the satchel
        // and use it on the crank to work the spindle free.
        if (state.selectedItem === 'oil') {
          state.crankOiled = true;
          state.stage = 'crankOiled';
          state.pose = 'reach';
          return { say: DIALOGUE.crankOiled, sound: 'oil' };
        }
        state.stage = 'seized';
        return { say: DIALOGUE.seized, sound: 'denied' };
      }
      state.lit = true;
      state.won = true;
      state.stage = 'won';
      state.pose = 'point';
      state.shipSafe = true;
      return { say: DIALOGUE.win, sound: 'win' };
    }
    case 'window': {
      return { say: state.won ? DIALOGUE.windowSafe : DIALOGUE.windowStorm, sound: 'click' };
    }
    default:
      return { say: state.dialogue, sound: 'click' };
  }
}

/** The label a hotspot shows on hover, and whether it reads as usable now. */
export function hotspotLabel(state, id) {
  switch (id) {
    case 'logbook': return 'Storm logbook';
    case 'coat': return state.hasKey ? "Bram's coat" : "Bram's coat — something glints";
    case 'cabinet': return state.cabinetOpen ? 'Supply cabinet (open)' : 'Supply cabinet — locked';
    case 'lamp': return state.lampOiled ? 'The great lamp — oiled' : 'The great lamp — dark';
    case 'crank': return state.lampOiled && !state.crankOiled ? 'Crank wheel — seized!' : 'Crank wheel';
    case 'window': return 'The storm outside';
    default: return id;
  }
}
