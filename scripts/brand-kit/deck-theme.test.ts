/**
 * Each look names its colours by theme slot. These resolve the slots the way
 * PowerPoint will, for the look's colour map, and hold every text to 4.5:1 on
 * the ground it sits on (`docs/design/el-mostrador.md` §7).
 */

import assert from 'node:assert/strict';
import { describe, it } from 'vitest';

import { colors } from '../../packages/tokens/src/index.js';

import { contrast } from './contrast.js';
import { LOOKS, resolve, SLOT, type Look } from './deck-theme.js';
import { hex } from './sources.js';

/** Every text of a look with the ground under it, as slots. */
function pairs(look: Look): [string, string, string][] {
  return [
    ['title on the page', look.ink, look.page],
    ['body on the page', look.body, look.page],
    ['label on the page', look.muted, look.page],
    ['title on a panel', look.ink, look.panel.fill],
    ['body on a panel', look.body, look.panel.fill],
    ['label on a panel', look.muted, look.panel.fill],
    ['text on the hero card', look.hero.text, look.hero.fill],
    ['the slide number on its chip', look.chip.text, look.chip.fill],
    ['title on the stage', look.stageInk, look.stage],
    ['body on the stage', look.stageBody, look.stage],
  ];
}

describe('the three looks', () => {
  it('are Amarillo, Negro and Papel, each a file of its own', () => {
    assert.deepEqual(
      LOOKS.map((look) => look.file),
      [
        'presentacion/Presentación Xangarro - Amarillo.pptx',
        'presentacion/Presentación Xangarro - Negro.pptx',
        'presentacion/Presentación Xangarro - Papel.pptx',
      ],
    );
  });

  it('only Negro swaps the colour map', () => {
    assert.deepEqual(
      LOOKS.filter((look) => look.dark).map((look) => look.key),
      ['negro'],
    );
  });

  it.each(LOOKS)('$key sets every text at 4.5:1 or better on its ground', (look) => {
    for (const [name, ink, ground] of pairs(look)) {
      const ratio = contrast(resolve(ink, look.dark), resolve(ground, look.dark));
      assert.ok(ratio >= 4.5, `${name}: ${ratio.toFixed(2)}:1`);
    }
  });
});

describe('resolve: a slot’s colour under a colour map', () => {
  it('reads text 1 as black in a light deck and white in a dark one', () => {
    assert.equal(resolve(SLOT.text1, false), hex(colors.black));
    assert.equal(resolve(SLOT.text1, true), hex(colors.white));
  });

  it('reads background 2 as the gray page in a light deck and ink in a dark one', () => {
    assert.equal(resolve(SLOT.bg2, false), hex(colors.gray200));
    assert.equal(resolve(SLOT.bg2, true), hex(colors.ink));
  });

  it('leaves the accents where they are under either map', () => {
    assert.equal(resolve(SLOT.yellow, false), hex(colors.yellow));
    assert.equal(resolve(SLOT.yellow, true), hex(colors.yellow));
  });

  it('refuses a slot the theme does not have', () => {
    assert.throws(() => resolve('accent9', false), /no slot accent9/);
  });
});
