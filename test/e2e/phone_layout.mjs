// Subtasks and related issues with seven columns on a phone (390), a narrow laptop (1024) and a
// desktop (1366), with the table headers on and off, as an administrator and as a plain member.
// On a phone core's responsive layout must apply: the subject gets the full width, every subtask
// and relation stays visible, no checkbox column; on a desktop the plugin's layout is unchanged.
//
// Default run (e2e.sh): Chromium, the theme the server has. Full matrix by hand:
//   RMP_E2E_BROWSERS=chromium,firefox RMP_E2E_THEMES=default,material,material-dark \
//   RMP_E2E_TAG=alone-after node test/e2e/phone_layout.mjs
// RMP_E2E_EXPECT=0 records the measurements without failing (for a before run on the old code).
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const BASE = process.env.RMP_URL || 'http://127.0.0.1:3000';
const PASSWORD = process.env.RMP_ADMIN_PASSWORD || 'Redmine7Test!';
const OUT = path.join(process.env.RMP_E2E_OUT || 'docs/e2e', 'phone_layout');
const TAG = process.env.RMP_E2E_TAG || 'run';
const BROWSERS = (process.env.RMP_E2E_BROWSERS || 'chromium').split(',');
const THEMES = (process.env.RMP_E2E_THEMES || 'keep').split(',');
const EXPECT = process.env.RMP_E2E_EXPECT !== '0';
const PARTS = (process.env.RMP_E2E_PARTS || 'issue,pages').split(',');
const WIDTHS = [390, 1024, 1366];
const ROLES = ['admin', 'reporter'];
const SUBTASKS = 5;  // test/e2e/seed.rb: Short task, the pump (with Order seals), the URL, Closed subtask
const RELATIONS = 3;

function playwright() {
  const roots = [process.cwd() + '/'];
  try { roots.push(execSync('npm root -g', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim() + '/'); } catch { /* no npm */ }
  roots.push('/opt/node-tools/node_modules/', '/usr/local/lib/node_modules/');
  for (const r of roots) { try { return createRequire(r)('playwright'); } catch { /* next */ } }
  throw new Error('Playwright not found');
}

const pw = playwright();
const problems = [];
const rows = [];
fs.mkdirSync(OUT, { recursive: true });

// written on every exit, so a step that fails keeps the measurements taken before it
function report() {
  const fmt = t => (t ? `${t.visible}/${t.total}` : '-');
  const md = ['| variant | subtasks visible | relations visible | subject min px (sub/rel) | max row px (sub/rel) | checkbox col | header/cells (sub) | buttons in view | page h-scroll | console errors |',
    '|---|---|---|---|---|---|---|---|---|---|'];
  for (const r of rows.filter(r => r.sub !== undefined)) {
    md.push(`| ${r.id} | ${fmt(r.sub)} | ${fmt(r.rel)} | ${r.sub?.subjectMin}/${r.rel?.subjectMin} | ${r.sub?.rowMax}/${r.rel?.rowMax} | ` +
            `${r.sub?.checkbox ? 'yes' : 'no'} | ${r.sub?.header}/${r.sub?.cells} | ${r.sub?.buttonsInside && r.rel?.buttonsInside ? 'yes' : 'no'} | ` +
            `${r.pageScroll ? 'yes' : 'no'} | ${r.errors} |`);
  }
  for (const r of rows.filter(r => r.hiddenRows !== undefined)) md.push(`| ${r.id} | hidden table rows: ${r.hiddenRows}, console errors: ${r.errors} |||||||| `);
  for (const r of rows.filter(r => r.contextMenu !== undefined)) md.push(`| ${r.id} | actions menu opens: ${r.contextMenu ? 'yes' : 'NO'} |||||||| `);
  fs.writeFileSync(path.join(OUT, `${TAG}.md`), md.join('\n') + '\n');
  fs.writeFileSync(path.join(OUT, `${TAG}.json`), JSON.stringify(rows, null, 1));
  console.log(`${rows.length} measurements, ${problems.length} problems -> ${path.join(OUT, TAG + '.md')}`);
  for (const p of problems) console.log('  PROBLEM ' + p);
}
process.on('exit', report);

async function login(page, user) {
  await page.goto(`${BASE}/login`);
  await page.fill('#username', user);
  await page.fill('#password', PASSWORD);
  await Promise.all([page.waitForNavigation(), page.click('#login-submit')]);
}

// Administration » Settings » <tab>, through the menus, as the administrator does it
async function adminSetting(page, tab, apply) {
  await page.locator('a.administration').filter({ visible: true }).first().click();  // Material: in the side menu
  await page.click('#admin-menu a.icon-settings, #admin-menu a.settings');
  await page.click(`#tab-${tab}`);
  await apply();
  await Promise.all([page.waitForNavigation(), page.click(`#tab-content-${tab} input[type=submit][name=commit]`)]);
  if (!(await page.locator('#flash_notice').count())) problems.push(`settings ${tab}: no "Successful update" flash`);
}

// With many plugins the tabs overflow: press core's "next tabs" arrow until the tab can be clicked
async function openTab(page, selector) {
  const tab = page.locator(selector);
  for (let i = 0; i < 15; i++) {
    const free = await tab.evaluate(el => {
      const r = el.getBoundingClientRect();
      const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      return r.width > 0 && (hit === el || el.contains(hit));
    });
    if (free) break;
    await page.locator('.tabs-buttons button.tab-right').filter({ visible: true }).first().click();
  }
  await tab.click();
}

async function setTheme(page, theme) {
  await adminSetting(page, 'display', () => page.selectOption('#settings_ui_theme', theme === 'default' ? '' : 'material'));
}

async function setHeaders(page, on) {
  await adminSetting(page, 'issues', () => page.setChecked('#settings_display_related_issues_table_headers', on));
}

// Issues list of the project, then the parent issue: the way a user reaches it
async function openParent(page) {
  await page.goto(`${BASE}/projects/e2e-phone/issues?set_filter=1&status_id=*`);
  await Promise.all([page.waitForNavigation(), page.click('table.list.issues td.subject a:text-is("Phone parent")')]);
}

function measure() {
  const visible = el => {
    const s = getComputedStyle(el);
    return el.getClientRects().length > 0 && s.visibility !== 'hidden' && el.offsetHeight > 0;
  };
  const table = sel => {
    const t = document.querySelector(`${sel} table.list.issues`);
    if (!t) return null;
    const trs = [...t.querySelectorAll('tr.issue')];
    const shown = trs.filter(visible);
    const subjects = shown.map(tr => tr.querySelector('td.subject')).filter(Boolean);
    const headCells = [...t.querySelectorAll('thead th')].filter(visible).length;
    const firstCells = shown.length ? [...shown[0].children].filter(visible).length : 0;
    return {
      total: trs.length,
      visible: shown.length,
      subjectMin: subjects.length ? Math.round(Math.min(...subjects.map(s => s.getBoundingClientRect().width))) : 0,
      rowMax: shown.length ? Math.round(Math.max(...shown.map(tr => tr.getBoundingClientRect().height))) : 0,
      checkbox: [...t.querySelectorAll('td.checkbox')].some(visible),
      header: headCells,
      cells: firstCells,
      inlineWidth: [...t.querySelectorAll('td.subject')].some(td => /width/.test(td.getAttribute('style') || '')),
      buttonsInside: shown.every(tr => {
        const b = tr.querySelector('td.buttons');
        return !b || b.getBoundingClientRect().right <= window.innerWidth + 1;
      }),
    };
  };
  return {
    sub: table('#issue_tree'),
    rel: table('#relations'),
    pageScroll: document.documentElement.scrollWidth > window.innerWidth + 1,
  };
}

async function shot(page, file) {
  const box = await page.evaluate(() => {
    const a = document.querySelector('#issue_tree').getBoundingClientRect();
    const b = document.querySelector('#relations').getBoundingClientRect();
    return { x: 0, y: Math.max(0, a.top + window.scrollY - 8), width: window.innerWidth,
             height: Math.ceil(b.bottom - a.top + 16) };
  });
  await page.screenshot({ path: path.join(OUT, file), clip: box, fullPage: true });
}

for (const name of PARTS.includes('issue') ? BROWSERS : []) {
  const browser = await pw[name].launch();
  for (const theme of THEMES) {
    const dark = theme === 'material-dark';
    for (const headers of [true, false]) {
      const setup = await browser.newContext({ viewport: { width: 1366, height: 900 } });
      const admin = await setup.newPage();
      admin.setDefaultTimeout(30000);
      await login(admin, 'admin');
      if (theme !== 'keep') await setTheme(admin, dark ? 'material' : theme);
      await setHeaders(admin, headers);
      await setup.close();

      for (const role of ROLES) {
        const context = await browser.newContext({ viewport: { width: 1366, height: 900 }, colorScheme: dark ? 'dark' : 'light' });
        const page = await context.newPage();
        page.setDefaultTimeout(30000);
        const errors = [];
        page.on('pageerror', e => errors.push(String(e.message || e).split('\n')[0]));
        page.on('console', m => { if (m.type() === 'error') errors.push(m.text().split('\n')[0]); });
        await login(page, role);
        await openParent(page);

        for (const width of WIDTHS) {
          await page.setViewportSize({ width, height: 900 });
          await page.waitForTimeout(150);
          const m = await page.evaluate(measure);
          const id = `${TAG}-${name}-${theme}-headers-${headers ? 'on' : 'off'}-${width}-${role}`;
          if (process.env.RMP_E2E_VERBOSE) console.log(id);
          await shot(page, `${id}.png`);
          const row = { id, browser: name, theme, headers, width, role, ...m, errors: errors.length };
          rows.push(row);

          if (EXPECT) {
            const where = `${id}:`;
            for (const [key, t, n] of [['subtasks', m.sub, SUBTASKS], ['relations', m.rel, RELATIONS]]) {
              if (!t) { problems.push(`${where} no ${key} table`); continue; }
              if (t.visible !== n) problems.push(`${where} ${key} ${t.visible} of ${n} rows visible`);
              if (t.inlineWidth) problems.push(`${where} ${key} subject has an inline width`);
              // with headers the table scrolls sideways on a phone, as core's does
              if (width === 390 && !headers && !t.buttonsInside) problems.push(`${where} ${key} row buttons outside the screen`);
              if (headers && t.header && t.header !== t.cells) problems.push(`${where} ${key} ${t.header} header cells over ${t.cells} cells`);
              if (width === 390 && !headers && t.subjectMin < 300) problems.push(`${where} ${key} subject only ${t.subjectMin}px wide`);
              if (width === 390 && t.checkbox) problems.push(`${where} ${key} checkbox column shown on a phone`);
              if (width >= 1024 && !t.checkbox) problems.push(`${where} ${key} checkbox column gone on the desktop`);
            }
            if (errors.length) problems.push(`${where} console: ${errors.join(' | ')}`);
          }
        }

        // the row's actions menu still opens on a phone (core selects the row through the hidden checkbox)
        await page.setViewportSize({ width: 390, height: 900 });
        const actions = page.locator('#issue_tree tr.issue a.js-contextmenu').filter({ visible: true }).first();
        const menu = await actions.click({ timeout: 5000 })
          .then(() => page.locator('#context-menu > ul').waitFor({ state: 'visible', timeout: 5000 }))
          .then(() => true)
          .catch(() => false);
        rows.push({ id: `${TAG}-${name}-${theme}-headers-${headers ? 'on' : 'off'}-390-${role}-contextmenu`, contextMenu: menu });
        if (EXPECT && !menu) problems.push(`${name}/${theme}/${role}: the actions menu does not open at 390`);
        await page.keyboard.press('Escape');
        await context.close();
      }
    }
  }
  await browser.close();
}

// The other pages that load the plugin's stylesheet: Administration » Plugins » Configure and
// the project's "Issue columns" settings tab. Their tables must keep every row, at every width.
for (const name of PARTS.includes('pages') ? BROWSERS : []) {
  const browser = await pw[name].launch();
  const context = await browser.newContext({ viewport: { width: 1366, height: 900 } });
  const page = await context.newPage();
  page.setDefaultTimeout(30000);
  const errors = [];
  page.on('pageerror', e => errors.push(String(e.message || e).split('\n')[0]));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text().split('\n')[0]); });
  await login(page, 'admin');
  const pages = {
    'plugin-settings': async () => {
      await page.locator('a.administration').filter({ visible: true }).first().click();
      await page.click('#admin-menu a.plugins');
      await page.click('tr#plugin-redmine_issue_view_columns a:text-is("Configure")');
    },
    'project-tab': async () => {
      await page.locator('a.projects').filter({ visible: true }).first().click();
      await page.click('a:text-is("E2E phone")');
      await page.locator('#main-menu a.settings').click();
      await openTab(page, '#tab-issue_view_columns');
    },
  };
  for (const theme of THEMES.filter(x => x !== 'material-dark')) {
    if (theme !== 'keep') await setTheme(page, theme);
    for (const [key, open] of Object.entries(pages)) {
      await open();
      // the page as reached through the menus, on each screen (Firefox hangs resizing this page)
      const url = page.url();
      const state = await context.storageState();
      for (const width of WIDTHS) {
        const screen = await browser.newContext({ viewport: { width, height: 900 }, storageState: state });
        const view = await screen.newPage();
        view.setDefaultTimeout(30000);
        const viewErrors = [];
        view.on('pageerror', e => viewErrors.push(String(e.message || e).split('\n')[0]));
        await view.goto(url);
        // rows hidden inside a table that is shown (the other settings tabs are hidden as a whole)
        const hidden = await view.evaluate(() => [...document.querySelectorAll('#content table.list tbody tr')]
          .filter(tr => tr.closest('table').getClientRects().length > 0 && tr.getClientRects().length === 0).length);
        const id = `${TAG}-${name}-${theme}-${key}-${width}`;
        await view.screenshot({ path: path.join(OUT, `${id}.png`), fullPage: true });
        rows.push({ id, hiddenRows: hidden, errors: errors.length + viewErrors.length });
        if (EXPECT && hidden) problems.push(`${id}: ${hidden} table rows hidden`);
        if (EXPECT && (errors.length || viewErrors.length)) problems.push(`${id}: console: ${errors.concat(viewErrors).join(' | ')}`);
        await screen.close();
      }
    }
  }
  await browser.close();
}

// back to the seed's state (headers on, default theme): the scenarios after this one read the captions
{
  const browser = await pw.chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1366, height: 900 } });
  await login(page, 'admin');
  if (!THEMES.includes('keep')) await setTheme(page, 'default');
  await setHeaders(page, true);
  await browser.close();
}

process.exit(problems.length ? 1 : 0);
