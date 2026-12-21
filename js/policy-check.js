/* Used only by lesson-check.html, a test copy of the lesson page that carries the security policy planned for it.
   It lists, in a box at the bottom of the screen, anything the policy blocked, so a tester can see it and send a screenshot. */
(() => {
  'use strict';
  const seen = new Map();
  let box = null;
  const draw = () => {
    if (!document.body) return;
    if (!box) {
      box = document.createElement('div');
      box.setAttribute('role', 'status');
      box.style.cssText = 'position:fixed;left:8px;right:8px;bottom:8px;z-index:9999;max-height:38vh;overflow:auto;padding:10px 14px;border-radius:12px;font:14px/1.45 system-ui,sans-serif;box-shadow:0 6px 24px rgba(0,0,0,.25)';
      document.body.append(box);
    }
    box.replaceChildren();
    const head = document.createElement('b');
    box.style.background = seen.size ? '#fff1f1' : '#eefbf3';
    box.style.border = '2px solid ' + (seen.size ? '#d43f4c' : '#3aa565');
    box.style.color = '#221f3a';
    head.textContent = seen.size ? 'Policy check: ' + seen.size + ' kind(s) of thing were blocked. Please send a screenshot of this box.' : 'Policy check: nothing blocked so far. Run a Java lab, then look here again.';
    box.append(head);
    seen.forEach((n, k) => { const p = document.createElement('div'); p.textContent = k + (n > 1 ? '  (×' + n + ')' : ''); p.style.cssText = 'font-family:ui-monospace,Consolas,monospace;font-size:12.5px;overflow-wrap:anywhere;margin-top:4px'; box.append(p); });
  };
  document.addEventListener('securitypolicyviolation', e => {
    const k = e.effectiveDirective + '  ←  ' + (e.blockedURI || 'inline') + (e.sourceFile ? '  (from ' + e.sourceFile.replace(/^https?:\/\/[^/]+/, '').slice(0, 60) + ')' : '');
    seen.set(k, (seen.get(k) || 0) + 1);
    draw();
  });
  document.addEventListener('DOMContentLoaded', draw);
})();
