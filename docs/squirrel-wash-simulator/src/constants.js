/*
 * Copyright (c) 2026 Branden Archer. All rights reserved.
 * Licensed under the BSD 3-Clause License; see LICENSE in the project root.
 * SPDX-License-Identifier: BSD-3-Clause
 */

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
    unlocksAutoSell: false,
    description: "Sell found buttons, keys, toy rings & jewelry straight for cash.",
  },
  {
    id: "flea_market",
    name: "Friendly Flea Market Booth",
    icon: "🏪",
    multiplier: 1.25,
    upgradeCostCents: 1000,
    unlocksAutoSell: false,
    description: "Collectors pay +25% extra for shiny human finds!",
  },
  {
    id: "jeweler_partner",
    name: "Neighborhood Jeweler Partner",
    icon: "💎",
    multiplier: 1.5,
    upgradeCostCents: 3500,
    unlocksAutoSell: false,
    description: "Expert appraisals pay +50% extra on trinkets and diamond jewelry!",
  },
  {
    id: "auction_house",
    name: "Squirrelville Auction House",
    icon: "🏛️",
    multiplier: 2.0,
    upgradeCostCents: 7500,
    unlocksAutoSell: true,
    description: "VIP auctioneers pay 2× top dollar + unlocks optional Auto-Sell for Treasures!",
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
    id: "diamond_cufflinks",
    name: "Royal Diamond Cufflinks",
    cents: 4800,
    icon: "💎",
    directCash: false,
    isRareJewelry: true,
  },
  {
    id: "diamond_ring",
    name: "Sparkling Diamond Ring",
    cents: 5000,
    icon: "💍",
    directCash: false,
    isRareJewelry: true,
  },
  {
    id: "diamond_earrings",
    name: "Pair of Diamond Earrings",
    cents: 5500,
    icon: "✨",
    directCash: false,
    isRareJewelry: true,
  },
  {
    id: "diamond_brooch",
    name: "Diamond Star Brooch",
    cents: 6000,
    icon: "🌟",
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
    id: "diamond_pendant",
    name: "Heart-Cut Diamond Pendant",
    cents: 7000,
    icon: "🩵",
    directCash: false,
    isRareJewelry: true,
  },
  {
    id: "diamond_necklace",
    name: "Fancy Diamond Necklace",
    cents: 7500,
    icon: "📿",
    directCash: false,
    isRareJewelry: true,
  },
  {
    id: "diamond_watch",
    name: "Diamond-Studded Watch",
    cents: 8000,
    icon: "⌚",
    directCash: false,
    isRareJewelry: true,
  },
  {
    id: "diamond_tiara",
    name: "Tiny Diamond Tiara",
    cents: 8500,
    icon: "👑",
    directCash: false,
    isRareJewelry: true,
  },
  {
    id: "diamond_cocktail_ring",
    name: "Giant Diamond Cocktail Ring",
    cents: 9500,
    icon: "💎",
    directCash: false,
    isRareJewelry: true,
  },
];

export const EQUIPMENT_UPGRADES = {
  hose: [
    {
      id: "leaky_watering_can",
      name: "Leaky Watering Can",
      icon: "💧",
      costCents: 0,
      speedMultiplier: 1.0,
      description: "Old rusty tin watering can. Gets the job done slowly!",
    },
    {
      id: "garden_sprayer",
      name: "Garden Sprayer Hose",
      icon: "🚿",
      costCents: 300,
      speedMultiplier: 1.45,
      description: "Wide sparkling spray wets and rinses squirrels 45% faster!",
    },
    {
      id: "spa_showerhead",
      name: "Warm Spa Showerhead",
      icon: "🛁",
      costCents: 1800,
      speedMultiplier: 2.0,
      description: "Gleaming spa sprayer wets and rinses 2× faster with cozy mist!",
    },
  ],
  scrubSoap: [
    {
      id: "worn_shampoo_sponge",
      name: "Worn Soap & Ragged Sponge",
      icon: "🧽",
      costCents: 0,
      scrubMultiplier: 1.0,
      maxShampooUses: 12,
      refillCostCents: 0,
      description: "Humble starter soap & sponge (12 uses, free refills).",
    },
    {
      id: "microfiber_big_bottle",
      name: "Microfiber Sponge & Big Bottle",
      icon: "🫧",
      costCents: 500,
      scrubMultiplier: 1.55,
      maxShampooUses: 24,
      refillCostCents: 50,
      description: "55% faster scrubbing, bigger rainbow bubbles & 24-use bottle ($0.50 refills; free cheap soap if broke!).",
    },
  ],
  towel: [
    {
      id: "tattered_towel",
      name: "Tattered Towel",
      icon: "🧻",
      costCents: 0,
      speedMultiplier: 1.0,
      description: "Patched old backyard towel. Gentle and stress-free.",
    },
    {
      id: "plush_spa_towel",
      name: "Plush Spa Towel",
      icon: "🧣",
      costCents: 400,
      speedMultiplier: 1.65,
      description: "Extra-fluffy spa towel dries 65% faster with zero stress!",
    },
  ],
  dryer: [
    {
      id: "hand_me_down_dryer",
      name: "Hand-Me-Down Dryer",
      icon: "💨",
      costCents: 0,
      speedMultiplier: 1.0,
      zeroStressHigh: false,
      description: "Noisy old hair dryer — High speed scares squirrels!",
    },
    {
      id: "whisper_quiet_dryer",
      name: "Whisper-Quiet Squirrel Dryer",
      icon: "🌬️",
      costCents: 1200,
      speedMultiplier: 1.25,
      zeroStressHigh: true,
      description: "Special ultra-quiet squirrel dryer — ZERO stress even on High speed!",
    },
  ],
  styler: [
    {
      id: "old_comb_and_gel",
      name: "Old Comb & Basic Gel",
      icon: "🪮",
      costCents: 0,
      speedMultiplier: 1.0,
      bonusNuts: 0,
      description: "Missing-tooth comb & basic gel tube.",
    },
    {
      id: "salon_grooming_kit",
      name: "Pro Salon Grooming Kit",
      icon: "✨",
      costCents: 800,
      speedMultiplier: 1.6,
      bonusNuts: 1,
      description: "60% faster styling, dazzling sparkles & +1 bonus nut per wash!",
    },
  ],
};

export const STOREFRONT_CONFIG = {
  id: "storefront_salon",
  name: "Cozy Squirrel Wash Storefront",
  icon: "🏠",
  costCents: 5000,
  requiredEquipmentUpgrades: 3,
  bonusNuts: 1,
  maxQueueSize: 6,
  arrivalIntervalSeconds: 7.5,
  description:
    "Move out of the backyard into a sparkling indoor Squirrel Wash Salon! Faster customers, room for 6 waiting squirrels, +1 bonus nut per wash, and no rent!",
};

export const CHEAP_SOAP_FREE_USES = 6;

export const BUSINESS_PHASES = [
  {
    phase: 1,
    id: "pricing",
    title: "Phase 1: Wash Menu & Pricing",
    icon: "🏷️",
    unlockCostCents: 0,
    minStorefrontWashes: 0,
    lesson:
      "Business Lesson — Supply & Demand: Better shop quality (Stars) lets you charge higher nut prices, while pricing too high makes squirrels walk past!",
    unlockSummary:
      "Set your own Wash Price, track Squirrel Demand, and decorate your salon to earn up to 5 Stars!",
  },
  {
    phase: 2,
    id: "staff",
    title: "Phase 2: Delegation & Hiring Staff",
    icon: "🤝",
    unlockCostCents: 2000,
    minStorefrontWashes: 2,
    lesson:
      "Business Lesson — Delegation & Profit Margin: You only have two hands! Hiring helpers lets your shop wash multiple squirrels at once while sharing a small slice of each wash.",
    unlockSummary:
      "Install a 2nd Wash Tub, hire friendly Wash Helpers & a Shop Clerk, and train your team!",
  },
  {
    phase: 3,
    id: "automation",
    title: "Phase 3: Automated Squirrel-Wash Tunnel",
    icon: "⚙️",
    unlockCostCents: 3500,
    minHelpersHired: 1,
    lesson:
      "Business Lesson — Automation & Systems: Turning a craft into a repeatable machine costs more upfront, but washes way more customers automatically!",
    unlockSummary:
      "Build a drive-through Automated Squirrel-Wash Tunnel module-by-module while keeping VIP hand-washing for rare stars like Chez!",
  },
  {
    phase: 4,
    id: "franchising",
    title: "Phase 4: Town Map & Multi-Shop Franchising",
    icon: "🗺️",
    unlockCostCents: 5000,
    minTunnelModules: 1,
    lesson:
      "Business Lesson — Market Expansion & Franchising: Different neighborhoods want different prices and styles. Hire Branch Managers so shops run themselves while you grow your empire!",
    unlockSummary:
      "Unlock the Squirrelville Town Map, open branches in new neighborhoods, tune local prices, and hire Branch Managers!",
  },
  {
    phase: 5,
    id: "brand",
    title: "Phase 5: Brand, Marketing & Supply Chain",
    icon: "📣",
    unlockCostCents: 15000,
    minBranchesOpen: 2,
    lesson:
      "Business Lesson — Brand & Vertical Integration: Marketing grows demand at EVERY shop at once, and owning your own soap & snack factories lowers costs while multiplying profits!",
    unlockSummary:
      "Launch Squirrelville Marketing Campaigns (even starring Chez Cheeto Fingerz!) and build your own Squirrel Suds Soap Factory & Snack Co.!",
  },
  {
    phase: 6,
    id: "world_franchising",
    title: "Phase 6: Regional & World Franchising",
    icon: "🌎",
    unlockCostCents: 60000,
    minFactoriesBuilt: 1,
    minCampaignsLaunched: 1,
    lesson:
      "Business Lesson — Franchising & Royalties: Instead of running every shop yourself, other owners pay to use your trusted brand & wash tunnels, sending steady royalties back to HQ!",
    unlockSummary:
      "Open Squirrel Wash Worldwide HQ, license franchises across famous regions, and upgrade HQ Brand Standards!",
  },
  {
    phase: 7,
    id: "legacy",
    title: "Phase 7: Innovation & Community Legacy",
    icon: "🏆",
    unlockCostCents: 200000,
    minFranchisesLicensed: 2,
    lesson:
      "Business Lesson — Innovation & Giving Back: Great businesses use their success to invent awesome clean technology and give back lasting parks & landmarks to their community!",
    unlockSummary:
      "Fund 3 joyful Squirrelville Landmark Projects to earn the Golden Acorn Empire Trophy (and keep playing forever!).",
  },
];

export const REGIONAL_FRANCHISES = [
  {
    id: "redwood_forest",
    name: "Redwood National Forest",
    icon: "🌲",
    costCents: 45000,
    royaltyCentsPer5s: 600,
    description: "Giant redwood trees, giant fluffy tails! Sends +$6.00 royalties every 5s.",
  },
  {
    id: "big_city_park",
    name: "Big City Central Park",
    icon: "🏙️",
    costCents: 90000,
    royaltyCentsPer5s: 1400,
    description: "Millions of busy city squirrels on lunch break! Sends +$14.00 royalties every 5s.",
  },
  {
    id: "snowy_pine_resort",
    name: "Snowy Pine Ski Resort",
    icon: "🏔️",
    costCents: 160000,
    royaltyCentsPer5s: 2600,
    description: "Warm bubble baths after squirrel snowboarding! Sends +$26.00 royalties every 5s.",
  },
  {
    id: "tropical_island",
    name: "Tropical Coconut Island",
    icon: "🏝️",
    costCents: 280000,
    royaltyCentsPer5s: 4800,
    description: "Sunny palm-tree paradise franchise! Sends +$48.00 royalties every 5s.",
  },
];

export const HQ_STANDARDS = [
  {
    id: "franchise_handbook",
    name: "Official Squirrel Wash Handbook",
    icon: "📘",
    costCents: 75000,
    royaltyBonus: 0.25,
    description: "Teaches every franchise the secret to happy squirrels (+25% to ALL royalties!).",
  },
  {
    id: "worldwide_logistics",
    name: "Worldwide Squirrel Suds Logistics",
    icon: "🚚",
    costCents: 180000,
    royaltyBonus: 0.5,
    description: "Ships your factory soap & snacks across every region (+50% to ALL royalties!).",
  },
];

export const LEGACY_PROJECTS = [
  {
    id: "treehouse_park",
    name: "Grand Squirrelville Treehouse Park",
    icon: "🌳",
    costCents: 250000,
    description: "Rope bridges, zip lines, and free acorn fountains for every squirrel in town!",
  },
  {
    id: "bubble_dome",
    name: "Solar-Powered Rainbow Bubble Dome",
    icon: "🫧",
    costCents: 450000,
    description: "Clean solar-powered rainbow bubbles gently floating across Squirrelville's sky!",
  },
  {
    id: "golden_acorn",
    name: "The Golden Acorn Monument",
    icon: "🏆",
    costCents: 800000,
    description: "A gleaming golden monument celebrating your journey from backyard tub to worldwide empire!",
  },
];

export const MARKETING_CAMPAIGNS = [
  {
    id: "tree_flyers",
    name: "Park Tree Flyers",
    icon: "🌲",
    costCents: 12000,
    trafficBonus: 0.25,
    description: "Colorful posters on every oak tree bring +25% faster customer traffic to ALL shops!",
  },
  {
    id: "dancing_mascot",
    name: "Dancing Squirrel Mascot",
    icon: "🐿️",
    costCents: 22000,
    starBonus: 0.5,
    description: "A cheerful waving mascot outside your window adds +0.5★ Brand Appeal to EVERY shop!",
  },
  {
    id: "radio_jingle",
    name: "Squirrelville Radio Jingle",
    icon: "📻",
    costCents: 36000,
    priceToleranceBonus: 1,
    description: "Everyone hums your catchy wash song! Squirrels gladly pay +1 higher nut price everywhere!",
  },
  {
    id: "chez_commercial",
    name: "Chez Cheeto Fingerz TV Ad",
    icon: "⭐",
    costCents: 55000,
    chezChanceMultiplier: 2.5,
    bonusNuts: 1,
    description: "Star-studded commercial makes rare VIP Chez visit 2.5× more often + adds +1 bonus nut per wash!",
  },
];

export const SUPPLY_CHAIN_FACTORIES = [
  {
    id: "soap_factory",
    name: "Squirrel Suds Soap Factory",
    icon: "🧴",
    costCents: 30000,
    passiveCentsPer5s: 150,
    freeUnlimitedSoap: true,
    description:
      "Make your own deluxe shampoo! Refills become FREE & automatic forever + extra bottles sell to pet stores (+$1.50 every 5s)!",
  },
  {
    id: "snack_company",
    name: "Squirrel Wash Snack Co.",
    icon: "🥜",
    costCents: 48000,
    passiveCentsPer5s: 250,
    nutSaleMultiplier: 1.5,
    description:
      "Package your own Acorn Cookies & Nut Butter! Boosts ALL nut sales by 1.5× + earns +$2.50 every 5s from grocery shelves!",
  },
];

export const SALON_DECOR_UPGRADES = [
  {
    id: "cozy_plants",
    name: "Cozy Rug & Potted Plants",
    icon: "🪴",
    costCents: 1500,
    starBonus: 0.7,
    description: "Makes the salon welcoming (+0.7★ Shop Quality).",
  },
  {
    id: "treat_bar",
    name: "Acorn Cookie Treat Bar",
    icon: "🍪",
    costCents: 3500,
    starBonus: 0.8,
    description: "Waiting squirrels snack happily (+0.8★ Shop Quality).",
  },
  {
    id: "sparkle_chandelier",
    name: "Sparkling Bubble Chandelier",
    icon: "✨",
    costCents: 7500,
    starBonus: 1.0,
    description: "Pure luxury glow (+1.0★ Shop Quality — fancy squirrels love it!).",
  },
];

export const STAFF_CATALOG = [
  {
    id: "barnaby_groomer",
    role: "washer",
    name: "Barnaby the Gentle Groomer",
    icon: "🧑‍🔧",
    costCents: 2500,
    washSeconds: 9.5,
    tipShareRatio: 0.15,
    wishMatchChance: 0.35,
    description: "Works Tub #2 automatically every ~9.5s (keeps a 15% helper share).",
  },
  {
    id: "pip_stylist",
    role: "washer",
    name: "Pip the Speedy Stylist",
    icon: "💇",
    costCents: 5500,
    washSeconds: 6.5,
    tipShareRatio: 0.15,
    wishMatchChance: 0.7,
    description: "Speedy 2nd helper who matches squirrel Wish Badges often!",
  },
  {
    id: "hazel_clerk",
    role: "clerk",
    name: "Hazel the Front-Desk Clerk",
    icon: "🧾",
    costCents: 3500,
    description: "Automatically refills your shampoo bottle when low (if you have cash) and boosts customer charm (+0.3★)!",
  },
];

export const STAFF_TRAINING_CONFIG = {
  maxLevel: 3,
  baseCostCents: 4000,
  costStepCents: 3500,
  speedBonusPerLevel: 0.2,
  wishBonusPerLevel: 0.12,
};

export const TUNNEL_MODULES = [
  {
    id: "waterfall_arch",
    name: "Warm Waterfall Arch",
    icon: "🌊",
    costCents: 5500,
    cycleSeconds: 8.5,
    bonusNuts: 0,
    description: "Launches the Automated Squirrel-Wash Tunnel! Auto-washes a squirrel every 8.5s.",
  },
  {
    id: "foam_brushes",
    name: "Spinning Soft Foam Brushes",
    icon: "🫧",
    costCents: 8500,
    cycleSeconds: 6.0,
    bonusNuts: 0,
    description: "Fluffy rotating brushes speed up the wash tunnel to every 6.0s!",
  },
  {
    id: "air_curtain",
    name: "Whisper-Quiet Air Curtain",
    icon: "🌬️",
    costCents: 12000,
    cycleSeconds: 4.4,
    bonusNuts: 1,
    description: "Zero-stress speed drying! Every 4.4s + 1 bonus nut per tunnel wash.",
  },
  {
    id: "fluff_puffers",
    name: "Fluff-O-Matic Style Puffers",
    icon: "✨",
    costCents: 16500,
    cycleSeconds: 3.2,
    bonusNuts: 2,
    description: "Auto-fluffs tails to perfection! Every 3.2s + 2 bonus nuts per wash!",
  },
];

export const TOWN_BRANCHES = [
  {
    id: "oak_park",
    name: "Oak Park Original",
    icon: "🌳",
    openCostCents: 0,
    managerCostCents: 8000,
    marketType: "Balanced Neighborhood",
    themeId: "oak_park",
    trafficMultiplier: 1.0,
    priceToleranceOffset: 0,
    extraDirtNuts: 0,
    treasureChance: 0.38,
    defaultPrice: 4,
    description: "Your cozy original salon! Friendly neighborhood squirrels who appreciate fair prices.",
  },
  {
    id: "acorn_mall",
    name: "Acorn Mall Express",
    icon: "🛍️",
    openCostCents: 14000,
    managerCostCents: 11000,
    marketType: "High-Traffic Budget",
    themeId: "acorn_mall",
    trafficMultiplier: 1.55,
    priceToleranceOffset: -1.0,
    extraDirtNuts: 0,
    treasureChance: 0.35,
    defaultPrice: 3,
    description: "Huge mall foot traffic! Shoppers love low prices and fast Automated Wash Tunnels.",
  },
  {
    id: "pecan_heights",
    name: "Pecan Heights Luxury Spa",
    icon: "🏰",
    openCostCents: 28000,
    managerCostCents: 16000,
    marketType: "Wealthy Luxury Market",
    themeId: "pecan_heights",
    trafficMultiplier: 0.9,
    priceToleranceOffset: 2.5,
    extraDirtNuts: 1,
    treasureChance: 0.52,
    defaultPrice: 7,
    description: "Fancy uptown squirrels gladly pay premium nut prices for high-star salon luxury!",
  },
  {
    id: "pinecone_beach",
    name: "Pinecone Beach Boardwalk",
    icon: "🏖️",
    openCostCents: 45000,
    managerCostCents: 22000,
    marketType: "Sandy High-Reward Crowd",
    themeId: "pinecone_beach",
    trafficMultiplier: 1.3,
    priceToleranceOffset: 1.0,
    extraDirtNuts: 2,
    treasureChance: 0.6,
    defaultPrice: 6,
    description: "Extra-sandy beach squirrels bring huge nut payouts and tons of shiny lost boardwalk treasures!",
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
