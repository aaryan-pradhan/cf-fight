import { test } from 'node:test';
import assert from 'node:assert/strict';
import { check, withCrux } from './elixir.js';

const sum = '#include <bits/stdc++.h>\nint main(){long long a,b;std::cin>>a>>b;std::cout<<a+b<<"\\n";}';
const examples = [{ input: '2 3', output: '5' }, { input: '10 -4', output: '6' }];

test('code that prints every example\'s output passes', () => {
  assert.equal(check(sum, examples), '');
});

test('a wrong answer fails with the example it got wrong', () => {
  const out = check(sum.replace('a+b', 'a*b'), examples);
  assert.match(out, /Example 1/);
  assert.match(out, /6/);
});

test('code that does not compile fails with the compiler error', () => {
  assert.match(check('int main() { nope }', examples), /error/);
});

test('when any valid answer is accepted, only a crash fails', () => {
  assert.equal(check(sum.replace('a+b', 'a*b'), examples, true), '');
});

test('the crux is added to the problem\'s trigger line, once', () => {
  const log = '1A Theatre | framework: a | miss: b\n1151E Number of Components | framework: c | miss: d\n';
  const once = withCrux(log, '1151E Number of Components |', 'AI adds a piece only when AI-1 does not exist');
  assert.equal(once, '1A Theatre | framework: a | miss: b\n1151E Number of Components | framework: c | miss: d | crux: AI adds a piece only when AI-1 does not exist\n');
  assert.equal(withCrux(once, '1151E Number of Components |', 'again'), once);
  assert.equal(withCrux(log, '2B Missing |', 'x'), log); // the elixir never reached the ledger
});
