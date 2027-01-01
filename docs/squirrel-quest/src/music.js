/*
 * Copyright (c) 2026 Branden Archer. All rights reserved.
 * Licensed under the BSD 3-Clause License; see LICENSE in the project root.
 * SPDX-License-Identifier: BSD-3-Clause
 */

/**
 * Multi-theme Web Audio API soundtrack engine for Squirrel Quest (100% locally synthesized).
 * Every music theme is registered in MUSIC_THEMES so the soundboard stays automatically
 * in sync as new themes are added for future stages.
 */

export const MUSIC_THEMES = [
  {
    id: "title",
    label: "Title Screen — Woodland Grotto",
    mood: "Serene Ambient",
    description: "Swaying canopy breeze, open-fifth pads, echoing harp drops, and breathy forest flute.",
  },
  {
    id: "grassland",
    label: "Stage 1 — Sunlit Grassland",
    mood: "Sunny Adventure",
    description: "Wide-open daytime overworld melody with acoustic lute, walking bass, and light travel pulse.",
  },
  {
    id: "forest",
    label: "Stage 2 — Deep Woodland",
    mood: "Mysterious & Adventurous",
    description: "Dappled A-Dorian woodland trek with echoing forest flute, shimmering harp, mossy bass, and soft woodland percussion.",
  },
  {
    id: "ocean",
    label: "Stage 3 — Coral Caverns",
    mood: "Aquatic & Buoyant",
    description: "Swaying 3/4 underwater waltz with shimmering pearl chimes, flowing coral harp arpeggios, and deep warm currents.",
  },
  {
    id: "volcano",
    label: "Stage 4 — Molten Caldera",
    mood: "Fiery & Driving",
    description: "Rhythmic D-Phrygian volcanic trek with forge-brass melody, crackling ember arpeggios, molten bass, and tribal anvil drums.",
  },
  {
    id: "mine",
    label: "Stage 5 — Deep Infected Mine",
    mood: "Dark & Subterranean",
    description: "Echoing C-minor cavern exploration with water-drop celesta chimes, hollow subterranean bass, distant pickaxe clinks, and brooding mine pads.",
  },
  {
    id: "snowy_peaks",
    label: "Stage 6 — Snowy Peaks",
    mood: "Crisp & Magical",
    description: "Sparkling D-major/B-minor alpine trek with crystalline frost celesta, cascading snow-harp arpeggios, shimmering aurora pads, soft sleigh-bell dust, and highland breeze.",
  },
  {
    id: "swamp",
    label: "Stage 7 — Dreary Swamp / Bog",
    mood: "Dreary & Haunting",
    description: "Mournful E-Phrygian bog dirge with hollow marsh-reed melody, murky plucked mud-harp, heavy slogging bass, misty minor pads, hollow log taps, and distant bullfrog croaks.",
  },
  {
    id: "miniboss",
    label: "Miniboss — Guardian Encounter",
    mood: "Dark & Ominous",
    description: "Heavy dread with minor/diminished drones, creeping pulse, and subterranean war drums.",
  },
  {
    id: "boss",
    label: "Stage Boss — Grand Showdown",
    mood: "Glorious & Intense",
    description: "Heroic, high-energy duel with soaring brass fanfares, galloping strings, pounding timpani, and snare.",
  },
  {
    id: "intermission",
    label: "Between Stages — Campfire Tally",
    mood: "Simple & Rewarding",
    description: "Gentle, stage-independent rest melody with warm harp arpeggios and soft bell chimes.",
  },
];

const VALID_THEME_IDS = new Set(MUSIC_THEMES.map((t) => t.id));

const NOTE_FREQ = {
  Ab1: 51.91,
  A1: 55.0,
  Bb1: 58.27,
  B1: 61.74,
  C2: 65.41,
  Cs2: 69.3,
  D2: 73.42,
  Eb2: 77.78,
  E2: 82.41,
  F2: 87.31,
  Fs2: 92.5,
  Gb2: 92.5,
  G2: 98.0,
  Ab2: 103.83,
  A2: 110.0,
  Bb2: 116.54,
  B2: 123.47,
  C3: 130.81,
  Cs3: 138.59,
  D3: 146.83,
  Ds3: 155.56,
  Eb3: 155.56,
  E3: 164.81,
  F3: 174.61,
  Fs3: 185.0,
  Gb3: 185.0,
  G3: 196.0,
  Gs3: 207.65,
  Ab3: 207.65,
  A3: 220.0,
  Bb3: 233.08,
  B3: 246.94,
  C4: 261.63,
  Cs4: 277.18,
  D4: 293.66,
  Ds4: 311.13,
  Eb4: 311.13,
  E4: 329.63,
  F4: 349.23,
  Fs4: 369.99,
  G4: 392.0,
  Gs4: 415.3,
  Ab4: 415.3,
  A4: 440.0,
  Bb4: 466.16,
  B4: 493.88,
  C5: 523.25,
  Cs5: 554.37,
  D5: 587.33,
  Ds5: 622.25,
  Eb5: 622.25,
  E5: 659.25,
  F5: 698.46,
  Fs5: 739.99,
  G5: 783.99,
  Gs5: 830.61,
  A5: 880.0,
  B5: 987.77,
  C6: 1046.5,
  D6: 1174.66,
};

/* ==================== THEME 1: AMBIENT FOREST TITLE ==================== */

const TITLE_FLUTE = [
  null, null, "B4", null, null, "E5", null, "Fs5",
  "G5", null, null, null, "Fs5", null, "E5", null,

  "D5", null, null, null, null, null, "B4", null,
  "A4", null, null, "B4", "D5", null, null, null,

  null, null, "E5", null, "G5", null, "A5", null,
  "G5", null, null, "Fs5", "E5", null, null, null,

  "D5", null, null, "B4", "A4", null, null, null,
  "B4", null, null, null, null, null, null, null,
];

const TITLE_HARP = [
  "E4", null, null, "B4", null, null, "Fs5", null,
  null, "G4", null, null, "B4", null, null, null,

  "C4", null, null, "G4", null, null, "D5", null,
  null, "A4", null, null, "Fs4", null, null, null,

  "A3", null, null, "E4", null, null, "B4", null,
  null, "C5", null, null, "G4", null, null, null,

  "B3", null, null, "Fs4", null, null, "A4", null,
  null, "E4", null, null, "B4", null, null, null,
];

const TITLE_PADS = {
  0: ["E3", "B3", "Fs4"],
  8: ["E3", "B3", "G4"],
  16: ["C3", "G3", "D4"],
  24: ["D3", "A3", "E4"],
  32: ["A2", "E3", "B3"],
  40: ["C3", "G3", "E4"],
  48: ["B2", "Fs3", "D4"],
  56: ["E3", "B3", "Fs4"],
};

/* ==================== THEME 2: SUNLIT GRASSLAND ADVENTURE ==================== */

// 64 crisp eighth-notes (~0.21s each = ~142 BPM breezy sunlit marching adventure in G Major!)
const GRASS_LEAD = [
  // Phrase A: Wide-open sunlit horizon (G -> D/F# -> Em -> C)
  "D5", null, "G5", null, "A5", "B5", "D6", null,
  "B5", null, "A5", "G5", "A5", null, null, null,
  "G5", null, "E5", "G5", "B5", null, "A5", "G5",
  "E5", null, "G5", null, "D5", null, null, null,

  // Phrase A2: Brave step over the meadow hills (C -> G -> Am -> D -> G)
  "E5", "Fs5", "G5", null, "C6", null, "B5", "A5",
  "B5", null, "G5", null, "D5", null, "G5", null,
  "A5", null, "B5", "A5", "G5", null, "Fs5", "E5",
  "Fs5", null, "A5", null, "D5", null, null, null,

  // Phrase B: Soaring open-sky chorus (C -> D -> G -> Em -> C -> D -> G)
  "C6", null, "B5", "A5", "G5", null, "E5", null,
  "A5", null, "G5", "Fs5", "D5", null, "A5", null,
  "B5", null, "D6", null, "B5", "A5", "G5", "E5",
  "G5", null, "A5", null, "B5", null, null, null,

  // Phrase B2: Sunny cadence home to the trail
  "C6", null, "G5", "E5", "A5", null, "G5", "Fs5",
  "G5", null, "D5", "B4", "E5", null, "G5", null,
  "A5", null, "B5", "C6", "D6", null, "A5", "B5",
  "G5", null, null, null, null, null, null, null,
];

// Breezy acoustic lute/harp chord strums on off-beats & arpeggios
const GRASS_LUTE = [
  "G4", null, "B4", "D5", "G4", null, "B4", "D5",
  "Fs4", null, "A4", "D5", "Fs4", null, "A4", "D5",
  "E4", null, "G4", "B4", "E4", null, "G4", "B4",
  "C4", null, "E4", "G4", "D4", null, "G4", "B4",

  "C4", null, "E4", "G4", "C4", null, "E4", "G4",
  "G4", null, "B4", "D5", "G4", null, "B4", "D5",
  "A4", null, "C5", "E5", "A4", null, "C5", "E5",
  "D4", null, "Fs4", "A4", "D4", "Fs4", "A4", null,

  "C4", null, "E4", "G4", "C4", null, "E4", "G4",
  "D4", null, "Fs4", "A4", "D4", null, "Fs4", "A4",
  "G4", null, "B4", "D5", "E4", null, "G4", "B4",
  "E4", null, "G4", "B4", "D4", null, "G4", "B4",

  "C4", null, "E4", "G4", "D4", null, "Fs4", "A4",
  "G4", null, "B4", "D5", "E4", null, "G4", "B4",
  "A4", null, "C5", "E5", "D4", null, "Fs4", "A4",
  "G4", "B4", "D5", "G5", null, null, null, null,
];

// Grounded traveling bass line
const GRASS_BASS = [
  "G2", null, null, "D3", "G2", null, "B2", null,
  "D3", null, null, "A2", "D3", null, "Fs3", null,
  "E3", null, null, "B2", "E3", null, "G3", null,
  "C3", null, "G2", null, "D3", null, "A2", null,

  "C3", null, null, "G2", "C3", null, "E3", null,
  "G2", null, null, "D3", "G2", null, "B2", null,
  "A2", null, null, "E3", "A2", null, "C3", null,
  "D3", null, "A2", null, "D3", null, "Fs3", null,

  "C3", null, null, "G2", "C3", null, "E3", null,
  "D3", null, null, "A2", "D3", null, "Fs3", null,
  "G2", null, "D3", null, "E3", null, "B2", null,
  "E3", null, "B2", null, "G2", null, "D3", null,

  "C3", null, "G2", null, "D3", null, "A2", null,
  "G2", null, "D3", null, "E3", null, "B2", null,
  "A2", null, "E3", null, "D3", null, "A2", null,
  "G2", null, "D3", null, "G2", null, null, null,
];

/* ==================== THEME 2B: DEEP WOODLAND ADVENTURE (STAGE 2: THE FOREST) ==================== */

// 64 evocative eighth-notes (~0.23s each = ~130 BPM mysterious yet brave A Dorian woodland trek!)
const FOREST_LEAD = [
  // Bars 1-2: Stepping beneath towering mossy trunks (Am -> D/F# -> G -> Em)
  "E5", null, "A5", null, "G5", "Fs5", "E5", null,
  "D5", null, "E5", "Fs5", "D5", null, null, null,
  "C5", null, "D5", "E5", "G5", null, "Fs5", "E5",
  "D5", null, "B4", null, "E5", null, null, null,

  // Bars 3-4: Glowing creeks & ancient branches (Am -> C -> D -> Bm -> Am)
  "A5", null, "G5", "E5", "C6", null, "B5", "A5",
  "G5", null, "E5", null, "Fs5", null, "A5", null,
  "G5", null, "Fs5", "E5", "D5", null, "C5", "B4",
  "A4", null, "C5", "E5", "A5", null, null, null,
];

// Shimmering forest harp arpeggios weaving through the canopy
const FOREST_HARP = [
  "A3", "E4", "A4", "C5", "A3", "E4", "B4", "E4",
  "D4", "Fs4", "A4", "D5", "D4", "Fs4", "A4", "Fs4",
  "G3", "D4", "G4", "B4", "E3", "B3", "E4", "G4",
  "B3", "D4", "Fs4", "B4", "E3", "B3", "E4", null,

  "A3", "E4", "A4", "C5", "C4", "G4", "C5", "E4",
  "G3", "D4", "G4", "B4", "D4", "Fs4", "A4", "D5",
  "G3", "B3", "D4", "G4", "E3", "B3", "E4", "G4",
  "A3", "E4", "A4", "C5", "A4", "E4", null, null,
];

// Deep mossy woodland bass
const FOREST_BASS = [
  "A2", null, null, "E3", "A2", null, "C3", null,
  "D3", null, null, "A2", "D3", null, "Fs3", null,
  "G2", null, null, "D3", "E3", null, "B2", null,
  "B2", null, "Fs3", null, "E3", null, "B2", null,

  "A2", null, null, "E3", "C3", null, "G2", null,
  "G2", null, null, "D3", "D3", null, "A2", null,
  "G2", null, "D3", null, "E3", null, "B2", null,
  "A2", null, "E3", null, "A2", null, null, null,
];

const FOREST_PADS = {
  0: ["A2", "E3", "C4"],
  8: ["D3", "A3", "Fs4"],
  16: ["G2", "D3", "B3"],
  24: ["E3", "B3", "G4"],
  32: ["A2", "E3", "C4"],
  40: ["G2", "D3", "B3"],
  48: ["E3", "B3", "G4"],
  56: ["A2", "E3", "C4"],
};

/* ==================== THEME 2C: CORAL CAVERNS WALTZ (STAGE 3: THE OCEAN) ==================== */

// 48 buoyant 3/4 eighth-notes (8 swaying bars of 6 steps @ 0.24s) in shimmering C Major / F Lydian!
const OCEAN_LEAD = [
  // Bars 1-2: Floating into sunlit turquoise coral caves (Cmaj7 -> Em7)
  "G5", null, "E5", "G5", "C6", null,
  "B5", null, "G5", "E5", "D5", null,
  // Bars 3-4: Drifting over glowing kelp & bubble vents (Fmaj7 -> G6)
  "A5", null, "F5", "A5", "G5", null,
  "E5", null, "D5", null, null, null,
  // Bars 5-6: Deeper reef mystery & playful current (Am7 -> Fmaj7)
  "E5", null, "G5", "A5", "C6", null,
  "A5", null, "G5", "F5", "E5", null,
  // Bars 7-8: Buoyant swell home (Dm7 -> G7 -> Cmaj7)
  "D5", null, "F5", "A5", "G5", "B5",
  "C6", null, null, "G5", null, null,
];

const OCEAN_HARP = [
  "C4", "G4", "E4", "B4", "G4", "E4",
  "E4", "B4", "G4", "D5", "B4", "G4",
  "F4", "C5", "A4", "E5", "C5", "A4",
  "G4", "D5", "B4", "D5", "G4", "B4",

  "A3", "E4", "C5", "G4", "E4", "C4",
  "F3", "C4", "A4", "E4", "C4", "A3",
  "D4", "A4", "F4", "G4", "D5", "B4",
  "C4", "G4", "E5", "C5", "G4", "E4",
];

const OCEAN_BASS = [
  "C3", null, null, "G2", null, null,
  "E3", null, null, "B2", null, null,
  "F2", null, null, "C3", null, null,
  "G2", null, null, "D3", null, null,

  "A2", null, null, "E3", null, null,
  "F2", null, null, "C3", null, null,
  "D3", null, null, "G2", null, null,
  "C3", null, null, "G2", null, null,
];

const OCEAN_PADS = {
  0: ["C3", "G3", "B3"],
  6: ["E3", "B3", "D4"],
  12: ["F3", "C4", "E4"],
  18: ["G3", "D4", "B4"],
  24: ["A2", "E3", "G3"],
  30: ["F2", "C3", "A3"],
  36: ["D3", "A3", "F4"],
  42: ["C3", "G3", "E4"],
};

/* ==================== THEME 3: DARK OMINOUS MINIBOSS (LOST ROBOT) ==================== */

// 64 heavy stalking steps (~0.225s each) in dark D Locrian / Phrygian / Diminished (no bright major triads!)
const MINIBOSS_LEAD = [
  // Bars 1-2: Creeping dread in the shadow of the Stone Temple (Dm -> D dim tritone)
  "D4", null, null, null, "Eb4", null, "D4", null,
  "Ab3", null, null, null, "G3", null, "F3", null,

  // Bars 3-4: Cold mechanical menace (Ebm -> A dim7 tension)
  "Gb3", null, null, "F3", "Eb3", null, null, null,
  "A3", null, null, "Bb3", "A3", null, "Eb4", null,

  // Bars 5-6: Heavy looming confrontation (Gm -> Ab diminished)
  "D4", null, null, "C4", "Bb3", null, "A3", null,
  "Ab3", null, null, "F3", "D4", null, "Ab3", null,

  // Bars 7-8: Unresolved dark tritone descent back to D
  "Eb4", null, null, "D4", "Cs4", null, "Bb3", null,
  "A3", null, "Ab3", null, "G3", null, "Eb3", null,
];

// Low, muted creeping half-step / tritone ostinato (replaces upbeat bouncy arpeggio)
const MINIBOSS_PULSE = [
  "D3", null, "Eb3", null, "D3", null, "Ab2", null,
  "D3", null, "F3", null, "Ab2", null, "G2", null,

  "Eb3", null, "Gb3", null, "Eb3", null, "Bb2", null,
  "A2", null, "Eb3", null, "Cs3", null, "Bb2", null,

  "G2", null, "Bb2", null, "D3", null, "Ab2", null,
  "Ab2", null, "D3", null, "F3", null, "Ab2", null,

  "Eb3", null, "A2", null, "Gb3", null, "Eb3", null,
  "A2", null, "Bb2", null, "Eb3", null, "A2", null,
];

const MINIBOSS_BASS = [
  "D2", null, null, null, "D2", null, "Eb2", null,
  "D2", null, null, null, "Ab1", null, "G2", null,

  "Eb2", null, null, null, "Gb2", null, "Eb2", null,
  "A1", null, null, null, "Eb2", null, "A1", null,

  "G2", null, null, null, "Bb1", null, "G2", null,
  "Ab1", null, null, null, "D2", null, "Ab1", null,

  "Eb2", null, null, null, "A1", null, "Eb2", null,
  "A1", null, null, "Bb1", "A1", null, "Ab1", null,
];

// Pure dark minor, diminished, and tritone organ/drone chords (zero major triads!)
const MINIBOSS_PADS = {
  0: ["D2", "A2", "F3"],
  8: ["D2", "Ab2", "F3"],
  16: ["Eb2", "Bb2", "Gb3"],
  24: ["A1", "Eb3", "Cs3"],
  32: ["G2", "D3", "Bb3"],
  40: ["Ab2", "D3", "F3"],
  48: ["Eb2", "A2", "Gb3"],
  56: ["A1", "E2", "Bb2"],
};

/* ==================== THEME 4: GLORIOUS & INTENSE STAGE BOSS ==================== */

// 64 high-energy heroic eighth-notes (~0.155s each = ~193 BPM decisive JRPG boss showdown!)
const BOSS_LEAD = [
  // Bars 1-2: Noble heroic brass fanfare — Em -> D
  "E5", null, "B4", "E5", "G5", null, "Fs5", "E5",
  "Fs5", null, "D5", "Fs5", "A5", null, "G5", "Fs5",

  // Bars 3-4: Surging challenge & royal power — C -> B7
  "G5", null, "E5", "G5", "B5", null, "A5", "G5",
  "Fs5", null, "Ds5", "Fs5", "B5", null, null, null,

  // Bars 5-6: Radiant glorious climax — C -> D -> G -> Em
  "C6", null, "B5", "A5", "G5", null, "E5", "G5",
  "A5", null, "B5", "A5", "G5", "Fs5", "E5", "D5",

  // Bars 7-8: Hero rises to the challenge! — C -> D -> B7 -> surge back to E5
  "E5", null, "G5", "A5", "B5", null, "A5", "G5",
  "Fs5", "G5", "A5", "B5", "B5", null, "Ds5", null,
];

// Relentless galloping orchestral strings ostinato driving every beat
const BOSS_STRINGS = [
  "E4", "E4", "G4", "E4", "B4", "E4", "G4", "B4",
  "D4", "D4", "Fs4", "D4", "A4", "D4", "Fs4", "A4",

  "C4", "C4", "E4", "C4", "G4", "C4", "E4", "G4",
  "B3", "B3", "Ds4", "B3", "Fs4", "B3", "Ds4", "Fs4",

  "C4", "C4", "E4", "G4", "C5", "G4", "E4", "C4",
  "D4", "D4", "Fs4", "A4", "D5", "A4", "Fs4", "D4",

  "C4", "E4", "G4", "E4", "D4", "Fs4", "A4", "Fs4",
  "B3", "Ds4", "Fs4", "B4", "B3", "Ds4", "Fs4", "B4",
];

// Driving, punchy heroic bass gallop
const BOSS_BASS = [
  "E2", "E2", null, "B2", "E2", null, "G2", "B2",
  "D2", "D2", null, "A2", "D2", null, "Fs2", "A2",

  "C2", "C2", null, "G2", "C2", null, "E2", "G2",
  "B1", "B1", null, "Fs2", "B1", null, "Ds3", "Fs2",

  "C2", "C2", "G2", "C2", "C2", null, "G2", "E2",
  "D2", "D2", "A2", "D2", "D2", null, "A2", "Fs2",

  "C2", null, "G2", "C2", "D2", null, "A2", "D2",
  "B1", "B1", "Fs2", "B1", "B1", null, "Fs2", "B1",
];

// Glorious orchestral brass/choir chord swells
const BOSS_PADS = {
  0: ["E3", "B3", "G4"],
  8: ["D3", "A3", "Fs4"],
  16: ["C3", "G3", "E4"],
  24: ["B2", "Fs3", "Ds4"],
  32: ["C3", "G3", "E4"],
  40: ["D3", "A3", "Fs4"],
  48: ["C3", "G3", "E4"],
  56: ["B2", "Fs3", "Ds4"],
};

/* ==================== THEME 5: BETWEEN-STAGES CAMPFIRE TALLY ==================== */

// 32 calm, simple quarter/eighth steps (~0.28s each) in warm C Major / A Minor (stage-independent!)
const INTERMISSION_LEAD = [
  "E5", null, "G5", null, "C6", null, "B5", null,
  "A5", null, "G5", null, "E5", null, null, null,
  "F5", null, "A5", null, "G5", null, "E5", null,
  "D5", null, "E5", null, "C5", null, null, null,
];

const INTERMISSION_HARP = [
  "C4", "E4", "G4", "E4", "C4", "E4", "G4", "E4",
  "A3", "C4", "E4", "C4", "A3", "C4", "E4", "C4",
  "F3", "A3", "C4", "A3", "G3", "B3", "D4", "B3",
  "G3", "B3", "D4", "G4", "C4", "E4", "G4", null,
];

const INTERMISSION_BASS = [
  "C3", null, null, null, "G2", null, null, null,
  "A2", null, null, null, "E2", null, null, null,
  "F2", null, null, null, "G2", null, null, null,
  "G2", null, null, null, "C3", null, null, null,
];

/* ==================== THEME 6: STAGE 4 VOLCANO (MOLTEN CALDERA) ==================== */

// 64 energetic eighth-note steps (~0.195s each) in D Phrygian / D Minor — driving, fiery & adventurous!
const VOLCANO_LEAD = [
  "D5", null, "Eb5", "D5", "A4", null, "C5", null,
  "D5", null, "F5", "E5", "D5", null, null, null,
  "G5", null, "F5", "Eb5", "D5", null, "C5", "Bb4",
  "A4", null, "Bb4", "C5", "A4", null, null, null,
  "D5", null, "F5", "G5", "A5", null, "G5", "F5",
  "Eb5", null, "D5", "C5", "Bb4", null, "D5", null,
  "C5", null, "Bb4", "A4", "G4", null, "Bb4", "A4",
  "Cs5", null, "E5", "D5", "D5", null, null, null,
];

const VOLCANO_ARP = [
  "D4", "A4", "F4", "A4", "D4", "A4", "Eb4", "A4",
  "D4", "A4", "F4", "A4", "C4", "G4", "D4", "A4",
  "G3", "D4", "Bb4", "D4", "Eb4", "Bb4", "G4", "Bb4",
  "A3", "E4", "Cs4", "E4", "A3", "E4", "A4", null,
  "D4", "A4", "F4", "A4", "F4", "C5", "A4", "C5",
  "Eb4", "Bb4", "G4", "Bb4", "Bb3", "F4", "D4", "F4",
  "C4", "G4", "Eb4", "G4", "G3", "D4", "Bb3", "D4",
  "A3", "E4", "Cs5", "A4", "D4", "A4", "D5", null,
];

const VOLCANO_BASS = [
  "D2", null, "D2", "A2", "D2", null, "Eb2", null,
  "D2", null, "D2", "F2", "D2", null, "C2", null,
  "G2", null, "G2", "D3", "Eb2", null, "Bb2", null,
  "A2", null, "E2", null, "A2", null, "G2", "E2",
  "D2", null, "D2", "A2", "F2", null, "C3", null,
  "Eb2", null, "Bb2", null, "Bb1", null, "F2", null,
  "C2", null, "G2", null, "G2", null, "D2", null,
  "A1", null, "E2", "A2", "D2", null, "A2", null,
];

const VOLCANO_PADS = {
  0: ["D3", "A3", "F4"],
  8: ["D3", "A3", "Eb4"],
  16: ["G2", "D3", "Bb3"],
  24: ["A2", "E3", "Cs4"],
  32: ["D3", "A3", "F4"],
  40: ["Eb3", "Bb3", "G4"],
  48: ["C3", "G3", "Eb4"],
  56: ["A2", "E3", "Cs4"],
};

/* ==================== THEME 7: STAGE 5 MINE (DEEP INFECTED MINE) ==================== */

// 64 atmospheric subterranean eighth-note steps (~0.25s each) in C Natural Minor —
// echoing water-drop cavern chimes, hollow underground bass, distant pickaxe clinks & brooding pads.
const MINE_LEAD = [
  "C5", null, null, "Eb5", null, null, "G5", null,
  "Fs5", null, "G5", null, "Eb5", null, null, null,
  "F5", null, null, "Eb5", "D5", null, "C5", null,
  "Bb4", null, null, "G4", null, null, null, null,
  "Ab4", null, null, "C5", null, null, "Eb5", null,
  "D5", null, "C5", null, "G4", null, null, null,
  "F4", null, "Ab4", null, "C5", null, "Eb5", "D5",
  "C5", null, "G4", null, "C5", null, null, null,
];

const MINE_ARP = [
  "C3", null, "G3", "Eb4", null, "G3", "C4", null,
  "C3", null, "G3", "Fs4", null, "G3", "Eb4", null,
  "F3", null, "C4", "Ab4", null, "C4", "F4", null,
  "G3", null, "D4", "Bb4", null, "D4", "G4", null,
  "Ab2", null, "Eb3", "C4", null, "Eb3", "Ab3", null,
  "G2", null, "D3", "B3", null, "D3", "G3", null,
  "F2", null, "C3", "Ab3", "G2", null, "D3", "B3",
  "C3", null, "G3", "Eb4", "C4", null, null, null,
];

const MINE_BASS = [
  "C2", null, null, null, "G2", null, null, null,
  "C2", null, null, null, "Eb2", null, null, null,
  "F2", null, null, null, "C2", null, null, null,
  "G2", null, null, null, "D2", null, null, null,
  "Ab1", null, null, null, "Eb2", null, null, null,
  "G2", null, null, null, "D2", null, null, null,
  "F2", null, null, null, "G2", null, null, null,
  "C2", null, null, null, "G2", null, "C2", null,
];

const MINE_PADS = {
  0: ["C3", "G3", "Eb4"],
  16: ["F2", "C3", "Ab3"],
  24: ["G2", "D3", "Bb3"],
  32: ["Ab2", "Eb3", "C4"],
  40: ["G2", "D3", "B3"],
  48: ["F2", "C3", "Ab3"],
  56: ["C3", "G3", "Eb4"],
};

/* ==================== THEME 10: STAGE 6 SNOWY PEAKS ==================== */

// 64 crisp alpine eighth-note steps (~0.215s each) in D Major / B Minor —
// sparkling frost celesta melody, cascading snow-harp arpeggios, shimmering aurora pads,
// warm highland cello bass, and crisp sleigh-bell dust!
const SNOW_LEAD = [
  // Phrase A: Crisp mountain sunrise (Bm7 -> Gmaj7 -> Dmaj7 -> Aadd9)
  "Fs5", null, "B5", null, "A5", "Fs5", "E5", null,
  "D5", null, "E5", "Fs5", "A5", null, null, null,
  "B5", null, "D6", null, "A5", "Fs5", "E5", "D5",
  "E5", null, "Fs5", null, "A5", null, null, null,

  // Phrase B: Soaring aurora ridge (Em7 -> Bm7 -> Gmaj7 -> A7sus4 -> D)
  "G5", null, "B5", "A5", "G5", null, "Fs5", "E5",
  "Fs5", null, "D5", "B4", "D5", null, "Fs5", null,
  "G5", null, "A5", "B5", "D6", null, "A5", "Fs5",
  "E5", null, "Fs5", "E5", "D5", null, null, null,
];

const SNOW_ARP = [
  "B3", "Fs4", "D5", "Fs4", "B3", "Fs4", "D5", "Fs4",
  "G3", "D4", "B4", "D4", "G3", "D4", "B4", "D4",
  "D3", "A3", "Fs4", "A3", "D3", "A3", "Fs4", "A3",
  "A3", "E4", "B4", "E4", "A3", "E4", "Cs5", "E4",

  "E3", "B3", "G4", "B3", "E3", "B3", "G4", "B3",
  "B3", "Fs4", "D5", "Fs4", "B3", "Fs4", "D5", "Fs4",
  "G3", "D4", "B4", "D4", "A3", "E4", "Cs5", "E4",
  "D3", "A3", "Fs4", "A3", "D4", "Fs4", "A4", null,
];

const SNOW_BASS = [
  "B2", null, null, "Fs2", "B2", null, "D3", null,
  "G2", null, null, "D3", "G2", null, "B2", null,
  "D2", null, null, "A2", "D3", null, "Fs2", null,
  "A2", null, null, "E2", "A2", null, "Cs3", null,

  "E2", null, null, "B2", "E3", null, "G2", null,
  "B2", null, null, "Fs2", "B2", null, "D3", null,
  "G2", null, "D3", null, "A2", null, "E2", null,
  "D2", null, "A2", null, "D2", null, null, null,
];

const SNOW_PADS = {
  0: ["B2", "Fs3", "D4", "A4"],
  8: ["G2", "D3", "B3", "Fs4"],
  16: ["D3", "A3", "Fs4"],
  24: ["A2", "E3", "B3", "Cs4"],
  32: ["E3", "B3", "G4"],
  40: ["B2", "Fs3", "D4"],
  48: ["G2", "D3", "B3"],
  52: ["A2", "E3", "Cs4"],
  56: ["D3", "A3", "Fs4"],
};

/* ==================== THEME 11: STAGE 7 DREARY SWAMP / BOG ==================== */

// 64 slow dreary E-Phrygian / E-minor steps (~0.275s each) —
// mournful hollow marsh-reed melody, murky plucked mud-harp, heavy slogging bass,
// dreary misty pads, damp hollow log taps, and distant bullfrog croak echoes!
const SWAMP_LEAD = [
  // Phrase A: Fog creeping over still dark water (Em -> Fmaj7 -> Em -> Dm7)
  "E4", null, null, "F4", "E4", null, "B3", null,
  "C4", null, null, "B3", "A3", null, null, null,
  "E4", null, "G4", null, "F4", null, "E4", "D4",
  "C4", null, "B3", null, "E4", null, null, null,

  // Phrase B: Deep sinking quagmire sigh (Am7 -> Fmaj7 -> B7sus4 -> Em)
  "A4", null, null, "G4", "F4", null, "E4", null,
  "D4", null, "F4", null, "E4", null, "C4", null,
  "B3", null, "C4", "D4", "F4", null, "E4", "D4",
  "C4", null, "B3", null, "E3", null, null, null,
];

const SWAMP_ARP = [
  "E3", null, "B3", null, "G3", null, "F3", null,
  "F3", null, "C4", null, "A3", null, "E3", null,
  "E3", null, "B3", null, "D4", null, "B3", null,
  "D3", null, "A3", null, "F3", null, "E3", null,

  "A2", null, "E3", null, "C4", null, "G3", null,
  "F2", null, "C3", null, "A3", null, "E3", null,
  "B2", null, "F3", null, "A3", null, "F3", null,
  "E2", null, "B2", null, "G3", null, null, null,
];

const SWAMP_BASS = [
  "E2", null, null, null, "B1", null, null, null,
  "F2", null, null, null, "C2", null, null, null,
  "E2", null, null, null, "G2", null, null, null,
  "D2", null, null, null, "A1", null, null, null,

  "A1", null, null, null, "E2", null, null, null,
  "F2", null, null, null, "C2", null, null, null,
  "B1", null, null, null, "F2", null, null, null,
  "E2", null, null, null, "B1", null, "E2", null,
];

const SWAMP_PADS = {
  0: ["E2", "B2", "G3"],
  8: ["F2", "C3", "A3"],
  16: ["E2", "B2", "G3"],
  24: ["D2", "A2", "F3"],
  32: ["A2", "E3", "C4"],
  40: ["F2", "C3", "A3"],
  48: ["B2", "F3", "A3"],
  56: ["E2", "B2", "G3"],
};

export class QuestMusic {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.filter = null;
    this.windGain = null;
    this.windSource = null;
    this.windLfo = null;
    this.shakerBuffer = null;

    this.enabled = false;
    this.silent = false; // temporary silence cue (e.g. after Stage Boss defeat until entering portal)
    this.volume = 0.24;
    this.theme = "title"; // any id from MUSIC_THEMES
    this.isRunning = false;
    this.stepIndex = 0;
    this.nextStepTime = 0;
    this.timerId = null;

    if (typeof document !== "undefined") {
      document.addEventListener("visibilitychange", () => {
        if (document.hidden) {
          this._stopScheduler();
          this._setWindLevel(0.0001);
        } else if (this.enabled && !this.silent && this.ctx) {
          this._startScheduler();
          this._syncThemeAmbience();
        }
      });
    }
  }

  setTheme(theme) {
    const next = VALID_THEME_IDS.has(theme) ? theme : "title";
    if (this.theme === next) return;
    this.theme = next;
    this.stepIndex = 0;
    if (this.ctx) {
      this.nextStepTime = this.ctx.currentTime + 0.08;
      this._syncThemeAmbience();
    }
  }

  setSilent(silent) {
    const next = Boolean(silent);
    if (this.silent === next) return;
    this.silent = next;
    if (this.masterGain && this.ctx) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(
        this.enabled && !this.silent ? Math.max(0.0001, this.volume) : 0.0001,
        now,
        0.06,
      );
    }
    this._syncThemeAmbience();
    if (this.silent) {
      this._stopScheduler();
    } else if (this.enabled && this.ctx) {
      this.stepIndex = 0;
      this.nextStepTime = this.ctx.currentTime + 0.08;
      this._startScheduler();
    }
  }

  setVolume(normalized) {
    const clamped = Math.max(0, Math.min(1, Number(normalized) || 0));
    this.volume = clamped * 0.36;
    if (this.masterGain && this.ctx && this.enabled && !this.silent) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(Math.max(0.0001, this.volume), now, 0.05);
    }
  }

  setEnabled(enabled) {
    this.enabled = Boolean(enabled);
    if (this.masterGain && this.ctx) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(
        this.enabled && !this.silent ? Math.max(0.0001, this.volume) : 0.0001,
        now,
        0.14,
      );
    }
    this._syncThemeAmbience();
    if (this.enabled && !this.silent && this.ctx) {
      this._startScheduler();
    } else {
      this._stopScheduler();
    }
  }

  unlockAndStart() {
    if (!this.enabled) return;
    const ctx = this._ensureContext();
    if (!ctx) return;
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    this._syncThemeAmbience();
    if (!this.silent) {
      this._startScheduler();
    }
  }

  _themeFilterCutoff() {
    if (this.theme === "grassland") return 3600;
    if (this.theme === "forest") return 2650;
    if (this.theme === "ocean") return 1950;
    if (this.theme === "volcano") return 2950;
    if (this.theme === "mine") return 1850;
    if (this.theme === "snowy_peaks") return 3850;
    if (this.theme === "swamp") return 1550;
    if (this.theme === "boss") return 3500;
    if (this.theme === "intermission") return 2600;
    if (this.theme === "miniboss") return 1350;
    return 2100;
  }

  _syncThemeAmbience() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    if (this.filter) {
      this.filter.frequency.setTargetAtTime(this._themeFilterCutoff(), now, 0.2);
    }
    const windLevel =
      !this.enabled || this.silent
        ? 0.0001
        : this.theme === "grassland"
          ? 0.018
          : this.theme === "forest"
            ? 0.028
            : this.theme === "ocean"
              ? 0.024
              : this.theme === "volcano"
                ? 0.032
                : this.theme === "mine"
                  ? 0.022
                  : this.theme === "snowy_peaks"
                    ? 0.038
                    : this.theme === "swamp"
                      ? 0.034
                      : this.theme === "miniboss" || this.theme === "boss" || this.theme === "intermission"
                        ? 0.0001
                        : 0.055;
    this._setWindLevel(windLevel);
  }

  _ensureContext() {
    if (this.ctx) return this.ctx;
    if (typeof window === "undefined") return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;

    this.ctx = new AudioCtx();

    this.filter = this.ctx.createBiquadFilter();
    this.filter.type = "lowpass";
    this.filter.frequency.value = this._themeFilterCutoff();
    this.filter.Q.value = 0.5;

    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value =
      this.enabled && !this.silent ? Math.max(0.0001, this.volume) : 0.0001;

    this.filter.connect(this.masterGain);
    this.masterGain.connect(this.ctx.destination);

    this._initForestBreeze();
    this._initShakerBuffer();
    return this.ctx;
  }

  _initShakerBuffer() {
    const ctx = this.ctx;
    if (!ctx || this.shakerBuffer) return;
    const len = Math.floor(ctx.sampleRate * 0.05);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i += 1) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    }
    this.shakerBuffer = buf;
  }

  _initForestBreeze() {
    const ctx = this.ctx;
    if (!ctx || !this.masterGain || this.windSource) return;

    const length = ctx.sampleRate * 4;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < length; i += 1) {
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + 0.045 * white) / 1.045;
      data[i] = lastOut * 2.2;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const band = ctx.createBiquadFilter();
    band.type = "bandpass";
    band.frequency.value = 460;
    band.Q.value = 1.1;

    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.type = "sine";
    lfo.frequency.value = 0.11;
    lfoGain.gain.value = 180;
    lfo.connect(lfoGain);
    lfoGain.connect(band.frequency);

    const windGain = ctx.createGain();
    windGain.gain.value = 0.0001;

    noise.connect(band);
    band.connect(windGain);
    windGain.connect(this.masterGain);

    noise.start();
    lfo.start();
    this.windSource = noise;
    this.windLfo = lfo;
    this.windGain = windGain;
  }

  _setWindLevel(level) {
    if (!this.windGain || !this.ctx) return;
    const now = this.ctx.currentTime;
    this.windGain.gain.cancelScheduledValues(now);
    this.windGain.gain.setTargetAtTime(level, now, 0.3);
  }

  _startScheduler() {
    if (this.isRunning || !this.ctx || !this.enabled || this.silent) return;
    this.isRunning = true;
    this.nextStepTime = Math.max(this.ctx.currentTime + 0.06, this.nextStepTime || 0);
    this.timerId = setInterval(() => this._scheduleAhead(), 45);
  }

  _stopScheduler() {
    this.isRunning = false;
    if (this.timerId !== null) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  _scheduleAhead() {
    if (!this.ctx || !this.enabled || this.silent) return;
    if (this.ctx.state === "suspended") return;

    const stepDuration =
      this.theme === "grassland"
        ? 0.21
        : this.theme === "forest"
          ? 0.23
          : this.theme === "ocean"
            ? 0.24
            : this.theme === "volcano"
              ? 0.195
              : this.theme === "mine"
                ? 0.25
                : this.theme === "snowy_peaks"
                  ? 0.215
                  : this.theme === "swamp"
                    ? 0.275
                    : this.theme === "miniboss"
                      ? 0.225
                      : this.theme === "boss"
                        ? 0.155
                        : this.theme === "intermission"
                          ? 0.28
                          : 0.44;
    const loopLen =
      this.theme === "grassland"
        ? GRASS_LEAD.length
        : this.theme === "forest"
          ? FOREST_LEAD.length
          : this.theme === "ocean"
            ? OCEAN_LEAD.length
            : this.theme === "volcano"
              ? VOLCANO_LEAD.length
              : this.theme === "mine"
                ? MINE_LEAD.length
                : this.theme === "snowy_peaks"
                  ? SNOW_LEAD.length
                  : this.theme === "swamp"
                    ? SWAMP_LEAD.length
                    : this.theme === "miniboss"
                      ? MINIBOSS_LEAD.length
                      : this.theme === "boss"
                        ? BOSS_LEAD.length
                        : this.theme === "intermission"
                          ? INTERMISSION_LEAD.length
                          : TITLE_FLUTE.length;

    while (this.nextStepTime < this.ctx.currentTime + 0.18) {
      if (this.theme === "grassland") {
        this._scheduleGrasslandStep(this.stepIndex % loopLen, this.nextStepTime, stepDuration);
      } else if (this.theme === "forest") {
        this._scheduleForestStep(this.stepIndex % loopLen, this.nextStepTime, stepDuration);
      } else if (this.theme === "ocean") {
        this._scheduleOceanStep(this.stepIndex % loopLen, this.nextStepTime, stepDuration);
      } else if (this.theme === "volcano") {
        this._scheduleVolcanoStep(this.stepIndex % loopLen, this.nextStepTime, stepDuration);
      } else if (this.theme === "mine") {
        this._scheduleMineStep(this.stepIndex % loopLen, this.nextStepTime, stepDuration);
      } else if (this.theme === "snowy_peaks") {
        this._scheduleSnowyPeaksStep(this.stepIndex % loopLen, this.nextStepTime, stepDuration);
      } else if (this.theme === "swamp") {
        this._scheduleSwampStep(this.stepIndex % loopLen, this.nextStepTime, stepDuration);
      } else if (this.theme === "miniboss") {
        this._scheduleMinibossStep(this.stepIndex % loopLen, this.nextStepTime, stepDuration);
      } else if (this.theme === "boss") {
        this._scheduleBossStep(this.stepIndex % loopLen, this.nextStepTime, stepDuration);
      } else if (this.theme === "intermission") {
        this._scheduleIntermissionStep(this.stepIndex % loopLen, this.nextStepTime, stepDuration);
      } else {
        this._scheduleTitleStep(this.stepIndex % loopLen, this.nextStepTime, stepDuration);
      }
      this.stepIndex = (this.stepIndex + 1) % loopLen;
      this.nextStepTime += stepDuration;
    }
  }

  _scheduleSwampStep(idx, time, dur) {
    // 1. Dreary misty E-Phrygian minor pads hanging over the bog
    const chord = SWAMP_PADS[idx];
    if (chord) {
      for (const note of chord) {
        if (NOTE_FREQ[note]) {
          this._playPadVoice(NOTE_FREQ[note], time, dur * 9.5, 0.068);
        }
      }
    }

    // 2. Mournful hollow marsh-reed / bog ocarina lead with subtle misty echo
    const lead = SWAMP_LEAD[idx];
    if (lead && NOTE_FREQ[lead]) {
      const hz = NOTE_FREQ[lead];
      this._playSwampReed(hz, time, dur * 2.8, 0.155);
      this._playSwampReed(hz, time + 0.24, dur * 2.0, 0.042);
    }

    // 3. Murky hollow mud-harp / damp marimba pluck
    const arp = SWAMP_ARP[idx];
    if (arp && NOTE_FREQ[arp]) {
      this._playPluck(NOTE_FREQ[arp], time, dur * 1.8, "triangle", 0.072);
    }

    // 4. Heavy slogging bog bass (matches wading through thick murky water!)
    const bass = SWAMP_BASS[idx];
    if (bass && NOTE_FREQ[bass]) {
      this._playOminousBass(NOTE_FREQ[bass], time, dur * 3.8, 0.175);
    }

    // 5. Sparse damp hollow log drum + occasional distant resonant bullfrog croak!
    const beat = idx % 16;
    if (beat === 0 || beat === 10) {
      this._playLowDrum(time, beat === 0 ? 0.13 : 0.08, beat === 0 ? 74 : 64);
    }
    if (beat === 6) {
      this._playShaker(time, 0.02);
    }
    if (idx === 14 || idx === 46) {
      this._playBogCroak(time, 0.055);
    }
  }

  _playSwampReed(freq, startTime, duration, peakGain) {
    const ctx = this.ctx;
    if (!ctx || !this.filter) return;

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    const gain = ctx.createGain();

    osc1.type = "triangle";
    osc1.frequency.setValueAtTime(freq, startTime);
    osc2.type = "sine";
    osc2.frequency.setValueAtTime(freq * 0.5, startTime);

    // Subtle melancholic reed vibrato
    lfo.type = "sine";
    lfo.frequency.setValueAtTime(4.2, startTime);
    lfoGain.gain.setValueAtTime(freq * 0.012, startTime);
    lfo.connect(lfoGain);
    lfoGain.connect(osc1.frequency);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.09);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    const subGain = ctx.createGain();
    subGain.gain.setValueAtTime(0.26, startTime);

    osc1.connect(gain);
    osc2.connect(subGain);
    subGain.connect(gain);
    gain.connect(this.filter);

    osc1.start(startTime);
    osc2.start(startTime);
    lfo.start(startTime);
    osc1.stop(startTime + duration + 0.05);
    osc2.stop(startTime + duration + 0.05);
    lfo.stop(startTime + duration + 0.05);
  }

  _playBogCroak(startTime, peakGain) {
    const ctx = this.ctx;
    if (!ctx || !this.filter) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(86, startTime);
    osc.frequency.linearRampToValueAtTime(112, startTime + 0.09);
    osc.frequency.linearRampToValueAtTime(72, startTime + 0.24);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.28);

    osc.connect(gain);
    gain.connect(this.filter);
    osc.start(startTime);
    osc.stop(startTime + 0.3);
  }

  _scheduleSnowyPeaksStep(idx, time, dur) {
    // 1. Shimmering aurora pads floating above the snow peaks
    const chord = SNOW_PADS[idx];
    if (chord) {
      for (const note of chord) {
        if (NOTE_FREQ[note]) {
          this._playPadVoice(NOTE_FREQ[note], time, dur * 8.2, 0.055);
        }
      }
    }

    // 2. Crystalline frost celesta / glockenspiel lead with crisp alpine sparkle echo
    const lead = SNOW_LEAD[idx];
    if (lead && NOTE_FREQ[lead]) {
      const hz = NOTE_FREQ[lead];
      this._playFrostCelesta(hz, time, dur * 2.4, 0.14);
      this._playFrostCelesta(hz, time + 0.17, dur * 1.9, 0.045);
    }

    // 3. Cascading snowflake harp arpeggios
    const arp = SNOW_ARP[idx];
    if (arp && NOTE_FREQ[arp]) {
      this._playPluck(NOTE_FREQ[arp], time, dur * 1.45, "sine", 0.068);
    }

    // 4. Warm alpine cello bass keeping a brisk adventurous mountain stride
    const bass = SNOW_BASS[idx];
    if (bass && NOTE_FREQ[bass]) {
      this._playPluck(NOTE_FREQ[bass], time, dur * 2.8, "triangle", 0.155);
    }

    // 5. Light snowy pulse: soft muffled snow-drum on downbeats + delicate sleigh-bell shimmer on offbeats
    const beat = idx % 8;
    if (beat === 0) {
      this._playLowDrum(time, 0.085, 88);
    }
    if (beat === 2 || beat === 6) {
      this._playSleighBell(time, beat === 2 ? 0.032 : 0.024);
    }
    if (beat === 4) {
      this._playShaker(time, 0.022);
    }
  }

  _playFrostCelesta(freq, startTime, duration, peakGain) {
    const ctx = this.ctx;
    if (!ctx || !this.filter) return;

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const osc3 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    const gain2 = ctx.createGain();
    const gain3 = ctx.createGain();

    osc1.type = "sine";
    osc1.frequency.setValueAtTime(freq, startTime);

    osc2.type = "triangle";
    osc2.frequency.setValueAtTime(freq * 2, startTime);

    osc3.type = "sine";
    osc3.frequency.setValueAtTime(freq * 3, startTime);

    gain1.gain.setValueAtTime(0.0001, startTime);
    gain1.gain.linearRampToValueAtTime(peakGain, startTime + 0.01);
    gain1.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    gain2.gain.setValueAtTime(0.0001, startTime);
    gain2.gain.linearRampToValueAtTime(peakGain * 0.24, startTime + 0.008);
    gain2.gain.exponentialRampToValueAtTime(0.0001, startTime + duration * 0.55);

    gain3.gain.setValueAtTime(0.0001, startTime);
    gain3.gain.linearRampToValueAtTime(peakGain * 0.11, startTime + 0.006);
    gain3.gain.exponentialRampToValueAtTime(0.0001, startTime + duration * 0.28);

    osc1.connect(gain1);
    osc2.connect(gain2);
    osc3.connect(gain3);
    gain1.connect(this.filter);
    gain2.connect(this.filter);
    gain3.connect(this.filter);

    osc1.start(startTime);
    osc2.start(startTime);
    osc3.start(startTime);
    osc1.stop(startTime + duration + 0.04);
    osc2.stop(startTime + duration + 0.04);
    osc3.stop(startTime + duration + 0.04);
  }

  _playSleighBell(startTime, peakGain) {
    const ctx = this.ctx;
    if (!ctx || !this.filter) return;

    // Tiny bright metallic shimmer cluster (high inharmonic bell partials)
    const freqs = [2480, 3140, 3720];
    for (let i = 0; i < freqs.length; i += 1) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freqs[i], startTime + i * 0.008);
      gain.gain.setValueAtTime(0.0001, startTime + i * 0.008);
      gain.gain.linearRampToValueAtTime(peakGain * (1 - i * 0.2), startTime + i * 0.008 + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + i * 0.008 + 0.085);
      osc.connect(gain);
      gain.connect(this.filter);
      osc.start(startTime + i * 0.008);
      osc.stop(startTime + i * 0.008 + 0.11);
    }
  }

  _scheduleMineStep(idx, time, dur) {
    // 1. Brooding dark subterranean cavern pads
    const chord = MINE_PADS[idx];
    if (chord) {
      for (const note of chord) {
        if (NOTE_FREQ[note]) {
          this._playPadVoice(NOTE_FREQ[note], time, dur * 12.0, 0.064);
        }
      }
    }

    // 2. Echoing crystalline water-drop celesta lead (with cavernous multi-tap echo!)
    const lead = MINE_LEAD[idx];
    if (lead && NOTE_FREQ[lead]) {
      const hz = NOTE_FREQ[lead];
      this._playCavernChime(hz, time, dur * 2.8, 0.145);
      this._playCavernChime(hz, time + 0.19, dur * 2.2, 0.052);
      this._playCavernChime(hz, time + 0.38, dur * 1.8, 0.022);
    }

    // 3. Creeping low-mid hollow cavern marimba pluck
    const arp = MINE_ARP[idx];
    if (arp && NOTE_FREQ[arp]) {
      this._playPluck(NOTE_FREQ[arp], time, dur * 1.65, "triangle", 0.072);
    }

    // 4. Deep resonant hollow underground bass
    const bass = MINE_BASS[idx];
    if (bass && NOTE_FREQ[bass]) {
      this._playOminousBass(NOTE_FREQ[bass], time, dur * 3.4, 0.175);
    }

    // 5. Sparse subterranean thump + distant metallic pickaxe clink with cave echo!
    const beat = idx % 16;
    if (beat === 0 || beat === 10) {
      this._playLowDrum(time, beat === 0 ? 0.14 : 0.085, beat === 0 ? 72 : 62);
    }
    if (beat === 6 || beat === 14) {
      this._playPickaxeClink(time, beat === 6 ? 0.036 : 0.026);
      this._playPickaxeClink(time + 0.21, beat === 6 ? 0.014 : 0.01);
    }
  }

  _playCavernChime(freq, startTime, duration, peakGain) {
    const ctx = this.ctx;
    if (!ctx || !this.filter) return;

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();
    const gain2 = ctx.createGain();

    osc1.type = "sine";
    osc1.frequency.setValueAtTime(freq, startTime);

    // Subtle shimmering bell overtone for damp underground acoustics
    osc2.type = "triangle";
    osc2.frequency.setValueAtTime(freq * 2, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    gain2.gain.setValueAtTime(0.0001, startTime);
    gain2.gain.linearRampToValueAtTime(peakGain * 0.24, startTime + 0.008);
    gain2.gain.exponentialRampToValueAtTime(0.0001, startTime + duration * 0.52);

    osc1.connect(gain);
    osc2.connect(gain2);
    gain.connect(this.filter);
    gain2.connect(this.filter);

    osc1.start(startTime);
    osc2.start(startTime);
    osc1.stop(startTime + duration + 0.05);
    osc2.stop(startTime + duration + 0.05);
  }

  _playPickaxeClink(time, peak) {
    const ctx = this.ctx;
    if (!ctx || !this.filter) return;

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();

    osc1.type = "triangle";
    osc1.frequency.setValueAtTime(1480, time);
    osc2.type = "sine";
    osc2.frequency.setValueAtTime(2217, time);

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(peak, time + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.12);

    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(this.filter);

    osc1.start(time);
    osc2.start(time);
    osc1.stop(time + 0.14);
    osc2.stop(time + 0.14);
  }

  _scheduleVolcanoStep(idx, time, dur) {
    // 1. Simmering molten caldera pads
    const chord = VOLCANO_PADS[idx];
    if (chord) {
      for (const note of chord) {
        if (NOTE_FREQ[note]) {
          this._playPadVoice(NOTE_FREQ[note], time, dur * 8.2, 0.068);
        }
      }
    }

    // 2. Driving forge-brass D-Phrygian melody
    const lead = VOLCANO_LEAD[idx];
    if (lead && NOTE_FREQ[lead]) {
      this._playHeroicBrass(NOTE_FREQ[lead], time, dur * 2.0, 0.145);
    }

    // 3. Crackling staccato ember arpeggio
    const arp = VOLCANO_ARP[idx];
    if (arp && NOTE_FREQ[arp]) {
      this._playPluck(NOTE_FREQ[arp], time, dur * 1.1, "triangle", 0.082);
    }

    // 4. Deep pulsing magma bass
    const bass = VOLCANO_BASS[idx];
    if (bass && NOTE_FREQ[bass]) {
      this._playOminousBass(NOTE_FREQ[bass], time, dur * 1.75, 0.185);
    }

    // 5. Tribal caldera drums + metallic volcanic anvil ping on off-beats
    const beat = idx % 8;
    if (beat === 0 || beat === 3 || beat === 4) {
      this._playLowDrum(time, beat === 0 ? 0.19 : 0.12, beat === 0 ? 98 : 82);
    }
    if (beat === 2 || beat === 6) {
      this._playAnvilPing(time, beat === 2 ? 0.048 : 0.036);
    } else if (beat === 7) {
      this._playShaker(time, 0.03);
    }
  }

  _playAnvilPing(time, peak) {
    const ctx = this.ctx;
    if (!ctx || !this.filter) return;
    const osc = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(1180, time);
    osc2.type = "sine";
    osc2.frequency.setValueAtTime(1760, time);
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(peak, time + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.09);
    osc.connect(gain);
    osc2.connect(gain);
    gain.connect(this.filter);
    osc.start(time);
    osc2.start(time);
    osc.stop(time + 0.11);
    osc2.stop(time + 0.11);
  }

  _scheduleOceanStep(idx, time, dur) {
    // 1. Buoyant underwater current pads
    const chord = OCEAN_PADS[idx];
    if (chord) {
      for (const note of chord) {
        if (NOTE_FREQ[note]) {
          this._playPadVoice(NOTE_FREQ[note], time, dur * 6.4, 0.065);
        }
      }
    }

    // 2. Shimmering pearl-chime waltz melody (with soft aquatic echo)
    const lead = OCEAN_LEAD[idx];
    if (lead && NOTE_FREQ[lead]) {
      const freq = NOTE_FREQ[lead];
      this._playBellChime(freq, time, dur * 2.4, 0.15);
      this._playBellChime(freq, time + dur * 0.75, dur * 1.6, 0.042);
    }

    // 3. Flowing coral harp arpeggios in 3/4 waltz pulse
    const harp = OCEAN_HARP[idx];
    if (harp && NOTE_FREQ[harp]) {
      this._playPluck(NOTE_FREQ[harp], time, dur * 1.65, "sine", 0.088);
    }

    // 4. Deep buoyant reef bass
    const bass = OCEAN_BASS[idx];
    if (bass && NOTE_FREQ[bass]) {
      this._playPluck(NOTE_FREQ[bass], time, dur * 2.8, "triangle", 0.18);
    }
  }

  _scheduleForestStep(idx, time, dur) {
    // 1. Dappled woodland harmony pads
    const chord = FOREST_PADS[idx];
    if (chord) {
      for (const note of chord) {
        if (NOTE_FREQ[note]) {
          this._playPadVoice(NOTE_FREQ[note], time, dur * 8.2, 0.068);
        }
      }
    }

    // 2. Evocative forest flute melody
    const lead = FOREST_LEAD[idx];
    if (lead && NOTE_FREQ[lead]) {
      this._playForestFlute(NOTE_FREQ[lead], time, dur * 2.25, 0.19);
    }

    // 3. Shimmering forest harp arpeggio
    const harp = FOREST_HARP[idx];
    if (harp && NOTE_FREQ[harp]) {
      this._playPluck(NOTE_FREQ[harp], time, dur * 1.4, "sine", 0.088);
    }

    // 4. Deep mossy woodland bass
    const bass = FOREST_BASS[idx];
    if (bass && NOTE_FREQ[bass]) {
      this._playPluck(NOTE_FREQ[bass], time, dur * 2.3, "triangle", 0.18);
    }

    // 5. Gentle woodland footsteps pulse (soft wood-tom + light leaf shaker)
    const beat = idx % 8;
    if (beat === 0 || beat === 4) {
      this._playLowDrum(time, beat === 0 ? 0.12 : 0.075, beat === 0 ? 112 : 92);
    } else if (beat === 2 || beat === 6) {
      this._playShaker(time, 0.024);
    }
  }

  _scheduleIntermissionStep(idx, time, dur) {
    const lead = INTERMISSION_LEAD[idx];
    if (lead && NOTE_FREQ[lead]) {
      this._playBellChime(NOTE_FREQ[lead], time, dur * 2.5, 0.14);
    }

    const harp = INTERMISSION_HARP[idx];
    if (harp && NOTE_FREQ[harp]) {
      this._playPluck(NOTE_FREQ[harp], time, dur * 1.45, "sine", 0.095);
    }

    const bass = INTERMISSION_BASS[idx];
    if (bass && NOTE_FREQ[bass]) {
      this._playPluck(NOTE_FREQ[bass], time, dur * 3.4, "triangle", 0.15);
    }
  }

  _playBellChime(freq, startTime, duration, peakGain) {
    const ctx = this.ctx;
    if (!ctx || !this.filter) return;

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    const gain2 = ctx.createGain();

    osc1.type = "sine";
    osc1.frequency.setValueAtTime(freq, startTime);

    osc2.type = "triangle";
    osc2.frequency.setValueAtTime(freq * 2, startTime);

    gain1.gain.setValueAtTime(0.0001, startTime);
    gain1.gain.linearRampToValueAtTime(peakGain, startTime + 0.014);
    gain1.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    gain2.gain.setValueAtTime(0.0001, startTime);
    gain2.gain.linearRampToValueAtTime(peakGain * 0.22, startTime + 0.01);
    gain2.gain.exponentialRampToValueAtTime(0.0001, startTime + duration * 0.45);

    osc1.connect(gain1);
    osc2.connect(gain2);
    gain1.connect(this.filter);
    gain2.connect(this.filter);

    osc1.start(startTime);
    osc2.start(startTime);
    osc1.stop(startTime + duration + 0.04);
    osc2.stop(startTime + duration + 0.04);
  }

  _scheduleBossStep(idx, time, dur) {
    // 1. Glorious orchestral brass/choir chord swells
    const chord = BOSS_PADS[idx];
    if (chord) {
      for (const note of chord) {
        if (NOTE_FREQ[note]) {
          this._playPadVoice(NOTE_FREQ[note], time, dur * 8.1, 0.072);
        }
      }
    }

    // 2. Soaring heroic brass fanfare lead
    const lead = BOSS_LEAD[idx];
    if (lead && NOTE_FREQ[lead]) {
      this._playHeroicBrass(NOTE_FREQ[lead], time, dur * 2.1, 0.19);
    }

    // 3. Relentless galloping spiccato string ostinato
    const str = BOSS_STRINGS[idx];
    if (str && NOTE_FREQ[str]) {
      this._playStringSpiccato(NOTE_FREQ[str], time, dur * 0.85, 0.085);
    }

    // 4. Punchy, driving battle bass
    const bass = BOSS_BASS[idx];
    if (bass && NOTE_FREQ[bass]) {
      this._playOminousBass(NOTE_FREQ[bass], time, dur * 1.4, 0.21);
    }

    // 5. Driving heroic timpani & marching battle snare
    const beat = idx % 8;
    const barBeat = idx % 16;
    if (beat === 0 || beat === 3 || beat === 4 || beat === 6) {
      this._playLowDrum(time, beat === 0 ? 0.24 : 0.15, beat === 0 ? 116 : 96);
    }
    if (beat === 2 || beat === 6) {
      this._playBattleSnare(time, 0.11);
    } else if (barBeat === 14 || barBeat === 15) {
      // Heroic double-snare cadence fill into the next phrase!
      this._playBattleSnare(time, 0.09);
    }
  }

  _playHeroicBrass(freq, startTime, duration, peakGain) {
    const ctx = this.ctx;
    if (!ctx || !this.filter) return;

    // Commanding brass duo (detuned sawtooth + crisp harmonic fifth/octave shimmer)
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const hornFilter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc1.type = "sawtooth";
    osc1.frequency.setValueAtTime(freq, startTime);
    osc1.detune.setValueAtTime(-4, startTime);

    osc2.type = "sawtooth";
    osc2.frequency.setValueAtTime(freq, startTime);
    osc2.detune.setValueAtTime(5, startTime);

    hornFilter.type = "lowpass";
    hornFilter.frequency.setValueAtTime(Math.min(3200, freq * 1.6), startTime);
    hornFilter.frequency.linearRampToValueAtTime(Math.min(3600, freq * 4.2), startTime + 0.045);
    hornFilter.frequency.exponentialRampToValueAtTime(Math.max(900, freq * 2.0), startTime + duration);
    hornFilter.Q.value = 1.2;

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc1.connect(hornFilter);
    osc2.connect(hornFilter);
    hornFilter.connect(gain);
    gain.connect(this.filter);

    osc1.start(startTime);
    osc2.start(startTime);
    osc1.stop(startTime + duration + 0.05);
    osc2.stop(startTime + duration + 0.05);
  }

  _playStringSpiccato(freq, startTime, duration, peakGain) {
    const ctx = this.ctx;
    if (!ctx || !this.filter) return;

    const osc = ctx.createOscillator();
    const lp = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(freq, startTime);

    lp.type = "lowpass";
    lp.frequency.setValueAtTime(Math.min(2400, freq * 3.0), startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(lp);
    lp.connect(gain);
    gain.connect(this.filter);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.03);
  }

  _playBattleSnare(startTime, peakGain) {
    const ctx = this.ctx;
    if (!ctx || !this.filter || !this.shakerBuffer) return;

    // Crisp marching snare noise burst + tight drum body transient
    const src = ctx.createBufferSource();
    src.buffer = this.shakerBuffer;

    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(2100, startTime);
    bp.Q.value = 0.85;

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(peakGain, startTime);
    nGain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.075);

    src.connect(bp);
    bp.connect(nGain);
    nGain.connect(this.filter);
    src.start(startTime);

    const body = ctx.createOscillator();
    const bGain = ctx.createGain();
    body.type = "triangle";
    body.frequency.setValueAtTime(210, startTime);
    body.frequency.exponentialRampToValueAtTime(115, startTime + 0.045);
    bGain.gain.setValueAtTime(peakGain * 0.7, startTime);
    bGain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.055);

    body.connect(bGain);
    bGain.connect(this.filter);
    body.start(startTime);
    body.stop(startTime + 0.065);
  }

  _scheduleTitleStep(idx, time, dur) {
    const chord = TITLE_PADS[idx];
    if (chord) {
      for (const note of chord) {
        if (NOTE_FREQ[note]) {
          this._playPadVoice(NOTE_FREQ[note], time, dur * 8.2, 0.085);
        }
      }
    }

    const harp = TITLE_HARP[idx];
    if (harp && NOTE_FREQ[harp]) {
      const freq = NOTE_FREQ[harp];
      this._playPluck(freq, time, dur * 2.4, "sine", 0.11);
      this._playPluck(freq, time + dur * 0.75, dur * 1.9, "sine", 0.042);
    }

    const flute = TITLE_FLUTE[idx];
    if (flute && NOTE_FREQ[flute]) {
      this._playForestFlute(NOTE_FREQ[flute], time, dur * 3.1, 0.16);
    }
  }

  _scheduleGrasslandStep(idx, time, dur) {
    // 1. Soaring sunlit adventure lead (warm bright triangle + soft octave shimmer)
    const lead = GRASS_LEAD[idx];
    if (lead && NOTE_FREQ[lead]) {
      this._playSunlitLead(NOTE_FREQ[lead], time, dur * 1.95, 0.2);
    }

    // 2. Breezy acoustic lute/harp chord strums
    const lute = GRASS_LUTE[idx];
    if (lute && NOTE_FREQ[lute]) {
      this._playPluck(NOTE_FREQ[lute], time, dur * 1.15, "triangle", 0.11);
    }

    // 3. Steady warm traveling bass
    const bass = GRASS_BASS[idx];
    if (bass && NOTE_FREQ[bass]) {
      this._playPluck(NOTE_FREQ[bass], time, dur * 2.2, "triangle", 0.2);
    }

    // 4. Light open-road shaker / tambourine walking pulse on off-beats
    if (idx % 2 === 1) {
      this._playShaker(time, idx % 4 === 3 ? 0.045 : 0.025);
    }
  }

  _scheduleMinibossStep(idx, time, dur) {
    // 1. Deep, brooding dark minor/diminished temple organ drone
    const chord = MINIBOSS_PADS[idx];
    if (chord) {
      for (const note of chord) {
        if (NOTE_FREQ[note]) {
          this._playPadVoice(NOTE_FREQ[note], time, dur * 8.4, 0.085);
        }
      }
    }

    // 2. Dark, low-register creeping brass/cello melody
    const lead = MINIBOSS_LEAD[idx];
    if (lead && NOTE_FREQ[lead]) {
      this._playOminousLead(NOTE_FREQ[lead], time, dur * 3.0, 0.19);
    }

    // 3. Muted, eerie low-register half-step/tritone pulse (no bright bouncy arpeggio)
    const pulse = MINIBOSS_PULSE[idx];
    if (pulse && NOTE_FREQ[pulse]) {
      this._playDarkPulse(NOTE_FREQ[pulse], time, dur * 1.25, 0.065);
    }

    // 4. Heavy subterranean pedal bass
    const bass = MINIBOSS_BASS[idx];
    if (bass && NOTE_FREQ[bass]) {
      this._playOminousBass(NOTE_FREQ[bass], time, dur * 3.2, 0.25);
    }

    // 5. Slow, menacing war-drum heartbeat (no upbeat shaker!)
    const beat = idx % 8;
    if (beat === 0) {
      this._playLowDrum(time, 0.28, 84);
    } else if (beat === 4 || beat === 6) {
      this._playLowDrum(time, 0.16, 70);
    }
  }

  _playDarkPulse(freq, startTime, duration, peakGain) {
    const ctx = this.ctx;
    if (!ctx || !this.filter) return;

    const osc = ctx.createOscillator();
    const lp = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, startTime);

    lp.type = "lowpass";
    lp.frequency.setValueAtTime(520, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(lp);
    lp.connect(gain);
    gain.connect(this.filter);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.04);
  }

  _playOminousLead(freq, startTime, duration, peakGain) {
    const ctx = this.ctx;
    if (!ctx || !this.filter) return;

    // Dark cello/horn sawtooth + sub-octave shadow + subtle eerie vibrato through dark lowpass
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const vib = ctx.createOscillator();
    const vibGain = ctx.createGain();
    const voiceFilter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc1.type = "sawtooth";
    osc1.frequency.setValueAtTime(freq, startTime);
    osc1.detune.setValueAtTime(-6, startTime);

    osc2.type = "sawtooth";
    osc2.frequency.setValueAtTime(freq * 0.5, startTime);
    osc2.detune.setValueAtTime(5, startTime);

    vib.type = "sine";
    vib.frequency.setValueAtTime(4.2, startTime);
    vibGain.gain.setValueAtTime(0.0001, startTime);
    vibGain.gain.linearRampToValueAtTime(2.6, startTime + 0.25);
    vib.connect(vibGain);
    vibGain.connect(osc1.frequency);

    voiceFilter.type = "lowpass";
    voiceFilter.frequency.setValueAtTime(Math.min(1020, freq * 2.1), startTime);
    voiceFilter.frequency.exponentialRampToValueAtTime(Math.max(260, freq * 1.15), startTime + duration);
    voiceFilter.Q.value = 1.6;

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.065);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc1.connect(voiceFilter);
    osc2.connect(voiceFilter);
    voiceFilter.connect(gain);
    gain.connect(this.filter);

    osc1.start(startTime);
    osc2.start(startTime);
    vib.start(startTime);
    osc1.stop(startTime + duration + 0.06);
    osc2.stop(startTime + duration + 0.06);
    vib.stop(startTime + duration + 0.06);
  }

  _playOminousBass(freq, startTime, duration, peakGain) {
    const ctx = this.ctx;
    if (!ctx || !this.filter) return;

    const osc = ctx.createOscillator();
    const sub = ctx.createOscillator();
    const bassFilter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(freq, startTime);

    sub.type = "sine";
    sub.frequency.setValueAtTime(freq, startTime);

    bassFilter.type = "lowpass";
    bassFilter.frequency.setValueAtTime(300, startTime);
    bassFilter.Q.value = 1.4;

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(bassFilter);
    sub.connect(bassFilter);
    bassFilter.connect(gain);
    gain.connect(this.filter);

    osc.start(startTime);
    sub.start(startTime);
    osc.stop(startTime + duration + 0.06);
    sub.stop(startTime + duration + 0.06);
  }

  _playLowDrum(startTime, peakGain, startHz = 84) {
    const ctx = this.ctx;
    if (!ctx || !this.filter) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(startHz, startTime);
    osc.frequency.exponentialRampToValueAtTime(35, startTime + 0.22);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.28);

    osc.connect(gain);
    gain.connect(this.filter);

    osc.start(startTime);
    osc.stop(startTime + 0.31);
  }

  _playSunlitLead(freq, startTime, duration, peakGain) {
    const ctx = this.ctx;
    if (!ctx || !this.filter) return;

    // Warm heroic woodwind/string-like triangle + gentle upper harmonic air
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();
    const gain2 = ctx.createGain();

    osc1.type = "triangle";
    osc1.frequency.setValueAtTime(freq, startTime);

    osc2.type = "sine";
    osc2.frequency.setValueAtTime(freq * 2, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.028);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    gain2.gain.setValueAtTime(0.0001, startTime);
    gain2.gain.linearRampToValueAtTime(peakGain * 0.22, startTime + 0.02);
    gain2.gain.exponentialRampToValueAtTime(0.0001, startTime + duration * 0.8);

    osc1.connect(gain);
    osc2.connect(gain2);
    gain.connect(this.filter);
    gain2.connect(this.filter);

    osc1.start(startTime);
    osc2.start(startTime);
    osc1.stop(startTime + duration + 0.04);
    osc2.stop(startTime + duration + 0.04);
  }

  _playShaker(startTime, peakGain) {
    const ctx = this.ctx;
    if (!ctx || !this.filter || !this.shakerBuffer) return;

    const src = ctx.createBufferSource();
    src.buffer = this.shakerBuffer;

    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.setValueAtTime(4200, startTime);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(peakGain, startTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.045);

    src.connect(hp);
    hp.connect(gain);
    gain.connect(this.filter);
    src.start(startTime);
  }

  _playPadVoice(freq, startTime, duration, peakGain) {
    const ctx = this.ctx;
    if (!ctx || !this.filter) return;

    for (const detune of [-4.5, 4.5]) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = detune < 0 ? "sine" : "triangle";
      osc.frequency.setValueAtTime(freq, startTime);
      osc.detune.setValueAtTime(detune, startTime);

      const attack = Math.min(1.1, duration * 0.35);
      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.linearRampToValueAtTime(peakGain * 0.55, startTime + attack);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

      osc.connect(gain);
      gain.connect(this.filter);
      osc.start(startTime);
      osc.stop(startTime + duration + 0.08);
    }
  }

  _playPluck(freq, startTime, duration, type, peakGain) {
    const ctx = this.ctx;
    if (!ctx || !this.filter) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(this.filter);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.04);
  }

  _playForestFlute(freq, startTime, duration, peakGain) {
    const ctx = this.ctx;
    if (!ctx || !this.filter) return;

    const osc = ctx.createOscillator();
    const vibrato = ctx.createOscillator();
    const vibGain = ctx.createGain();
    const gain = ctx.createGain();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, startTime);

    vibrato.type = "sine";
    vibrato.frequency.setValueAtTime(4.8, startTime);
    vibGain.gain.setValueAtTime(0.0001, startTime);
    vibGain.gain.linearRampToValueAtTime(3.2, startTime + 0.35);

    vibrato.connect(vibGain);
    vibGain.connect(osc.frequency);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.14);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(this.filter);

    osc.start(startTime);
    vibrato.start(startTime);
    osc.stop(startTime + duration + 0.06);
    vibrato.stop(startTime + duration + 0.06);
  }
}
