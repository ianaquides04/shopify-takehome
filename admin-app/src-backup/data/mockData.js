/* =====================================================================
   SAMPLE DATA — not from Shopify, not from MySQL.

   Everything in this file is invented preview content so the interface
   can be designed and tested before the API is wired up. Field names
   mirror server/db/schema.js (camelCase versions of the Drizzle columns)
   so swapping in real API responses later is a small change.

   Dates are generated relative to "now" so statuses always look
   consistent (an "active" drop is always inside its date window).
   ===================================================================== */

const HOUR = 3600 * 1000;
const DAY = 24 * HOUR;
const now = Date.now();
const at = (days, hours = 0) => new Date(now + days * DAY + hours * HOUR).toISOString();

export const STORE = {
  id: 1,
  shopDomain: 'odd-store-sample.myshopify.com',
};

/* ---------- drops table ---------- */
export const initialDrops = [
  {
    id: 1,
    storeId: 1,
    name: 'Cryptid Season',
    description:
      'Field-guide zines, glow-in-the-dark patches and a hoodie for people who always believed the blurry photo.',
    status: 'active',
    startAt: at(-3),
    endAt: at(4, 6),
    createdAt: at(-21),
    updatedAt: at(-3),
  },
  {
    id: 2,
    storeId: 1,
    name: 'Dice Goblin Vol. 2',
    description:
      'Polyhedral sets in resin swirls, a mimic dice vault, and a limited run of hand-numbered d20s.',
    status: 'scheduled',
    startAt: at(3, 2),
    endAt: at(10, 2),
    createdAt: at(-14),
    updatedAt: at(-2),
  },
  {
    id: 3,
    storeId: 1,
    name: 'Midnight Arcade',
    description:
      'Neon lamps, carpet socks and prints for the cabinet that ate all your quarters.',
    status: 'scheduled',
    startAt: at(11),
    endAt: at(18),
    createdAt: at(-9),
    updatedAt: at(-1),
  },
  {
    id: 4,
    storeId: 1,
    name: 'Oddity Machine: Winter Pull',
    description:
      'Mystery capsules for the in-store oddity machine. Small, strange and not refundable in spirit.',
    status: 'scheduled',
    startAt: at(19),
    endAt: at(33),
    createdAt: at(-6),
    updatedAt: at(-6),
  },
  {
    id: 5,
    storeId: 1,
    name: 'Glitch Garden',
    description: 'Pressed-flower pixel art, bug-report tees and one very confusing candle.',
    status: 'draft',
    startAt: null,
    endAt: null,
    createdAt: at(-4),
    updatedAt: at(-2),
  },
  {
    id: 6,
    storeId: 1,
    name: 'Pixel Pantry',
    description: '',
    status: 'draft',
    startAt: null,
    endAt: null,
    createdAt: at(-1),
    updatedAt: at(-1),
  },
  {
    id: 7,
    storeId: 1,
    name: 'Zine Fair Exclusives',
    description: 'Small-press zines and risograph prints, gone when they are gone.',
    status: 'completed',
    startAt: at(-30),
    endAt: at(-23),
    createdAt: at(-45),
    updatedAt: at(-22),
  },
];

/* ---------- drop_products table ---------- */
let pid = 0;
const p = (dropId, shopifyProductId, productTitle, productHandle, price, inventoryQuantity, isFeatured = false) => ({
  id: ++pid,
  dropId,
  shopifyProductId,
  productTitle,
  productHandle,
  price: price.toFixed(2),
  inventoryQuantity,
  isFeatured,
  createdAt: at(-10),
});

export const initialDropProducts = [
  // Cryptid Season (active)
  p(1, '7841200010001', 'Field Guide to Probably-Real Creatures (Zine)', 'cryptid-field-guide-zine', 14, 120, true),
  p(1, '7841200010002', 'Glow Moth Patch Set', 'glow-moth-patch-set', 12, 8),
  p(1, '7841200010003', 'Blurry Photo Oversized Hoodie', 'blurry-photo-hoodie', 68, 36, true),
  p(1, '7841200010004', 'Cryptid Sighting Enamel Pin', 'cryptid-sighting-pin', 9, 0),
  p(1, '7841200010005', 'Swamp Light Glass Candle', 'swamp-light-candle', 24, 42),
  p(1, '7841200010006', 'Trail Cam Sticker Pack', 'trail-cam-sticker-pack', 6, 210),
  // Dice Goblin Vol. 2 (scheduled)
  p(2, '7841200020001', 'Goblin Swirl Polyhedral Dice Set', 'goblin-swirl-dice-set', 32, 64, true),
  p(2, '7841200020002', 'Mimic Chest Dice Vault', 'mimic-chest-dice-vault', 45, 22, true),
  p(2, '7841200020003', 'Hand-Numbered Gold d20', 'hand-numbered-gold-d20', 38, 5),
  p(2, '7841200020004', 'Critical Fail Felt Dice Tray', 'critical-fail-dice-tray', 28, 30),
  p(2, '7841200020005', 'Snack Goblin Enamel Pin', 'snack-goblin-pin', 9, 75),
  // Midnight Arcade (scheduled)
  p(3, '7841200030001', 'Neon Ghost Desk Lamp', 'neon-ghost-desk-lamp', 59, 18, true),
  p(3, '7841200030002', 'Arcade Carpet Socks', 'arcade-carpet-socks', 16, 90),
  p(3, '7841200030003', 'Insert Coin Risograph Print', 'insert-coin-riso-print', 30, 40),
  p(3, '7841200030004', 'High Score Tote', 'high-score-tote', 22, 12),
  // Oddity Machine: Winter Pull (scheduled)
  p(4, '7841200040001', 'Oddity Capsule (Small)', 'oddity-capsule-small', 5, 300),
  p(4, '7841200040002', 'Oddity Capsule (Large)', 'oddity-capsule-large', 12, 150, true),
  // Glitch Garden (draft)
  p(5, '7841200050001', 'Bug Report Tee', 'bug-report-tee', 34, 55),
  p(5, '7841200050002', 'Pressed Pixel Flower Frame', 'pressed-pixel-flower-frame', 40, 14),
  p(5, '7841200050003', 'Segfault Candle', 'segfault-candle', 26, 0),
  // Zine Fair Exclusives (completed)
  p(7, '7841200070001', 'Mothman Fan Club Zine', 'mothman-fan-club-zine', 8, 0, true),
  p(7, '7841200070002', 'Risograph Moon Phase Print Set', 'riso-moon-phase-print-set', 36, 4),
  p(7, '7841200070003', 'Tiny Press Sticker Sheet', 'tiny-press-sticker-sheet', 4, 17),
];

/* Products that exist in the (imaginary) catalogue and can be assigned in the
   "Assign products" dialog. Replace with a Shopify Admin API query later. */
export const sampleCatalog = [
  { shopifyProductId: '7841200090001', productTitle: 'Wizard Cat Tarot Deck', productHandle: 'wizard-cat-tarot-deck', price: '29.00', inventoryQuantity: 48 },
  { shopifyProductId: '7841200090002', productTitle: 'Lo-fi Cassette Tote', productHandle: 'lofi-cassette-tote', price: '21.00', inventoryQuantity: 33 },
  { shopifyProductId: '7841200090003', productTitle: 'Cursed Cartridge Art Print', productHandle: 'cursed-cartridge-print', price: '27.00', inventoryQuantity: 9 },
  { shopifyProductId: '7841200090004', productTitle: 'Tabletop Terrain Starter Kit', productHandle: 'tabletop-terrain-starter-kit', price: '54.00', inventoryQuantity: 20 },
  { shopifyProductId: '7841200090005', productTitle: 'Retro Handheld Sticker Pack', productHandle: 'retro-handheld-sticker-pack', price: '7.00', inventoryQuantity: 160 },
  { shopifyProductId: '7841200090006', productTitle: 'Pixel Heart Hoodie', productHandle: 'pixel-heart-hoodie', price: '64.00', inventoryQuantity: 27 },
  { shopifyProductId: '7841200090007', productTitle: 'Dungeon Master Screen Mini', productHandle: 'dungeon-master-screen-mini', price: '19.00', inventoryQuantity: 2 },
  { shopifyProductId: '7841200090008', productTitle: 'Haunted CRT Enamel Pin', productHandle: 'haunted-crt-pin', price: '10.00', inventoryQuantity: 0 },
  { shopifyProductId: '7841200090009', productTitle: 'Save Point Candle', productHandle: 'save-point-candle', price: '24.00', inventoryQuantity: 61 },
  { shopifyProductId: '7841200090010', productTitle: 'Glitch Cat Patch', productHandle: 'glitch-cat-patch', price: '8.00', inventoryQuantity: 85 },
];

/* ---------- activity_logs table ---------- */
let aid = 0;
const a = (dropId, action, description, hoursAgo) => ({
  id: ++aid,
  storeId: 1,
  dropId,
  action,
  description,
  createdAt: at(0, -hoursAgo),
});

export const initialActivity = [
  a(1, 'status_changed', 'Cryptid Season went from scheduled to active.', 71),
  a(2, 'product_assigned', 'Assigned “Hand-Numbered Gold d20” to Dice Goblin Vol. 2.', 52),
  a(2, 'product_featured', 'Marked “Mimic Chest Dice Vault” as featured in Dice Goblin Vol. 2.', 50),
  a(3, 'drop_updated', 'Moved the start date of Midnight Arcade to the later slot.', 30),
  a(5, 'drop_updated', 'Updated the description of Glitch Garden.', 46),
  a(1, 'product_removed', 'Removed “Moth Wing Choker” from Cryptid Season.', 96),
  a(6, 'drop_created', 'Created the draft drop Pixel Pantry.', 26),
  a(3, 'product_assigned', 'Assigned “High Score Tote” to Midnight Arcade.', 22),
  a(4, 'drop_updated', 'Scheduled Oddity Machine: Winter Pull.', 140),
  a(4, 'status_changed', 'Oddity Machine: Winter Pull went from draft to scheduled.', 139),
  a(4, 'drop_created', 'Created the draft drop Oddity Machine: Winter Pull.', 144),
  a(7, 'status_changed', 'Zine Fair Exclusives went from active to completed.', 530),
  a(7, 'product_featured', 'Marked “Mothman Fan Club Zine” as featured in Zine Fair Exclusives.', 560),
  a(1, 'product_assigned', 'Assigned “Blurry Photo Oversized Hoodie” to Cryptid Season.', 380),
  a(2, 'drop_created', 'Created the draft drop Dice Goblin Vol. 2.', 336),
  a(5, 'drop_created', 'Created the draft drop Glitch Garden.', 96),
].sort((x, y) => new Date(y.createdAt) - new Date(x.createdAt));

/* ---------- recommendations table ---------- */
let rid = 0;
const r = (dropId, recommendationType, message, score, isRead, hoursAgo) => ({
  id: ++rid,
  storeId: 1,
  dropId,
  recommendationType,
  message,
  score,
  isRead,
  createdAt: at(0, -hoursAgo),
});

export const initialRecommendations = [
  r(1, 'low_inventory', '“Cryptid Sighting Enamel Pin” is sold out while Cryptid Season is live. Restock it or remove it from the drop.', 96, false, 5),
  r(2, 'upcoming_drop', 'Dice Goblin Vol. 2 starts in about 3 days. Double-check the featured products and prices before it goes live.', 88, false, 9),
  r(1, 'low_inventory', '“Glow Moth Patch Set” has 8 units left. At the current pace it may sell out before the drop ends.', 82, false, 12),
  r(2, 'inventory_concern', '“Hand-Numbered Gold d20” has only 5 units for a launch product. Consider capping orders per customer.', 79, false, 20),
  r(5, 'needs_attention', 'Glitch Garden has no start date and one sold-out product. Schedule it or move it back to the backlog.', 71, false, 30),
  r(6, 'product_organization', 'Pixel Pantry has no products or description yet. Add at least one product so it can be scheduled.', 64, false, 26),
  r(3, 'upcoming_drop', 'Midnight Arcade has four products but nothing under 10 units except one tote. Review stock before announcing.', 58, true, 60),
  r(4, 'product_organization', 'Both Oddity Capsules are in this drop. Consider a third price tier to widen the pull range.', 41, true, 100),
  r(7, 'inventory_concern', 'Zine Fair Exclusives is over, and two products have 0 and 4 units left. Archive or restock them.', 33, true, 400),
];
