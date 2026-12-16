// Builds the harbour's furniture: every discrete, nameable thing a chart
// contains. A difference is always a mutation of one of these items, so
// every change can be narrated ("barrels by the crane: 4 → 3") and every
// item knows which keeper habits it can suffer.

const SAIL_COLOURS = ["#c0392b", "#2471a3", "#1e8449", "#b7950b", "#7d3c98", "#ca6f1e", "#148f77"];
const FLAG_COLOURS = ["#e74c3c", "#f39c12", "#2ecc71", "#3498db", "#e91e63", "#f1c40f"];
export const COLOUR_NAMES = {
  "#c0392b": "crimson", "#2471a3": "harbour blue", "#1e8449": "kelp green",
  "#b7950b": "mustard", "#7d3c98": "violet", "#ca6f1e": "rust", "#148f77": "teal",
  "#e74c3c": "scarlet", "#f39c12": "amber", "#2ecc71": "emerald", "#3498db": "sky",
  "#e91e63": "magenta", "#f1c40f": "gold", "#ecf0f1": "bone white", "#2c3e50": "ink",
};
export function colourName(hex) { return COLOUR_NAMES[hex] || "another colour"; }

let uid = 0;
function item(kind, x, y, opts = {}) {
  return {
    id: `it${uid++}`, kind, x, y,
    s: opts.s ?? 1, color: opts.color ?? "#ecf0f1", color2: opts.color2 ?? "#2c3e50",
    count: opts.count ?? 1, rot: opts.rot ?? 0, label: opts.label ?? kind,
    zone: opts.zone ?? "quay", tideGate: opts.tideGate ?? "any",
    floats: !!opts.floats, habits: opts.habits ?? ["shift", "vanish", "recolor"],
    lit: opts.lit ?? true,
  };
}

export function buildItems(rng, harbour, tier) {
  uid = 0;
  const items = [];
  const buildings = [];
  let bx = 14;
  const names = ["chandlery", "net loft", "customs house", "sailmaker", "tide office", "fish hall", "ropewalk"];
  for (let i = 0; i < 7 && bx < 470; i++) {
    // Keep the whole row clear of the lighthouse point at x=524.
    const w = Math.min(rng.int(54, 76), 492 - bx), h = rng.int(96, 168);
    if (w < 40) break;
    const b = { x: bx, w, h, colour: harbour.building[i % harbour.building.length], name: names[i] };
    buildings.push(b);
    const cols = Math.max(2, Math.floor(w / 24));
    items.push(item("windows", bx + w / 2, 292 - h + 34, {
      count: cols + rng.int(0, 2), color: harbour.windowLit, s: w / 72,
      label: `lit windows of the ${b.name}`, zone: "buildings", habits: ["count", "recolor", "vanish"],
    }));
    items.push(item("door", bx + w / 2 + rng.int(-14, 14), 292, {
      color: rng.pick(SAIL_COLOURS), label: `${b.name} door`, zone: "buildings",
      habits: ["recolor", "shift", "vanish"],
    }));
    if (rng.chance(0.75)) items.push(item("awning", bx + w / 2, 292 - rng.int(34, 48), {
      color: rng.pick(SAIL_COLOURS), color2: "#ecf0f1", s: w / 76,
      label: `${b.name} awning`, zone: "buildings", habits: ["recolor", "rotate", "vanish"],
    }));
    if (rng.chance(0.7)) items.push(item("sign", bx + rng.int(12, w - 12), 292 - h - 8, {
      color: rng.pick(FLAG_COLOURS), rot: rng.range(-0.12, 0.12),
      label: `hanging sign over the ${b.name}`, zone: "buildings", habits: ["rotate", "recolor", "shift", "vanish"],
    }));
    if (rng.chance(0.65)) items.push(item("smoke", bx + w - 12, 292 - h - 16, {
      count: rng.int(3, 5), label: `chimney smoke over the ${b.name}`, zone: "sky",
      habits: ["count", "vanish", "shift"],
    }));
    bx += w + rng.int(2, 8);
  }

  // Lighthouse on the point, right of the building row.
  items.push(item("lighthouseLamp", 524, 118, {
    color: harbour.accent, label: "lighthouse lamp", zone: "sky",
    habits: ["recolor", "vanish", "shift"],
  }));
  items.push(item("lighthouseStripes", 524, 196, {
    count: 3, color: "#c0392b", label: "lighthouse stripes", zone: "buildings",
    habits: ["count", "recolor"],
  }));

  // Bunting rows strung between quay poles.
  for (let r = 0; r < 2; r++) {
    items.push(item("bunting", 130 + r * 250, 196 + r * 26, {
      count: rng.int(7, 9), color: FLAG_COLOURS[r * 2], color2: FLAG_COLOURS[r * 2 + 1],
      label: r ? "lower bunting string" : "upper bunting string", zone: "sky",
      habits: ["count", "recolor", "vanish", "shift"],
    }));
  }

  // Boats riding the water; they float with the tide.
  const boatSpots = [[96, 348], [268, 366], [428, 344]];
  const boatNames = ["skiff", "fishing smack", "cutter"];
  boatSpots.forEach(([x, y], i) => {
    items.push(item("boat", x, y, {
      color: rng.pick(SAIL_COLOURS), color2: rng.pick(SAIL_COLOURS), s: 0.9 + i * 0.16,
      label: boatNames[i], zone: "sea", floats: true, habits: ["recolor", "shift", "rotate"],
    }));
    items.push(item("portholes", x, y + 16, {
      count: rng.int(3, 5), color: harbour.windowLit, floats: true,
      label: `${boatNames[i]} portholes`, zone: "sea", habits: ["count", "recolor", "vanish"],
    }));
    items.push(item("reflection", x, y + 44, {
      color: harbour.accent, floats: true, label: `${boatNames[i]} reflection`, zone: "sea",
      habits: ["recolor", "vanish", "shift"],
    }));
  });

  // Quay props: barrels, crates, lamps, the evening crowd.
  const propSpots = [44, 128, 196, 300, 372, 452];
  propSpots.forEach((x, i) => {
    if (i % 2 === 0) items.push(item("barrels", x, 292, {
      count: rng.int(3, 5), color: "#8a5a34", label: ["barrels by the crane", "barrels by the net loft", "barrels at the pier head"][i / 2],
      zone: "quay", habits: ["count", "vanish", "shift"],
    }));
    else items.push(item("crates", x, 292, {
      count: rng.int(2, 4), color: "#a97c50", label: ["crate stack by the customs house", "crates under the awning", "crates by the ropewalk"][(i - 1) / 2],
      zone: "quay", habits: ["count", "vanish", "rotate"],
    }));
  });
  [76, 236, 404, 496].forEach((x, i) => {
    items.push(item("lamp", x, 292, {
      color: harbour.windowLit, label: ["west quay lamp", "middle quay lamp", "east quay lamp", "pier-head lamp"][i],
      zone: "quay", habits: ["recolor", "vanish", "shift"],
    }));
  });
  items.push(item("crowd", 180, 292, { count: rng.int(4, 6), label: "figures on the west quay", zone: "quay", habits: ["count", "vanish", "shift"] }));
  items.push(item("crowd", 420, 292, { count: rng.int(4, 6), label: "figures by the fish hall", zone: "quay", habits: ["count", "vanish", "shift"] }));

  // Sky and sea life.
  items.push(item("birds", rng.int(90, 170), rng.int(52, 84), { count: rng.int(4, 6), label: "gulls over the west roofs", zone: "sky", habits: ["count", "vanish", "shift"] }));
  items.push(item("birds", rng.int(330, 430), rng.int(40, 72), { count: rng.int(3, 5), label: "gulls by the lighthouse", zone: "sky", habits: ["count", "vanish", "shift"] }));
  items.push(item("moon", rng.int(60, 120), rng.int(44, 66), { color: "#f5ecd7", label: "the moon", zone: "sky", habits: ["shift", "recolor", "vanish"] }));
  items.push(item("stars", 300, 46, { count: rng.int(6, 9), color: "#ffffff", label: "bright stars over the harbour", zone: "sky", habits: ["count", "vanish"] }));
  [150, 352].forEach((x, i) => {
    items.push(item("buoy", x, 392, {
      color: rng.pick(FLAG_COLOURS), floats: true, label: i ? "east channel buoy" : "west channel buoy",
      zone: "sea", habits: ["recolor", "shift", "vanish", "rotate"],
    }));
  });

  // Tide-gated secrets: only visible at one end of the gauge.
  items.push(item("mudbank", 210, 404, {
    count: rng.int(3, 5), color: "#e88a5c", tideGate: "low",
    label: "starfish on the exposed mudbank", zone: "sea", habits: ["count", "vanish", "recolor"],
  }));
  items.push(item("anchor", 462, 398, {
    color: "#5e6a72", tideGate: "low", label: "drowned anchor on the harbour floor",
    zone: "sea", habits: ["vanish", "shift", "rotate", "recolor"],
  }));
  items.push(item("lanterns", 300, 356, {
    count: rng.int(4, 6), color: harbour.accent, tideGate: "high", floats: true,
    label: "floating lanterns at high water", zone: "sea", habits: ["count", "recolor", "vanish"],
  }));
  items.push(item("crateFloat", 96, 398, {
    color: "#a97c50", tideGate: "high", floats: true, label: "drifting crate at high water",
    zone: "sea", habits: ["vanish", "shift", "rotate"],
  }));

  return { items, buildings };
}

export const ADDABLE_KINDS = [
  { kind: "buoy", label: "a new channel buoy", zone: "sea", floats: true },
  { kind: "birds", label: "a new flight of gulls", zone: "sky", count: 3 },
  { kind: "barrels", label: "a new stack of barrels", zone: "quay", count: 3 },
  { kind: "lamp", label: "a new quay lamp", zone: "quay" },
  { kind: "crates", label: "a new crate stack", zone: "quay", count: 2 },
  { kind: "sign", label: "a new hanging sign", zone: "buildings" },
];
