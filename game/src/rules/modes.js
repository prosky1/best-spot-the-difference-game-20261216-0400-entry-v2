// Game modes: the 24-chart campaign atlas, the date-seeded daily chart,
// and the 90-second rush where every find buys four more seconds.

export const MODES = {
  campaign: {
    id: "campaign", label: "Campaign Atlas",
    blurb: "24 charts · 8 harbours · 288 differences",
  },
  daily: {
    id: "daily", label: "Daily Chart",
    blurb: "One seeded harbour for everyone, today only",
  },
  rush: {
    id: "rush", label: "Rush Tide",
    blurb: "90 seconds · +4s per find · how far can you get?",
  },
};

export function modeRules(mode) {
  return {
    timeLimit: mode === "rush" ? 90 : null, // campaign/daily use chart limit
    findBonusSeconds: mode === "rush" ? 4 : 0,
    accuseBonus: mode !== "rush",
    unlocksNext: mode === "campaign",
  };
}
