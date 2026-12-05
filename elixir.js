// The elixir (ADR 0002): check Claude's code on the statement's examples,
// then write it and the trigger line to the ledger in one pushed commit.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFile, execFileSync, spawnSync } from 'node:child_process';
import { LEDGER, fileName } from './pick.js';

// '' when the code compiles and prints every example's output (same tokens,
// any spacing); else what went wrong, for Claude to fix. With anyAnswer
// (the problem accepts any valid answer) only a crash or a timeout fails.
export function check(code, examples, anyAnswer = false) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cf-fight-'));
  try {
    const src = path.join(dir, 'a.cpp'), bin = path.join(dir, 'a');
    fs.writeFileSync(src, code);
    const cc = spawnSync('g++', ['-std=c++17', '-O2', '-o', bin, src], { encoding: 'utf8' });
    if (cc.status !== 0) return cc.stderr.slice(0, 2000);
    const words = (s) => s.trim().split(/\s+/).join(' ');
    for (const [i, { input, output }] of examples.entries()) {
      const r = spawnSync(bin, { input, encoding: 'utf8', timeout: 2000 });
      const head = `Example ${i + 1}\nInput:\n${input}\n`;
      if (r.status !== 0) return `${head}${r.error ? 'Timed out' : `Crashed (${r.signal ?? `exit ${r.status}`})`}\n${r.stderr}`;
      if (!anyAnswer && words(r.stdout) !== words(output)) return `${head}Expected:\n${output}\nGot:\n${r.stdout}`;
    }
    return '';
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

// The win commit: <Problem_Name>.cpp and its trigger line, then push.
export function bottle(problem, code, trigger) {
  const file = `${fileName(problem.name)}.cpp`;
  fs.writeFileSync(path.join(LEDGER, file), code);
  fs.appendFileSync(path.join(LEDGER, 'triggers.md'), `${problem.contestId}${problem.index} ${problem.name} | ${trigger}\n`);
  execFileSync('git', ['-C', LEDGER, 'add', file, 'triggers.md']);
  execFileSync('git', ['-C', LEDGER, 'commit', '-q', '-m', `Add ${problem.name}`]);
  execFile('git', ['-C', LEDGER, 'push', '-q'], (e) => e && console.log(`Ledger push failed: ${e.message}`));
}
