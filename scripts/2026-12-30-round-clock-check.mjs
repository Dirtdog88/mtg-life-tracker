// Plays a whole 6-player event from the birthday saved setup in a headless browser: round clock, time-out results
// (higher life, die roll on tied life), "Decided on time" hand entries, undo, and no repeated decks.
// Run: PLAYWRIGHT=/path/to/playwright/index.mjs CHROME=/path/to/chrome node scripts/2026-12-30-round-clock-check.mjs
// (both variables are optional: defaults are the installed `playwright` package and its own browser).
const { chromium } = await import(process.env.PLAYWRIGHT || 'playwright');
import http from 'node:http'; import { readFileSync } from 'node:fs'; import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = process.argv[2] || fileURLToPath(new URL('..', import.meta.url));
const types = { '.html':'text/html', '.json':'application/json', '.js':'text/javascript', '.png':'image/png', '.webmanifest':'application/manifest+json' };
const srv = http.createServer((q, r) => { try { const f = path.join(root, q.url === '/' ? 'index.html' : decodeURIComponent(q.url.split('?')[0])); r.writeHead(200, { 'content-type': types[path.extname(f)] || 'text/plain' }); let body = readFileSync(f); if (f.endsWith('index.html')) { const h = body.toString(); const i = h.lastIndexOf('})();'); if (i < 0) throw new Error('no closure end'); body = h.slice(0, i) + 'window.__ev = c => eval(c);\n' + h.slice(i); } r.end(body); } catch { r.writeHead(404); r.end(); } }).listen(0);
const url = `http://127.0.0.1:${srv.address().port}/`;
const b = await chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox'] });
const ctx = await b.newContext({ viewport: { width: 1180, height: 820 }, serviceWorkers: 'block' });
const pg = await ctx.newPage(); const errs = []; pg.on('pageerror', e => errs.push(String(e)));
await pg.clock.install({ time: new Date('2027-01-02T18:15:00-08:00') });
const ev = (fn, arg) => pg.evaluate(([c, a]) => window.__ev(`(${c})(${JSON.stringify(a)})`), [fn.toString(), arg === undefined ? null : arg]);
let n = 0, bad = 0; const ok = (c, m) => { n++; if (!c) { bad++; console.log('FAIL', m); } };
await pg.goto(url); await pg.clock.runFor(1500);
await pg.click('[data-home="tour"]');
await pg.click('[data-tpreset="bday-2027"]');
const setup = await ev(() => ({ names: tset.names.slice(0, tset.count), decks: kits.filter(k => tset.decks.has(k.id)).map(k => k.name), limit: tset.limit, rules: house.rules.length, kits: kits.length }));
ok(setup.names.join() === 'Alex,Chrissy,Chris,Josh,Andrew,Kyle', 'names ' + setup.names); ok(setup.decks.length === 8, 'decks ' + setup.decks); ok(setup.limit === 30, 'limit'); ok(setup.rules === 3, 'rules');
await pg.click('[data-tpreset="bday-2027"]');
ok(await ev(() => kits.length === 8 && house.rules.length === 3), 'preset twice adds nothing');
await pg.click('[data-tstart]');
// Play the whole event
const seenDecks = {}; let timedHand = 0, timedHere = 0, tie = 0;
for (let ri = 0; ri < 5; ri++) {
  const r = await ev(() => { const r = tour.rounds[tour.round]; return { tables: r.tables.map(tb => ({ a: tName(tb.a), b: tName(tb.b), d: tb.decks.map(tDeck) })), bye: r.bye }; });
  ok(r.tables.length === 3 && r.bye === null, 'round shape');
  const inRound = new Set();
  r.tables.forEach(tb => [[tb.a, tb.d[0]], [tb.b, tb.d[1]]].forEach(([p, d]) => { ok(!inRound.has(d), 'deck twice in round'); inRound.add(d); (seenDecks[p] ||= new Set()); ok(!seenDecks[p].has(d), `${p} repeats ${d}`); seenDecks[p].add(d); }));
  ok(await pg.locator('[data-tclock="start"]').count() === 1, 'start clock button');
  await pg.click('[data-tclock="start"]');
  await pg.clock.runFor(60000);
  ok((await pg.textContent('#t-clock')) .match(/^29:0[01]$/), 'clock ' + await pg.textContent('#t-clock'));
  // Table 1: play here, run out the clock
  await pg.click('[data-tplay="0"]');
  const lives = ri === 1 ? [14, 14] : [9 + ri, 15];
  await ev(l => { state.players[0].life = l[0]; state.players[1].life = l[1]; commit(); }, lives);
  await pg.clock.runFor(29 * 60000 + 2000);
  ok(await ev(() => !document.getElementById('toast').hidden && /time is up/.test(document.getElementById('toast').textContent)), 'time toast');
  await pg.click('#btn-tour');
  ok((await pg.textContent('#t-clock')) === '0:00', 'clock at zero');
  if (ri === 1) {
    ok(await pg.locator('[data-tcall]').count() === 2, 'tied: two buttons'); tie++;
    await pg.click('[data-tcall="0"]');
  } else {
    ok(await pg.locator('[data-tcall]').count() === 1, 'one call button');
    await pg.click('[data-tcall="1"]');
  }
  timedHere++;
  let res = await ev(() => tour.rounds[tour.round].tables[0].result);
  ok(res && res.timed && res.src === 'ipad' && res.winner === (ri === 1 ? 0 : 1) && res.life === lives[res.winner], 'timed result ' + JSON.stringify(res));
  if (ri === 2) { // undo takes the timed result back; a normal win is then not marked timed
    await ev(() => { closeSheets(); undo(); });
    ok(await ev(() => tour.rounds[tour.round].tables[0].result === null), 'undo clears result');
    await ev(() => { recordResult(0); });
    res = await ev(() => tour.rounds[tour.round].tables[0].result);
    ok(res && !res.timed && res.winner === 0, 'normal win after undo not timed'); timedHere--;
  }
  await ev(() => closeSheets()); await pg.click('#btn-tour');
  // Table 2: by hand
  await pg.click('[data-tenter="1"]'); await pg.click('[data-twin="1"]');
  if (ri % 2) { await pg.click('[data-ttimed]'); timedHand++; }
  await pg.fill('#t-lifein', String(5 + ri)); await pg.click('[data-tsave="1"]');
  res = await ev(() => tour.rounds[tour.round].tables[1].result);
  ok(res && res.src === 'hand' && !!res.timed === !!(ri % 2), 'hand result');
  await pg.click('[data-tenter="2"]'); await pg.click('[data-twin="0"]'); await pg.fill('#t-lifein', '20'); await pg.click('[data-tsave="2"]');
  ok(await pg.locator('[data-tclock="restart"]').count() === 0, 'no restart once round is done');
  await pg.click('[data-tnext]');
}
ok(await ev(() => tour.over), 'tour over');
const fin = await ev(() => ({ st: tourStandings(tour).map(x => `${x.name} ${x.w}-${x.l}`), timed: tour.rounds.flatMap(r => r.tables).filter(tb => tb.result.timed).length, past: pastTours.length, games: hist.games.length }));
ok(fin.timed === timedHand + timedHere, `timed count ${fin.timed} vs ${timedHand + timedHere}`); ok(fin.past === 1, 'past'); ok(fin.games === 15, 'games in history ' + fin.games);
// Reload: state survives; an old tournament without a limit still renders
await pg.reload(); await pg.clock.runFor(1500);
ok(await ev(() => tour && tour.over && kits.length === 8), 'persisted');
await ev(() => { tour = null; tset = null; newTourSetup(); tset.names = ['A','B','C','','','','','','','','','']; tset.count = 3; startTour(); });
ok(await ev(() => tour.limit === 0 && tourClockHtml() === '' ), 'no-limit event has no clock');
await ev(() => { delete tour.limit; saveTour(); renderTour(); tickTourClock(); });
ok(await pg.locator('[data-tenter]').count() === 1, 'old-format event renders');
ok(errs.length === 0, 'page errors: ' + errs.join(' | '));
console.log(`${n} checks, ${bad} failed`, fin.st.join(', '));
await b.close(); srv.close(); process.exit(bad ? 1 : 0);
