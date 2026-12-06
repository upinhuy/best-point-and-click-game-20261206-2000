// inventory.js — the player's pockets and the inventory strip.
// One job: own the list of carried items, the selected item, and drawing the
// strip (icons are drawn in code, so the game loads no image files).

import { ITEMS, INVENTORY_TOP, INVENTORY_HEIGHT, CANVAS_WIDTH } from './config.js';

export const SLOT_COUNT = 6;
export const SLOT_SIZE = 76;
export const SLOT_GAP = 14;

export function createInventory() {
  // Mira starts with her lantern and her father's note: two objects, always
  // visible in the strip from the very first screenshot.
  return { items: ['lantern', 'note'], selected: null };
}

export function hasItem(inventory, id) {
  return inventory.items.includes(id);
}

export function addItem(inventory, id) {
  if (!hasItem(inventory, id) && inventory.items.length < SLOT_COUNT) {
    inventory.items.push(id);
  }
  return inventory.items;
}

export function removeItem(inventory, id) {
  inventory.items = inventory.items.filter((item) => item !== id);
  if (inventory.selected === id) inventory.selected = null;
}

export function selectItem(inventory, id) {
  inventory.selected = inventory.selected === id ? null : id;
}

export function clearSelection(inventory) {
  inventory.selected = null;
}

// Which slot, if any, holds the point (canvas coordinates).
export function slotAt(inventory, x, y) {
  const layout = slotLayout();
  for (let i = 0; i < layout.length; i++) {
    const slot = layout[i];
    if (x >= slot.x && x <= slot.x + SLOT_SIZE && y >= slot.y && y <= slot.y + SLOT_SIZE) {
      return i;
    }
  }
  return -1;
}

export function slotLayout() {
  const totalWidth = SLOT_COUNT * SLOT_SIZE + (SLOT_COUNT - 1) * SLOT_GAP;
  const startX = (CANVAS_WIDTH - totalWidth) / 2;
  const y = INVENTORY_TOP + (INVENTORY_HEIGHT - SLOT_SIZE) / 2;
  const slots = [];
  for (let i = 0; i < SLOT_COUNT; i++) {
    slots.push({ x: startX + i * (SLOT_SIZE + SLOT_GAP), y });
  }
  return slots;
}

// Draw one item's icon inside a slot, in the game's own painted style.
export function drawItemIcon(ctx, id, cx, cy, size) {
  const s = size / 76;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(s, s);
  ctx.lineWidth = 3;
  ctx.lineJoin = 'round';
  if (id === 'lantern') {
    ctx.fillStyle = '#2b3a55';
    ctx.fillRect(-14, -22, 28, 34);
    ctx.fillStyle = '#ffd76a';
    ctx.beginPath();
    ctx.arc(0, -5, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#1d2739';
    ctx.strokeRect(-14, -22, 28, 34);
    ctx.beginPath();
    ctx.moveTo(0, -22);
    ctx.lineTo(0, -30);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -30, 5, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = '#2b3a55';
    ctx.fillRect(-18, 12, 36, 6);
  } else if (id === 'note') {
    ctx.fillStyle = '#f4ead2';
    ctx.fillRect(-14, -20, 28, 40);
    ctx.strokeStyle = '#8a7a5a';
    ctx.strokeRect(-14, -20, 28, 40);
    ctx.strokeStyle = '#5a4a33';
    ctx.beginPath();
    ctx.moveTo(-9, -10);
    ctx.lineTo(9, -10);
    ctx.moveTo(-9, -2);
    ctx.lineTo(9, -2);
    ctx.moveTo(-9, 6);
    ctx.lineTo(4, 6);
    ctx.stroke();
    ctx.fillStyle = '#c0392b';
    ctx.beginPath();
    ctx.arc(8, 13, 4, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'fish') {
    ctx.fillStyle = '#b8cdd9';
    ctx.beginPath();
    ctx.ellipse(0, 0, 20, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(18, 0);
    ctx.lineTo(30, -9);
    ctx.lineTo(30, 9);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#2c3e50';
    ctx.beginPath();
    ctx.arc(-12, -2, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#7d97a8';
    ctx.beginPath();
    ctx.moveTo(-2, -8);
    ctx.quadraticCurveTo(2, 0, -2, 8);
    ctx.stroke();
  } else if (id === 'matches') {
    ctx.fillStyle = '#a93226';
    ctx.fillRect(-16, -18, 32, 36);
    ctx.fillStyle = '#f4ead2';
    ctx.fillRect(-16, -18, 32, 10);
    ctx.strokeStyle = '#6e2016';
    ctx.strokeRect(-16, -18, 32, 36);
    ctx.fillStyle = '#f5d76e';
    ctx.fillRect(-12, 2, 4, 10);
    ctx.fillRect(-4, 2, 4, 10);
    ctx.fillRect(4, 2, 4, 10);
    ctx.fillRect(12, 2, 4, 10);
  } else if (id === 'key') {
    ctx.strokeStyle = '#d4a017';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(-8, -8, 10, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(22, 22);
    ctx.stroke();
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(14, 14);
    ctx.lineTo(20, 8);
    ctx.moveTo(18, 18);
    ctx.lineTo(24, 12);
    ctx.stroke();
  } else if (id === 'oil') {
    ctx.fillStyle = '#7d6608';
    ctx.beginPath();
    ctx.moveTo(-14, -6);
    ctx.lineTo(-14, 18);
    ctx.lineTo(14, 18);
    ctx.lineTo(14, -6);
    ctx.quadraticCurveTo(14, -16, 4, -16);
    ctx.lineTo(-4, -16);
    ctx.quadraticCurveTo(-14, -16, -14, -6);
    ctx.fill();
    ctx.strokeStyle = '#4a3c05';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(4, -16);
    ctx.lineTo(16, -26);
    ctx.lineTo(24, -22);
    ctx.lineTo(14, -10);
    ctx.stroke();
    ctx.fillStyle = '#f5d76e';
    ctx.fillRect(-9, 0, 18, 6);
  }
  ctx.restore();
}

// Draw the whole inventory strip: label, slots, icons, names, selection ring.
export function drawInventoryStrip(ctx, inventory) {
  ctx.save();
  ctx.fillStyle = '#14101d';
  ctx.fillRect(0, INVENTORY_TOP, CANVAS_WIDTH, INVENTORY_HEIGHT);
  ctx.fillStyle = '#2c2340';
  ctx.fillRect(0, INVENTORY_TOP, CANVAS_WIDTH, 3);
  ctx.fillStyle = '#cbb98a';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('INVENTORY', 28, INVENTORY_TOP + 26);
  ctx.fillStyle = '#8f86a8';
  ctx.font = '13px Georgia, serif';
  ctx.fillText('click an object, then click where to use it', 28, INVENTORY_TOP + 50);
  if (inventory.selected) {
    ctx.fillStyle = '#ffd76a';
    ctx.font = 'italic 14px Georgia, serif';
    ctx.fillText(`Holding: ${ITEMS[inventory.selected].name} — ${ITEMS[inventory.selected].blurb}`, 28, INVENTORY_TOP + 76);
  }
  const layout = slotLayout();
  for (let i = 0; i < SLOT_COUNT; i++) {
    const slot = layout[i];
    const id = inventory.items[i];
    ctx.fillStyle = id ? '#241d33' : '#1a1426';
    ctx.strokeStyle = inventory.selected && id === inventory.selected ? '#ffd76a' : '#4a3f66';
    ctx.lineWidth = inventory.selected && id === inventory.selected ? 3 : 2;
    roundRect(ctx, slot.x, slot.y, SLOT_SIZE, SLOT_SIZE, 10);
    ctx.fill();
    ctx.stroke();
    if (id) {
      drawItemIcon(ctx, id, slot.x + SLOT_SIZE / 2, slot.y + SLOT_SIZE / 2 - 6, 56);
      ctx.fillStyle = '#e8ddc0';
      ctx.font = '12px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(ITEMS[id].name, slot.x + SLOT_SIZE / 2, slot.y + SLOT_SIZE - 12);
    }
  }
  ctx.restore();
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
