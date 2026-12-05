// ==UserScript==
// @name        cf-fight statement
// @description Posts the served problem's statement to the cf-fight server, then closes the tab.
// @match       https://codeforces.com/problemset/problem/*
// @run-at      document-start
// @grant       GM_xmlhttpRequest
// @grant       GM_addStyle
// @grant       window.close
// @connect     127.0.0.1
// ==/UserScript==
// Install in Tampermonkey from http://127.0.0.1:<port>/cf-fight.user.js.
// Acts only on pages the server opened: #cf-fight=<port>:<key>.

const [, port, key] = location.hash.match(/cf-fight=(\d+):([\w-]+)/) ?? [];

// The raw page, before MathJax rewrites its $$$...$$$ maths.
async function statement() {
  const doc = new DOMParser().parseFromString(await (await fetch(location.href)).text(), 'text/html');
  const st = doc.querySelector('.problem-statement');
  if (!st) return; // a Cloudflare check: the script runs again on the real page
  // Older statements write maths as HTML (t<sub>s</sub>, 10<sup>12</sup>) that
  // textContent flattens to "ts", "1012": rewrite it as TeX, innermost first,
  // and each .tex-span as $...$ so it renders.
  [...st.querySelectorAll('sup, sub')].reverse()
    .forEach((e) => e.replaceWith(`${e.tagName === 'SUP' ? '^' : '_'}{${e.textContent}}`));
  st.querySelectorAll('.tex-span').forEach((e) => e.replaceWith(`$${e.textContent}$`));
  const maths = (s) => s.replaceAll('$$$', '$');
  const text = (el) => {
    if (!el) return '';
    el.querySelector('.section-title')?.remove();
    const parts = [...el.querySelectorAll('p:not(li p), li, pre')];
    if (!parts.length) return maths(el.textContent.trim()); // older statements: bare text
    return parts.map((e) => (e.tagName === 'PRE' ? pre(e) : (e.tagName === 'LI' ? '- ' : '') + maths(e.textContent.trim()))).join('\n\n');
  };
  const pre = (el) => {
    el.querySelectorAll('br').forEach((b) => b.replaceWith('\n'));
    el.querySelectorAll('div').forEach((d) => d.append('\n'));
    return el.textContent.trim();
  };
  const outputs = [...st.querySelectorAll('.sample-test .output pre')];
  return {
    title: st.querySelector('.header .title').textContent,
    limits: [...st.querySelectorAll('.header .time-limit, .header .memory-limit')]
      .map((e) => e.lastChild.textContent).join(', '),
    sections: [
      { name: '', text: text(st.querySelector(':scope > div:not([class])')) },
      { name: 'Input', text: text(st.querySelector('.input-specification')) },
      { name: 'Output', text: text(st.querySelector('.output-specification')) },
    ],
    examples: [...st.querySelectorAll('.sample-test .input pre')]
      .map((input, i) => ({ input: pre(input), output: pre(outputs[i]) })),
    note: text(st.querySelector('.note')),
  };
}

if (port) {
  GM_addStyle('#sidebar { display: none }'); // topic and rating stay hidden
  statement().then((s) => s && GM_xmlhttpRequest({
    method: 'POST',
    url: `http://127.0.0.1:${port}/statement?key=${key}`,
    data: JSON.stringify(s),
    onload: () => window.close(),
  }));
}
