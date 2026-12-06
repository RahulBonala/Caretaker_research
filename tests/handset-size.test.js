'use strict';
// The smartphone frame keeps one size for the whole call. With only a height and aspect-ratio,
// CSS lets content widen the box: the long "Call ended: ..." line made the phone grow to the full
// column at the end of every call. An explicit width (and min-width: 0) keeps it fixed.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');

const css = fs.readFileSync(path.join(__dirname, '..', 'public', 'css', 'handset.css'), 'utf8');
const rule = (selector) => {
  const at = css.indexOf(`${selector} {`);
  assert.ok(at >= 0, `missing rule ${selector}`);
  return css.slice(at, css.indexOf('}', at));
};

test('the smartphone frame has an explicit width tied to its height, so content cannot widen it', () => {
  const body = rule('.ct-hs--touch .ct-hs__body');
  assert.match(body, /height:\s*var\(--hs-h\)/);
  assert.match(body, /width:\s*min\(100%,\s*calc\(var\(--hs-h\)\s*\*\s*9\s*\/\s*19\)\)/);
  assert.match(body, /min-width:\s*0/);
});

test('the call status line shortens inside the phone instead of pushing it wider', () => {
  const sub = rule('.ct-hs.is-oncall #ph-sub');
  for (const want of [/min-width:\s*0/, /max-width:\s*100%/, /text-overflow:\s*ellipsis/]) assert.match(sub, want);
  assert.match(rule('.ct-hs.is-oncall .ct-phone__caller'), /min-width:\s*0/);
});
