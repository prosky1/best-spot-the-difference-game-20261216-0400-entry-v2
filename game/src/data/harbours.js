// The eight harbours of the campaign atlas. Each harbour owns a palette,
// a weather mood and three charts (24 charts, 12 differences each = 288
// registered differences before the endless daily seed even starts).

export const HARBOURS = [
  {
    id: "emberquay", name: "Emberquay", mood: "dusk", chartNames: ["First Bell", "Lantern Row", "The Gloaming"],
    sky: ["#2b1b4d", "#7a2e5a", "#e2703a", "#f7b267"], sea: ["#274b63", "#122c3f"], quay: "#3a2c33",
    building: ["#5a3644", "#6e4250", "#4a2e3e", "#7d4b4a", "#553845"], roof: "#2c1e33",
    windowLit: "#ffd98a", accent: "#ffb35c", silhouette: "#241631",
  },
  {
    id: "aurora", name: "Aurora Sound", mood: "aurora night", chartNames: ["Green Curtain", "Ice Lanterns", "Polar Bell"],
    sky: ["#03101f", "#07304a", "#0b5a52", "#37e0a0"], sea: ["#0a3049", "#041a2c"], quay: "#1d2f3a",
    building: ["#23404f", "#2c4f5e", "#1b3542", "#35606b", "#274857"], roof: "#0e2231",
    windowLit: "#ffe9a8", accent: "#5cf2c0", silhouette: "#06182a",
  },
  {
    id: "dawnmouth", name: "Dawnmouth", mood: "first light", chartNames: ["Pale Water", "Gull Census", "Sun Over Nets"],
    sky: ["#35507a", "#7d8fb8", "#e8b4a0", "#ffd9a0"], sea: ["#3f6d8a", "#23465e"], quay: "#4c4238",
    building: ["#8a6a58", "#9c7a5e", "#75584c", "#a88468", "#836450"], roof: "#4a3428",
    windowLit: "#fff0b8", accent: "#ffcf7d", silhouette: "#33415e",
  },
  {
    id: "gale", name: "Gale Harbour", mood: "storm", chartNames: ["Rain Ledger", "Broken Mooring", "The Howling"],
    sky: ["#1a2433", "#2e4055", "#4a6076", "#7d95a8"], sea: ["#24404f", "#12242f"], quay: "#2c3138",
    building: ["#3d4a57", "#48586a", "#35424e", "#526476", "#414f5e"], roof: "#1c242e",
    windowLit: "#ffd27d", accent: "#9fd4e8", silhouette: "#141d29",
  },
  {
    id: "festival", name: "Festival Pier", mood: "carnival night", chartNames: ["Paper Moons", "The Promenade", "Firework Eve"],
    sky: ["#160f38", "#3a1c63", "#7a2e7a", "#e86a92"], sea: ["#2a2a5e", "#141436"], quay: "#33244a",
    building: ["#4a3068", "#5e3a72", "#3e2a5c", "#6e447e", "#52366a"], roof: "#241540",
    windowLit: "#ffe28a", accent: "#ff8ac2", silhouette: "#1a0f33",
  },
  {
    id: "frost", name: "Frosthaven", mood: "frozen", chartNames: ["Thin Ice", "The Still Fleet", "White Ledger"],
    sky: ["#4a6a8a", "#7d9ab8", "#b8cfe0", "#e8f2f8"], sea: ["#5e8aa8", "#33566e"], quay: "#5e6a72",
    building: ["#7d8a96", "#8a99a6", "#6e7d8a", "#96a6b4", "#7a8a94"], roof: "#45525e",
    windowLit: "#ffd98a", accent: "#bfe8ff", silhouette: "#3d5468",
  },
  {
    id: "coral", name: "Coral Bay", mood: "tropics", chartNames: ["Trade Wind", "The Lagoon", "Salt & Hibiscus"],
    sky: ["#0e4a6e", "#1a7a9a", "#3ab8b0", "#a8ecd8"], sea: ["#12809a", "#0a4a63"], quay: "#6e5a44",
    building: ["#c27d58", "#d4926a", "#b06a4c", "#e0a878", "#c98a5e"], roof: "#6e3a2c",
    windowLit: "#fff3b0", accent: "#ffd166", silhouette: "#0a3a52",
  },
  {
    id: "fog", name: "Fogmere", mood: "fog", chartNames: ["Half Seen", "The Bell Buoy", "Ledger in Fog"],
    sky: ["#3a454e", "#5e6e78", "#8a9aa2", "#c2ced2"], sea: ["#45565e", "#27333a"], quay: "#3d444a",
    building: ["#55636c", "#62727c", "#4a5862", "#6e7e88", "#596a74"], roof: "#2e383e",
    windowLit: "#ffdf9e", accent: "#e8e2c8", silhouette: "#2c363e",
  },
];

export const CHARTS_PER_HARBOUR = 3;
export const TOTAL_CHARTS = HARBOURS.length * CHARTS_PER_HARBOUR;
export const DIFFS_PER_CHART = 12;
export const TOTAL_DIFFS = TOTAL_CHARTS * DIFFS_PER_CHART;
