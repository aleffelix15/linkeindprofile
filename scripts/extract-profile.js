// extract-profile.js — SOMENTE LEITURA. Run via Playwright `browser_evaluate` on the user's own
// profile page (https://www.linkedin.com/in/USERNAME/), with the user present and logged in.
// No clicks, no events, no writes (enforced by scripts/check-readonly.js).
// Selectors are best-effort and UNVERIFIED against live LinkedIn: always review the output.
// Save the returned JSON to a file, then: node scripts/import-current.js <file>

() => {
  const clean = (el) => (el ? el.innerText.replace(/[ \t]+\n/g, '\n').trim() : null);
  const main = document.querySelector('main') || document.body;
  const top = main.querySelector('section');
  const about = document.querySelector('#about')?.closest('section');
  const sections = Array.from(main.querySelectorAll('section')).map((s) => ({
    heading: (s.querySelector('h2')?.innerText || '').split('\n')[0].trim() || null,
    text: (clean(s) || '').slice(0, 3000),
  }));
  const aboutText = about ? clean(about).replace(/^[^\n]*\n/, '') : null;
  return {
    path: location.pathname,
    name: clean(main.querySelector('h1')),
    headline: clean(top?.querySelector('.text-body-medium')),
    location: clean(top?.querySelector('.text-body-small.inline')),
    about: aboutText,
    sections,
  };
}
