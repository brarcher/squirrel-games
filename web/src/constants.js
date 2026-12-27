/**
 * Core game constants, squirrel archetypes, wash steps, and reward tables.
 * Designed to expand cleanly as future progression systems (shop, nut pipeline,
 * storefront, staff, and automated machines) are added.
 */

export const SAVE_KEY = "squirrel_wash_simulator_save_v1";
export const SAVE_VERSION = 1;

export const WASH_STEPS = [
  {
    id: "wet",
    order: 0,
    label: "Wet",
    toolName: "Leaky Watering Can",
    hint: "Drag over the squirrel to soak their dry fur!",
    icon: "💧",
  },
  {
    id: "shampoo",
    order: 1,
    label: "Shampoo",
    toolName: "Worn Pet Shampoo",
    hint: "Squeeze pet shampoo onto their wet fur!",
    icon: "🧴",
  },
  {
    id: "scrub",
    order: 2,
    label: "Scrub",
    toolName: "Ragged Sponge",
    hint: "Rub the sponge around to make bubbles and scrub off the mud!",
    icon: "🧽",
  },
  {
    id: "rinse",
    order: 3,
    label: "Rinse",
    toolName: "Leaky Watering Can",
    hint: "Rinse away all the soap bubbles until sparkling clean!",
    icon: "🚿",
  },
  {
    id: "dry",
    order: 4,
    label: "Dry",
    toolName: "Towel or Hair Dryer",
    hint: "Dry with the gentle towel or the hair dryer (careful with High speed!).",
    icon: "💨",
  },
  {
    id: "style",
    order: 5,
    label: "Style",
    toolName: "Old Comb or Hair Gel",
    hint: "Finish up by combing fluffy or styling with hair gel!",
    icon: "✨",
  },
];

export const DRY_MODES = {
  towel: {
    id: "towel",
    label: "Old Towel",
    description: "Gentle & cozy (0 stress)",
    speed: 1.0,
    stressPerSec: 0,
    calmBonus: 12,
  },
  dryer_low: {
    id: "dryer_low",
    label: "Dryer: Low",
    description: "Warm & calm (0 stress)",
    speed: 1.45,
    stressPerSec: 0,
    calmBonus: 6,
  },
  dryer_high: {
    id: "dryer_high",
    label: "Dryer: High",
    description: "Super fast, but loud!",
    speed: 2.75,
    stressPerSec: 23,
    calmBonus: 0,
  },
};

export const STYLE_MODES = {
  comb: {
    id: "comb",
    label: "Old Comb",
    description: "Fluffy cloud tail!",
    icon: "🪮",
  },
  gel: {
    id: "gel",
    label: "Hair Gel",
    description: "Cool spiky swoosh!",
    icon: "⚡",
  },
};

export const WISH_CATALOG = {
  dry: {
    towel: { type: "dry", choice: "towel", icon: "🧻", label: "Cozy Towel" },
    dryer: { type: "dry", choice: "dryer", icon: "💨", label: "Warm Blow-Dry" },
  },
  style: {
    comb: { type: "style", choice: "comb", icon: "🪮", label: "Fluffy Comb" },
    gel: { type: "style", choice: "gel", icon: "⚡", label: "Spiky Hair Gel" },
  },
};

export const NUT_TYPES = {
  acorn: { id: "acorn", name: "Acorn", plural: "Acorns", nutValue: 1, color: "#9c6644" },
  hazelnut: { id: "hazelnut", name: "Hazelnut", plural: "Hazelnuts", nutValue: 2, color: "#7f4f24" },
  walnut: { id: "walnut", name: "Walnut", plural: "Walnuts", nutValue: 3, color: "#b08968" },
  pecan: { id: "pecan", name: "Golden Pecan", plural: "Golden Pecans", nutValue: 5, color: "#d4a373" },
};

export const NUT_PIPELINE_TIERS = [
  {
    id: "acorn_flour",
    name: "Sidewalk Acorn Flour",
    icon: "🌾",
    centsPerNutValue: 15,
    upgradeCostCents: 0,
    unlocksAutoSell: false,
    description: "Grind squirrel nuts into rustic flour bags to sell to neighbors.",
  },
  {
    id: "roasted_cart",
    name: "Backyard Roasted Nut Cart",
    icon: "🔥",
    centsPerNutValue: 35,
    upgradeCostCents: 400,
    unlocksAutoSell: false,
    description: "Sweet cinnamon-roasted nuts that smell amazing from down the block!",
  },
  {
    id: "nut_butter",
    name: "Artisanal Nut Butter Jars",
    icon: "🫙",
    centsPerNutValue: 75,
    upgradeCostCents: 1500,
    unlocksAutoSell: false,
    description: "Creamy small-batch nut butter jars with cute hand-drawn labels.",
  },
  {
    id: "bakery_wholesale",
    name: "Local Bakery Wholesale",
    icon: "🥐",
    centsPerNutValue: 150,
    upgradeCostCents: 5000,
    unlocksAutoSell: true,
    description: "Top-dollar gourmet nut supply + unlocks optional Auto-Sell!",
  },
];

export const TREASURE_OUTLET_TIERS = [
  {
    id: "yard_sale_box",
    name: "Cardboard Yard Sale Box",
    icon: "📦",
    multiplier: 1.0,
    upgradeCostCents: 0,
    description: "Sell found buttons, keys, toy rings & jewelry straight for cash.",
  },
  {
    id: "flea_market",
    name: "Friendly Flea Market Booth",
    icon: "🏪",
    multiplier: 1.25,
    upgradeCostCents: 1000,
    description: "Collectors pay +25% extra for shiny human finds!",
  },
  {
    id: "jeweler_partner",
    name: "Neighborhood Jeweler Partner",
    icon: "💎",
    multiplier: 1.5,
    upgradeCostCents: 3500,
    description: "Expert appraisals pay +50% extra on trinkets and diamond jewelry!",
  },
];

export const KNICK_KNACKS = [
  { id: "penny", name: "Lucky Penny", cents: 5, icon: "🪙", directCash: true },
  { id: "button", name: "Shiny Coat Button", cents: 10, icon: "🔘", directCash: false },
  { id: "quarter", name: "Dropped Quarter", cents: 25, icon: "🪙", directCash: true },
  { id: "brass_key", name: "Tiny Brass Key", cents: 35, icon: "🗝️", directCash: false },
  { id: "toy_ring", name: "Sparkly Toy Ring", cents: 50, icon: "💍", directCash: false },
  { id: "dollar_bill", name: "Crumpled Dollar", cents: 100, icon: "💵", directCash: true },
];

export const DIAMOND_JEWELRY = [
  {
    id: "diamond_ring",
    name: "Sparkling Diamond Ring",
    cents: 5000,
    icon: "💎",
    directCash: false,
    isRareJewelry: true,
  },
  {
    id: "diamond_bracelet",
    name: "Diamond Tennis Bracelet",
    cents: 6500,
    icon: "💎",
    directCash: false,
    isRareJewelry: true,
  },
  {
    id: "diamond_necklace",
    name: "Fancy Diamond Necklace",
    cents: 7500,
    icon: "💎",
    directCash: false,
    isRareJewelry: true,
  },
];

export const CHEZ_CHEETO_CONFIG = {
  specialId: "chez_cheeto_fingerz",
  name: "Chez Cheeto Fingerz",
  minSquirrelsBeforeEligible: 10,
  spawnChance: 0.1,
  fur: {
    id: "midnight_black",
    name: "Midnight Black",
    darkFur: true,
    body: "#282830",
    belly: "#4c4c59",
    tail: "#1b1b22",
    ear: "#e8a5a5",
    outline: "#0c0c10",
  },
  personality: {
    id: "cheesy_vip",
    label: "Rare VIP",
    stressFactor: 0.9,
    calmFactor: 1.15,
    greet: "Yo! Got cheese dust EVERYWHERE! Scrub me up and I'll tip you something super shiny!",
    thanks: "Sparkling clean! Keep this shiny rock I found by the park bench!",
  },
  dirtLevel: {
    id: "cheeto_dust",
    label: "Extra Cheesy Dust!",
    spotCount: 11,
    leafCount: 1,
    baseNuts: 5,
  },
};

export const SQUIRREL_NAMES = [
  "Sir Nuttington",
  "Acornelius",
  "Fluffernutter",
  "Hazel Nutley",
  "Squeak Spears",
  "Chestnut Norris",
  "Pecan Pie",
  "Walnut Whitman",
  "Count Fluffula",
  "Macadamia Mae",
  "Bramble Bushy",
  "Almond Joy",
  "Pistachio Pete",
  "Professor Pine",
  "Nutmeg Nell",
  "Twiggy Stardust",
  "Cashew Clay",
  "Barnaby Bark",
  "Mochi Tail",
  "Captain Crunch-Nut",
];

export const FUR_PALETTES = [
  { id: "classic_grey", name: "Park Grey", body: "#8c929c", belly: "#e4e7ec", tail: "#747b86", ear: "#f2b8b5", outline: "#3b3f47" },
  { id: "rust_red", name: "Rusty Red", body: "#c86d3b", belly: "#fae5cf", tail: "#a85226", ear: "#f6b8a0", outline: "#4d2715" },
  { id: "cinnamon", name: "Cinnamon", body: "#a66a42", belly: "#f5dec7", tail: "#87512e", ear: "#f0b49c", outline: "#452815" },
  { id: "golden", name: "Golden Honey", body: "#d9a441", belly: "#fff3cf", tail: "#bc8525", ear: "#f5c2a8", outline: "#573c12" },
  { id: "cocoa", name: "Dark Cocoa", body: "#6b4f41", belly: "#d9c5b4", tail: "#523a2e", ear: "#d9a49c", outline: "#2b1d17" },
  { id: "cream", name: "Vanilla Puff", body: "#d8c5a8", belly: "#fffaf0", tail: "#bfa786", ear: "#f5c1be", outline: "#4f4132" },
];

export const PERSONALITIES = [
  {
    id: "chill",
    label: "Chill",
    stressFactor: 0.8,
    calmFactor: 1.25,
    greet: "Hey pal! Take your time, I'm vibing.",
    thanks: "Whoa, so cozy! Nut bad at all!",
  },
  {
    id: "ticklish",
    label: "Ticklish",
    stressFactor: 0.95,
    calmFactor: 1.1,
    greet: "Hehe! Watch out, the sponge tickles!",
    thanks: "Hehehe! Best bubble bath ever!",
  },
  {
    id: "curious",
    label: "Curious",
    stressFactor: 1.0,
    calmFactor: 1.0,
    greet: "Ooh, shiny tub! What's that bottle do?",
    thanks: "Whoa, look how fluffy my tail got!",
  },
  {
    id: "dramatic",
    label: "Dramatic",
    stressFactor: 1.15,
    calmFactor: 1.05,
    greet: "Darling, I stepped in ONE puddle. Rescue me!",
    thanks: "Magnificent! Simply tail-mendous!",
  },
  {
    id: "jumpy",
    label: "Jumpy",
    stressFactor: 1.25,
    calmFactor: 1.0,
    greet: "Eep! Loud noises spook me, be gentle!",
    thanks: "Phew! You were super nice. Thank you!",
  },
];

export const DIRT_LEVELS = [
  { id: "dusty", label: "Dusty Paws", spotCount: 5, leafCount: 1, baseNuts: 2 },
  { id: "muddy", label: "Muddy Tumbler", spotCount: 8, leafCount: 2, baseNuts: 3 },
  { id: "swamp", label: "Super Muddy!", spotCount: 11, leafCount: 3, baseNuts: 4 },
];

export const STRESS_THRESHOLDS = {
  nervous: 35,
  warning: 65,
  max: 100,
  fleeGraceSeconds: 1.25,
  baseCalmPerSec: 26,
};

/**
 * Normalized interactive zones on the squirrel silhouette (in squirrel-local space:
 * x in [-1, 1], y in [-1, 1]). Generous hit radius keeps washing fun for kids.
 */
export const SQUIRREL_ZONES = [
  { id: "head_top", x: 0.05, y: -0.68, r: 0.34 },
  { id: "head_face", x: 0.2, y: -0.45, r: 0.34 },
  { id: "neck", x: 0.08, y: -0.22, r: 0.32 },
  { id: "chest", x: 0.16, y: 0.05, r: 0.36 },
  { id: "belly", x: 0.1, y: 0.32, r: 0.38 },
  { id: "back_upper", x: -0.14, y: -0.12, r: 0.34 },
  { id: "back_lower", x: -0.16, y: 0.2, r: 0.36 },
  { id: "tail_base", x: -0.42, y: 0.22, r: 0.38 },
  { id: "tail_mid", x: -0.58, y: -0.08, r: 0.4 },
  { id: "tail_tip", x: -0.46, y: -0.44, r: 0.4 },
];
