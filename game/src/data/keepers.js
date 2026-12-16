// The six current keepers. One of them re-drew the second chart between
// tides, and each keeper betrays a habit: the kind of change they cannot
// resist making. The ledger tallies the kinds you find; accuse the keeper
// whose habit dominates the chart for the deduction bonus.

export const KEEPERS = [
  { id: "shift", name: "Maren Drift", habit: "shift", habitLabel: "slides things sideways",
    colour: "#5cc8e8", sigil: "≈", motto: "Nothing moored is ever quite moored." },
  { id: "vanish", name: "Tomas Undertow", habit: "vanish", habitLabel: "makes things disappear",
    colour: "#9a8ae8", sigil: "◌", motto: "The tide takes. I merely help." },
  { id: "add", name: "Pell Highwater", habit: "add", habitLabel: "adds things that were not there",
    colour: "#7de88a", sigil: "+", motto: "A harbour can always hold one more." },
  { id: "rotate", name: "Sable Compass", habit: "rotate", habitLabel: "turns things askew",
    colour: "#e8a85c", sigil: "↻", motto: "North is a suggestion." },
  { id: "count", name: "Ines Tally", habit: "count", habitLabel: "changes how many there are",
    colour: "#e85c7d", sigil: "#", motto: "Count again. Slowly." },
  { id: "recolor", name: "Rook Lantern", habit: "recolor", habitLabel: "repaints colours & reflections",
    colour: "#e8d45c", sigil: "◐", motto: "Same harbour. Better light." },
];

export function keeperByHabit(habit) {
  return KEEPERS.find((k) => k.habit === habit) || KEEPERS[0];
}
export function keeperById(id) {
  return KEEPERS.find((k) => k.id === id) || KEEPERS[0];
}
