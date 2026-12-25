import assert from 'node:assert/strict';
import {
  ASPECT_SPECS,
  buildCollageFilename,
  computeCoverCrop,
  computeLayoutCells,
  isLightHex,
  LAYOUT_SLOT_COUNTS,
  type AspectId,
  type LayoutId,
} from './collageLayout.ts';

const layouts: LayoutId[] = [
  'before_after',
  'grid_2x2',
  'strip_3v',
  'magazine_4',
  'story_1plus2',
  'strip_3h',
];

const aspects: AspectId[] = ['square_1_1', 'portrait_4_5', 'story_9_16', 'wide_16_9'];

// 1. Every layout × aspect produces exact slot count, positive bounds inside canvas, and zero overlap.
for (const aspect of aspects) {
  const { width, height } = ASPECT_SPECS[aspect];
  for (const layout of layouts) {
    for (const gap of [0, 16, 40]) {
      const cells = computeLayoutCells(layout, width, height, gap);
      assert.equal(cells.length, LAYOUT_SLOT_COUNTS[layout], `${layout} count mismatch`);

      for (const c of cells) {
        assert.ok(c.w > 0 && c.h > 0, `${layout}/${aspect} non-positive cell`);
        assert.ok(c.x >= gap - 0.01 && c.y >= gap - 0.01, `${layout}/${aspect} x/y out of padding`);
        assert.ok(c.x + c.w <= width - gap + 0.5, `${layout}/${aspect} right overflow`);
        assert.ok(c.y + c.h <= height - gap + 0.5, `${layout}/${aspect} bottom overflow`);
      }

      // Pairwise non-overlap check
      for (let i = 0; i < cells.length; i++) {
        for (let j = i + 1; j < cells.length; j++) {
          const a = cells[i];
          const b = cells[j];
          const separated =
            a.x + a.w <= b.x + 0.5 ||
            b.x + b.w <= a.x + 0.5 ||
            a.y + a.h <= b.y + 0.5 ||
            b.y + b.h <= a.y + 0.5;
          assert.ok(separated, `Overlap between cell ${i} and ${j} in ${layout}/${aspect}`);
        }
      }
    }
  }
}

// 2. Exact gap check on 2x2 square
const sqCells = computeLayoutCells('grid_2x2', 1080, 1080, 20);
assert.equal(sqCells[0].w, 510);
assert.equal(sqCells[1].x - (sqCells[0].x + sqCells[0].w), 20);
assert.equal(sqCells[2].y - (sqCells[0].y + sqCells[0].h), 20);

// 3. Cover crop preserves aspect ratio without overflow
const wideIntoSquare = computeCoverCrop(1920, 1080, 500, 500);
assert.equal(wideIntoSquare.sh, 1080);
assert.equal(wideIntoSquare.sw, 1080);
assert.equal(wideIntoSquare.sx, 420);

const tallIntoWide = computeCoverCrop(1080, 1920, 1600, 900);
assert.equal(tallIntoWide.sw, 1080);
assert.ok(Math.abs(tallIntoWide.sw / tallIntoWide.sh - 16 / 9) < 0.001);

// 4. Filename & color contrast helpers
assert.equal(
  buildCollageFilename('before_after', 'story_9_16', 'image/png'),
  'dervis-kolaj-before_after-9x16.png',
);
assert.equal(
  buildCollageFilename('magazine_4', 'portrait_4_5', 'image/jpeg'),
  'dervis-kolaj-magazine_4-4x5.jpg',
);
assert.equal(isLightHex('#ffffff'), true);
assert.equal(isLightHex('#09090b'), false);

console.log('✓ collageLayout tests passed (all 6 layouts × 4 ratios × crop & helpers)');
