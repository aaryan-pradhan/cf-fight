// UserPromptSubmit hook: gives Claude the served problem's statement once,
// with the first prompt after it arrives (ADR 0002). Topic and rating are never in it.
const s = await fetch(`http://127.0.0.1:${process.env.CF_FIGHT_PORT}/statement`)
  .then((r) => r.json()).catch(() => null); // game closed: no statement
if (s) console.log([
  `The problem being fought:\n${s.title} (${s.limits})`,
  ...s.sections.map((x) => `${x.name}\n${x.text}`.trim()),
  ...s.examples.map((e, i) => `Example ${i + 1}\nInput:\n${e.input}\nOutput:\n${e.output}`),
  s.note && `Note\n${s.note}`,
].filter(Boolean).join('\n\n'));
