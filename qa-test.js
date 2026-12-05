/* CreatorKit QA — headless jsdom, no external resources.
   Ground truth (hand-verified 5 Dec 2026, node):
   - Checklist seed: 5 of 8 checked -> checkPct = 63 (Math.round(62.5)).
   - Analytics seed: views 4820+12400+2150 = 19370; subs 38+96+11 = 145; count 3.
   - Best video: "Baby Ep 10 — First Laugh", 12400 views.
   - nextPost(schedule, '2026-12-05') -> date 2026-12-05, days 0 (Ep 13 today).
     nextPost(schedule, '2026-12-04') -> 2026-12-05, days 1.
     nextPost(schedule, '2026-12-21') -> null (last scheduled 2026-12-20).
   - dayDiff('2026-12-05','2026-12-06') = 1.
   - calCells(2026,11): Dec 2026 starts Tuesday -> 2 blank cells + 31 days = 33.
   - ideasByStatus seed: [2,1,1,1,0] (Idea 2, Scripted 1, Shot 1, Edited 1, Posted 0).
   - advanceStatus(3)=4, advanceStatus(4)=4 (stays Posted).
   - fmtNum(19370)='19,370'; fmtDateLong('2026-12-05')='Saturday, 5 December 2026'.
   - December 2026 schedule keys: 05, 06, 12, 20 -> 4 scheduled this month.
   - index.html (local) holds exactly 2 data:image/webp;base64 URIs;
     index-publish.html holds 0 and references creatorkit-hero.webp +
     creatorkit-flatlay.webp by filename.
*/
const fs = require('fs');
const { JSDOM, VirtualConsole } = require('/home/hatch/workspace/publish/washkit/node_modules/jsdom');

const pubHtml = fs.readFileSync(__dirname + '/index-publish.html', 'utf8');
const localHtml = fs.readFileSync(__dirname + '/index.html', 'utf8');
let pass = 0, fail = 0;
function ok(cond, label) {
  if (cond) { pass++; }
  else { fail++; console.log('FAIL: ' + label); }
}
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function main() {
  const errors = [];
  const vc = new VirtualConsole();
  vc.on('jsdomError', e => {
    const msg = e.detail && e.detail.stack ? e.detail.stack.split('\n')[0] : e.message;
    if (/getContext|canvas/i.test(msg)) return;
    errors.push('jsdomError: ' + msg);
  });
  vc.on('error', e => errors.push('console.error: ' + e));

  const dom = new JSDOM(pubHtml, {
    url: 'https://example.com/',
    runScripts: 'dangerously',
    virtualConsole: vc,
    beforeParse(window) {
      window.confirm = () => true;
      window.prompt = () => null;
      if (window.Element && window.Element.prototype) {
        window.Element.prototype.scrollIntoView = function () {};
      }
      window.navigator.clipboard = { writeText: (t) => { window.__copied = t; return Promise.resolve(); } };
      window.requestAnimationFrame = (cb) => setTimeout(() => cb(Date.now()), 16);
    }
  });
  const { window } = dom;
  const { document } = window;
  const q = s => document.querySelector(s);
  const qa = s => Array.from(document.querySelectorAll(s));
  const CK = window.CreatorKit;
  await sleep(50);

  /* ---- static checks ---- */
  ok(/data:image\/webp;base64/.test(localHtml), 'local index.html has data URIs');
  ok((localHtml.match(/data:image\/webp;base64/g) || []).length === 2, 'local index.html has exactly 2 data URIs');
  ok(!/data:image\/webp;base64/.test(pubHtml), 'publish html has 0 data URIs');
  ok(pubHtml.indexOf('creatorkit-hero.webp') >= 0, 'publish html references hero webp');
  ok(pubHtml.indexOf('creatorkit-flatlay.webp') >= 0, 'publish html references flatlay webp');
  ok(!/__HERO__|__FLATLAY__/.test(pubHtml), 'no placeholder tokens left');
  ok(!/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(pubHtml), 'no pictographic emoji in publish html');
  ok(!/lorem ipsum/i.test(pubHtml), 'no lorem ipsum');
  ok(pubHtml.trimEnd().endsWith('</html>'), 'publish html ends with </html>');
  ok(!!CK, 'window.CreatorKit exposed');

  /* ---- pure helpers ---- */
  ok(CK.checkPct([true, true, true, true, true, false, false, false]) === 63, 'checkPct 5/8 = 63');
  ok(CK.checkPct([false, false]) === 0, 'checkPct 0/2 = 0');
  ok(CK.pct(1, 3) === 33, 'pct(1,3)=33');
  var tot = CK.anTotals([{ views: 4820, subs: 38 }, { views: 12400, subs: 96 }, { views: 2150, subs: 11 }]);
  ok(tot.views === 19370 && tot.subs === 145 && tot.count === 3, 'anTotals 19370/145/3, got ' + JSON.stringify(tot));
  var best = CK.bestVideo([{ title: 'A', views: 100 }, { title: 'B', views: 12400 }, { title: 'C', views: 50 }]);
  ok(best && best.title === 'B', 'bestVideo picks highest views');
  ok(CK.bestVideo([]) === null, 'bestVideo([]) is null');
  ok(CK.dayDiff('2026-12-05', '2026-12-06') === 1, 'dayDiff Dec5->Dec6 = 1');
  ok(CK.dayDiff('2026-12-05', '2026-12-05') === 0, 'dayDiff same day = 0');
  var cells = CK.calCells(2026, 11);
  ok(cells.length === 33, 'Dec 2026 calendar has 33 cells, got ' + cells.length);
  ok(cells[0] === null && cells[1] === null && cells[2] === 1, 'Dec 2026 starts Tuesday: 2 blanks then 1');
  ok(cells[32] === 31, 'Dec 2026 ends on day 31');
  ok(JSON.stringify(CK.ideasByStatus([{ status: 0 }, { status: 0 }, { status: 1 }, { status: 2 }, { status: 3 }])) === '[2,1,1,1,0]', 'ideasByStatus counts');
  ok(CK.advanceStatus(3) === 4 && CK.advanceStatus(4) === 4 && CK.advanceStatus(0) === 1, 'advanceStatus clamps at Posted');
  ok(CK.fmtNum(19370) === '19,370', 'fmtNum(19370)=19,370');
  ok(CK.fmtDateLong('2026-12-05') === 'Saturday, 5 December 2026', 'fmtDateLong Dec 5 2026');
  ok(CK.fmtDateLong('2026-12-25') === 'Friday, 25 December 2026', 'fmtDateLong Dec 25 2026');

  /* ---- seeded state via app ---- */
  var st = CK.getState();
  ok(st.ideas.length === 5, 'seed has 5 ideas, got ' + st.ideas.length);
  ok(JSON.stringify(CK.ideasByStatus(st.ideas)) === '[2,1,1,1,0]', 'seed idea stages [2,1,1,1,0]');
  ok(Object.keys(st.schedule).length === 4, 'seed has 4 scheduled days');
  ok(st.series.length === 3, 'seed has 3 series');
  ok(st.series[0].nextEp === 13 && st.series[0].posted === 12, 'zombie series next Ep 13, posted 12');
  var np = CK.nextPost(st.schedule, '2026-12-05');
  ok(np && np.date === '2026-12-05' && np.days === 0 && np.item.title.indexOf('Ep 13') === 0, 'nextPost today = Ep 13, days 0');
  var np2 = CK.nextPost(st.schedule, '2026-12-04');
  ok(np2 && np2.date === '2026-12-05' && np2.days === 1, 'nextPost from Dec 4 = Dec 5, days 1');
  ok(CK.nextPost(st.schedule, '2026-12-21') === null, 'nextPost after Dec 20 = null');
  var totSeed = CK.anTotals(st.analytics);
  ok(totSeed.views === 19370 && totSeed.subs === 145, 'seed analytics totals 19370/+145');
  ok(CK.bestVideo(st.analytics).title === 'Baby Ep 10 — First Laugh', 'seed best video is Baby Ep 10');

  /* ---- rendered DOM ---- */
  ok(q('#intro') !== null, 'intro overlay present');
  ok(q('#coach') !== null, 'coach overlay present');
  ok(qa('#calGrid .calDay[data-date]').length === 31, 'calendar renders 31 day buttons, got ' + qa('#calGrid .calDay[data-date]').length);
  ok(q('#calTitle').textContent.indexOf('2026') >= 0, 'calendar title shows year');
  ok(qa('#ideaList .ideaRow').length === 5, 'idea bank renders 5 rows');
  ok(qa('#seriesRow .seriesCard').length === 3, 'series renders 3 cards');
  ok(q('#seriesRow').textContent.indexOf('Ep 13') >= 0, 'series card shows Ep 13');
  ok(qa('#hookRail .hookCard').length === 12, 'hook deck renders 12 cards');
  ok(qa('#checkList .checkRow').length === 8, 'checklist renders 8 rows');
  ok(q('#checkPill').textContent.indexOf('5 of 8') === 0, 'checklist pill says 5 of 8, got "' + q('#checkPill').textContent + '"');
  ok(q('#todayPct').textContent === '63%', 'today ring shows 63%, got ' + q('#todayPct').textContent);
  ok(qa('#anList .anRow').length === 3, 'analytics renders 3 rows');
  ok(q('#anViews').textContent === '19,370', 'analytics total views 19,370, got ' + q('#anViews').textContent);
  ok(q('#anSubs').textContent === '+145', 'analytics total subs +145');
  ok(q('#bestCard').textContent.indexOf('Baby Ep 10') >= 0, 'best card names Baby Ep 10');
  ok(qa('#guideGrid .guide').length === 6, 'guides render 6 cards');
  ok(q('#statViews').textContent === '19,370', 'stat views 19,370');
  ok(q('#statIdeas').textContent === '5', 'stat ideas 5');
  ok(q('#statSched').textContent === '4', 'stat scheduled 4 this month, got ' + q('#statSched').textContent);
  ok(q('#todayTitle').textContent.indexOf('Ep 13') === 0, 'today card shows Ep 13, got "' + q('#todayTitle').textContent + '"');

  /* ---- interactions ---- */
  // toggle a checklist row: 5 -> 6 done
  var row6 = qa('#checkList .checkRow')[5];
  row6.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
  await sleep(20);
  ok(q('#checkPill').textContent.indexOf('6 of 8') === 0, 'toggling a check row -> 6 of 8');
  ok(q('#todayPct').textContent === '75%', 'ring updates to 75% after toggle');
  row6.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
  await sleep(20);
  ok(q('#checkPill').textContent.indexOf('5 of 8') === 0, 'toggling back -> 5 of 8');

  // advance first idea (status 1 Scripted -> 2 Shot)
  var firstRow = qa('#ideaList .ideaRow')[0];
  var before = CK.getState().ideas[0].status;
  firstRow.querySelector('[data-act="fwd"]').dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
  await sleep(20);
  ok(CK.getState().ideas[0].status === before + 1, 'idea advances one stage');

  // filter chips: Scripted (1) should show 0 rows after the advance above
  var chipScripted = qa('#ideaChips .chip').find(c => c.getAttribute('data-filter') === '1');
  chipScripted.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
  await sleep(20);
  ok(qa('#ideaList .ideaRow').length === 0, 'Scripted filter shows 0 rows after advance');
  var chipAll = qa('#ideaChips .chip').find(c => c.getAttribute('data-filter') === 'all');
  chipAll.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
  await sleep(20);
  ok(qa('#ideaList .ideaRow').length === 5, 'All filter restores 5 rows');

  // add an idea
  q('#ideaTitle').value = 'Test idea — night sky timelapse';
  q('#ideaAdd').dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
  await sleep(20);
  ok(CK.getState().ideas.length === 6, 'adding an idea -> 6 ideas');
  ok(q('#statIdeas').textContent === '6', 'stat ideas updates to 6');

  // day sheet: open Dec 25, save, verify schedule + calendar dot
  var day25 = qa('#calGrid .calDay[data-date]').find(b => b.getAttribute('data-date') === '2026-12-25');
  ok(!!day25, 'Dec 25 button exists');
  day25.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
  await sleep(30);
  ok(!q('#daySheet').classList.contains('hidden'), 'day sheet opens on calendar tap');
  q('#sheetTitle').value = 'Christmas special — test';
  q('#sheetSave').dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
  await sleep(20);
  ok(CK.getState().schedule['2026-12-25'] && CK.getState().schedule['2026-12-25'].title === 'Christmas special — test', 'saving to Dec 25 works');
  ok(q('#daySheet').classList.contains('hidden'), 'day sheet closes after save');
  ok(q('#statSched').textContent === '5', 'stat scheduled updates to 5');

  // calendar nav: next month -> January 2027, 31 days
  q('#calNext').dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
  await sleep(20);
  ok(q('#calTitle').textContent === 'January 2027', 'calendar nav to January 2027, got ' + q('#calTitle').textContent);
  ok(qa('#calGrid .calDay[data-date]').length === 31, 'January 2027 renders 31 days');
  q('#calPrev').dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
  await sleep(20);
  ok(q('#calTitle').textContent === 'December 2026', 'calendar nav back to December 2026');

  // series +1 episode
  var sCard = qa('#seriesRow .seriesCard')[0];
  sCard.querySelector('[data-act="ep"]').dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
  await sleep(20);
  ok(CK.getState().series[0].posted === 13 && CK.getState().series[0].nextEp === 14, 'series +1 episode: posted 13, next Ep 14');

  // analytics add
  q('#anTitle').value = 'Test video';
  q('#anV').value = '100';
  q('#anS').value = '5';
  q('#anAdd').dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
  await sleep(20);
  ok(CK.getState().analytics.length === 4, 'analytics add -> 4 entries');
  ok(q('#anViews').textContent === '19,470', 'analytics total views 19,470 after add, got ' + q('#anViews').textContent);

  // copy summary contains key facts
  var summary = CK.buildSummary();
  ok(summary.indexOf('Ep 13') >= 0, 'summary names Ep 13');
  ok(summary.indexOf('19,470') >= 0, 'summary has updated view total');
  ok(summary.indexOf('Baby Ep 10') >= 0, 'summary names best video');

  // persistence: reload from localStorage keeps the added idea
  const dom2 = new JSDOM(pubHtml, {
    url: 'https://example.com/', runScripts: 'dangerously', virtualConsole: vc,
    beforeParse(window) {
      window.confirm = () => true;
      window.Element.prototype.scrollIntoView = function () {};
      window.navigator.clipboard = { writeText: () => Promise.resolve() };
      window.requestAnimationFrame = (cb) => setTimeout(() => cb(Date.now()), 16);
      const store = {};
      // seed localStorage with the first window's saved state
      const saved = dom.window.localStorage.getItem('creatorkit_v1');
      window.localStorage.setItem('creatorkit_v1', saved);
    }
  });
  await sleep(50);
  ok(dom2.window.CreatorKit.getState().ideas.length === 6, 'reload from localStorage keeps 6 ideas');
  ok(dom2.window.CreatorKit.getState().schedule['2026-12-25'] !== undefined, 'reload keeps Dec 25 plan');

  ok(errors.length === 0, 'zero jsdom/virtual-console errors' + (errors.length ? ': ' + errors.join(' | ') : ''));
  console.log(`\nCreatorKit QA: ${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
}
main().catch(e => { console.error('QA crashed:', e); process.exit(1); });
