import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { DOMParser } from 'linkedom';

// The userscript is not a module: run its statement() on a page we hand it.
const statementOf = (body) => new Function('location', 'fetch', 'DOMParser',
  `${fs.readFileSync(new URL('cf-fight.user.js', import.meta.url), 'utf8')}\nreturn statement;`)(
  { hash: '' }, async () => ({ text: async () => `<div class="problem-statement">${body}</div>` }), DOMParser)();

const page = (p) => `<div class="header"><div class="title">B. The Queue</div></div><div><p>${p}</p></div>`;

test('old statements keep their sub- and superscripts as maths', async () => {
  const s = await statementOf(page('After <span class="tex-span"><i>t</i><sub class="lower-index"><i>s</i></sub></span>,'
    + ' at most <span class="tex-span">10<sup class="upper-index">12</sup></span>.'));
  assert.equal(s.sections[0].text, 'After $t_{s}$, at most $10^{12}$.');
});

test('new statements turn $$$ maths into $ maths', async () => {
  const s = await statementOf(page('At most $$$10^{12}$$$.'));
  assert.equal(s.sections[0].text, 'At most $10^{12}$.');
});

test('a superscript outside maths keeps its meaning', async () => {
  const s = await statementOf(page('Up to 10<sup>9</sup> queries.'));
  assert.equal(s.sections[0].text, 'Up to 10^{9} queries.');
});

test('a code block in the legend stays, line by line', async () => {
  const s = await statementOf('<div class="header"><div class="title">F. Progress Monitoring</div></div>'
    + '<div><p>What is the output of the following pseudocode?</p><pre class="verbatim">used[1 ... n] = {0, ..., 0};<br>procedure dfs(v):</pre><p>Find the trees.</p></div>');
  assert.equal(s.sections[0].text, 'What is the output of the following pseudocode?\n\nused[1 ... n] = {0, ..., 0};\nprocedure dfs(v):\n\nFind the trees.');
});
