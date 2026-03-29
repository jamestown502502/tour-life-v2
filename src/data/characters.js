const CHARACTER_DEFS = {
  Player: { bodyColor: 0x2255aa, hairColor: 0x222222, skinTone: '#f2d3b1' },
  Ryder:  { bodyColor: 0x991111, hairColor: 0x111111, skinTone: '#e0a37e' },
  Nova:   { bodyColor: 0x114499, hairColor: 0x00cccc, skinTone: '#f2d3b1' },
  Zoe:    { bodyColor: 0x551166, hairColor: 0xdddddd, skinTone: '#c09060' },
};

/**
 * Draws a detailed pixel-art character into a Phaser container using Graphics primitives.
 * All sizes in internal pixel units (16-wide body).
 */
export function drawCharacter(scene, container, characterKey, playerData = {}) {
  const def = CHARACTER_DEFS[characterKey] || CHARACTER_DEFS.Player;
  const bodyColor = playerData.bodyColor || def.bodyColor;
  const hairColor = playerData.hairColor || def.hairColor;
  const skinHex  = playerData.skinTone || def.skinTone;
  const skinColor = parseInt(skinHex.replace('#', ''), 16);

  const g = scene.make.graphics({ x: 0, y: 0 }, false);

  // ── Legs ──────────────────────────────────────────────
  g.fillStyle(0x223366);
  g.fillRect(-5, 14, 4, 8);   // left leg
  g.fillRect(1,  14, 4, 8);   // right leg

  // ── Shoes ─────────────────────────────────────────────
  g.fillStyle(0x111111);
  g.fillRect(-6, 21, 5, 2);
  g.fillRect(1,  21, 5, 2);

  // ── Body / shirt ──────────────────────────────────────
  g.fillStyle(bodyColor);
  g.fillRect(-8, 2, 16, 13);

  // Shirt collar detail
  g.fillStyle(0xffffff, 0.15);
  g.fillRect(-2, 2, 4, 2);

  // ── Arms ──────────────────────────────────────────────
  g.fillStyle(bodyColor);
  g.fillRect(-12, 2, 4, 9);   // left arm
  g.fillRect(8,   2, 4, 9);   // right arm

  // Hands
  g.fillStyle(skinColor);
  g.fillRect(-12, 10, 4, 4);
  g.fillRect(8,   10, 4, 4);

  // ── Head ──────────────────────────────────────────────
  g.fillStyle(skinColor);
  g.fillRect(-7, -13, 14, 14);

  // ── Hair ──────────────────────────────────────────────
  g.fillStyle(hairColor);
  g.fillRect(-7, -13, 14, 4);   // top
  g.fillRect(-8, -10, 2, 7);    // left sideburn
  g.fillRect(6,  -10, 2, 7);    // right sideburn

  // ── Eyes ──────────────────────────────────────────────
  g.fillStyle(0x000000);
  g.fillRect(-4, -8, 2, 3);
  g.fillRect(2,  -8, 2, 3);

  // Eye whites
  g.fillStyle(0xffffff);
  g.fillRect(-3, -8, 1, 2);
  g.fillRect(3,  -8, 1, 2);

  // ── Mouth ─────────────────────────────────────────────
  g.fillStyle(0x882222);
  g.fillRect(-3, -3, 6, 2);

  // ── Eyebrows ──────────────────────────────────────────
  g.fillStyle(hairColor);
  g.fillRect(-5, -10, 3, 1);
  g.fillRect(2,  -10, 3, 1);

  container.add(g);
}
