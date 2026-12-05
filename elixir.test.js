import { test } from 'node:test';
import assert from 'node:assert/strict';
import { check } from './elixir.js';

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
