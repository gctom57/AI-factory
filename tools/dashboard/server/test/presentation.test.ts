// Offline tests for shared/presentation.ts: chip tones, inline code and date splitting.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  decisionTone, outcomeTone, splitDates, splitInlineText,
} from '../../shared/presentation.ts';

describe('decisionTone', () => {
  it('reports approved summaries', () => {
    assert.equal(decisionTone('spec-v3 approved, 2026-11-27'), 'approved');
    assert.equal(decisionTone('`b1b5c98` approved, 2026-11-27'), 'approved');
    assert.equal(decisionTone('spec-v2 approved'), 'approved');
  });

  it('reports changes requested summaries', () => {
    assert.equal(decisionTone('`74c272b` changes requested, 2026-11-27'), 'changes');
  });

  it('reports neutral summaries', () => {
    assert.equal(decisionTone('spec-v1 approved; spec-v2 newer, not approved'), 'neutral');
    assert.equal(decisionTone('none'), 'neutral');
    assert.equal(decisionTone('no decision yet (latest: spec-v4)'), 'neutral');
    assert.equal(decisionTone('not in a structured record'), 'neutral');
  });

  it('reports unknown', () => {
    assert.equal(decisionTone('unknown'), 'unknown');
  });
});

describe('outcomeTone', () => {
  it('maps both outcomes', () => {
    assert.equal(outcomeTone('approved'), 'approved');
    assert.equal(outcomeTone('changes requested'), 'changes');
  });
});

describe('splitInlineText', () => {
  it('splits code, text and a date', () => {
    assert.deepEqual(splitInlineText('`b1b5c98` approved, 2026-11-27'), [
      { kind: 'code', text: 'b1b5c98' },
      { kind: 'text', text: ' approved, ' },
      { kind: 'date', text: '2026-11-27' },
    ]);
  });

  it('splits trailing code', () => {
    assert.deepEqual(splitInlineText('skill at `74c272b`'), [
      { kind: 'text', text: 'skill at ' },
      { kind: 'code', text: '74c272b' },
    ]);
  });

  it('keeps an unbalanced backtick as text', () => {
    assert.deepEqual(splitInlineText('a `b'), [{ kind: 'text', text: 'a `b' }]);
  });

  it('handles a second code span and an unbalanced tail', () => {
    assert.deepEqual(splitInlineText('x `a` y `b'), [
      { kind: 'text', text: 'x ' },
      { kind: 'code', text: 'a' },
      { kind: 'text', text: ' y `b' },
    ]);
  });

  it('returns no parts for empty text', () => {
    assert.deepEqual(splitInlineText(''), []);
  });
});

describe('splitDates', () => {
  it('splits a date with a time', () => {
    assert.deepEqual(splitDates('Read 2026-11-28 14:05.'), [
      { kind: 'text', text: 'Read ' },
      { kind: 'date', text: '2026-11-28 14:05' },
      { kind: 'text', text: '.' },
    ]);
  });
});
