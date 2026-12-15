// Level definitions for Twin Lanterns / 双灯夜市.
// Coordinates live in panel space: each picture is PANEL.width x PANEL.height,
// and scenes.js draws the named element centred on (x, y) so a click within
// r pixels of that point counts as finding the difference.

const PANEL = { width: 588, height: 500 };

const LEVELS = [
  {
    id: "night-market",
    title: "Night Market",
    subtitle: "双灯夜市",
    place: "Lantern Lane",
    time: 150,
    hints: 3,
    diffs: [
      { id: "lantern", x: 118, y: 96, r: 46, label: "Lantern colour" },
      { id: "moon", x: 512, y: 64, r: 42, label: "Moon shape" },
      { id: "flag", x: 268, y: 72, r: 42, label: "Bunting flag" },
      { id: "sign", x: 492, y: 168, r: 44, label: "Tea sign character" },
      { id: "cat", x: 438, y: 292, r: 46, label: "Cat on the awning" },
      { id: "steamer", x: 164, y: 360, r: 48, label: "Steamer layers" },
      { id: "price", x: 360, y: 404, r: 44, label: "Price tag" },
    ],
  },
  {
    id: "harbor-dusk",
    title: "Harbor Dusk",
    subtitle: "渔港黄昏",
    place: "Tidewater Pier",
    time: 170,
    hints: 3,
    diffs: [
      { id: "lighthouse", x: 84, y: 110, r: 44, label: "Lighthouse lamp" },
      { id: "sail", x: 286, y: 190, r: 50, label: "Sail stripe" },
      { id: "gull", x: 452, y: 84, r: 42, label: "Extra gull" },
      { id: "fish-sign", x: 500, y: 238, r: 44, label: "Fish sign" },
      { id: "window", x: 196, y: 272, r: 42, label: "Lit window" },
      { id: "boat-name", x: 330, y: 368, r: 46, label: "Boat name board" },
      { id: "barrels", x: 132, y: 398, r: 46, label: "Barrel count" },
      { id: "buoy", x: 512, y: 410, r: 42, label: "Buoy colours" },
    ],
  },
  {
    id: "temple-fair",
    title: "Temple Fair",
    subtitle: "山顶庙会",
    place: "Hilltop Temple",
    time: 190,
    hints: 3,
    diffs: [
      { id: "kite", x: 452, y: 70, r: 44, label: "Kite colour" },
      { id: "bell", x: 294, y: 88, r: 44, label: "Temple bell ribbon" },
      { id: "lantern-pair", x: 96, y: 150, r: 44, label: "Round lantern" },
      { id: "banner", x: 492, y: 160, r: 44, label: "Banner character" },
      { id: "incense", x: 360, y: 330, r: 44, label: "Incense sticks" },
      { id: "mask", x: 512, y: 320, r: 42, label: "Festival mask" },
      { id: "drum", x: 150, y: 386, r: 48, label: "Drum pattern" },
      { id: "stone-lion", x: 84, y: 430, r: 44, label: "Stone lion ribbon" },
      { id: "offering", x: 268, y: 440, r: 44, label: "Orange offering" },
    ],
  },
];

const TOTAL_DIFFS = LEVELS.reduce((sum, level) => sum + level.diffs.length, 0);

function levelByIndex(index) {
  const clamped = Math.max(0, Math.min(LEVELS.length - 1, index | 0));
  return LEVELS[clamped];
}
