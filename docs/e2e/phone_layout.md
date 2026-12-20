# Subtasks and related issues on phones (phone_layout.mjs)

Seven columns (status, priority, assignee, author, start date, due date, % done) in project
`e2e-phone`: parent with five subtasks (short, long, a nested one, an unbroken URL, a closed one,
one assigned to a user locked since) and three relations. Walked as `admin` and as `reporter`
(plain member, no plugin permissions), with Administration » Settings » Issue tracking »
"Show table headers" on and off, at 390, 1024 and 1366 px, in Chromium 158 and Firefox 155.

Installations (2026-12-20), both Redmine 7.0-stable-GEOxyz d69b485, production mode, PostgreSQL 16:

- standalone: only this plugin;
- combined: the GEOxyz plugin set of the framework kit (44 plugins on redmine70-migration), this
  plugin replaced by the branch.

Themes: Redmine's default and Material (main @ 8a04f4c), Material in dark mode in the combined
installation. Before = 5c640fd, after = fix/phone-layout.

Each row covers both browsers and both users. Subject px is the narrowest subject cell, max row
the tallest row of either table.

| installation | theme | headers | width | BEFORE subtasks | rel. | subject px | max row px | checkbox | AFTER subtasks | rel. | subject px | max row px | checkbox |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| alone | default | off | 390 | 4/5 | 2/3 | 78 | 474 | yes | 5/5 | 3/3 | 324 | 93 | no |
| alone | default | off | 1024 | 5/5 | 3/3 | 59-91 | 258-492 | yes | 5/5 | 3/3 | 59-91 | 258-492 | yes |
| alone | default | off | 1366 | 5/5 | 3/3 | 295 | 60-78 | yes | 5/5 | 3/3 | 295 | 60-78 | yes |
| alone | default | on | 390 | 4/5 | 2/3 | 240 | 79 | yes | 5/5 | 3/3 | 240 | 78 | no |
| alone | default | on | 1024 | 5/5 | 3/3 | 59 | 492 | yes | 5/5 | 3/3 | 59 | 492 | yes |
| alone | default | on | 1366 | 5/5 | 3/3 | 295 | 60-78 | yes | 5/5 | 3/3 | 295 | 60-78 | yes |
| alone | material | off | 390 | 4/5 | 2/3 | 72 | 742-765 | yes | 5/5 | 3/3 | 300 | 130 | no |
| alone | material | off | 1024 | 5/5 | 3/3 | 222 | 111 | yes | 5/5 | 3/3 | 222 | 111 | yes |
| alone | material | off | 1366 | 5/5 | 3/3 | 222 | 111 | yes | 5/5 | 3/3 | 222 | 111 | yes |
| alone | material | on | 390 | 4/5 | 2/3 | 240 | 118 | yes | 5/5 | 3/3 | 240 | 118 | no |
| alone | material | on | 1024 | 5/5 | 3/3 | 222 | 111 | yes | 5/5 | 3/3 | 222 | 111 | yes |
| alone | material | on | 1366 | 5/5 | 3/3 | 222 | 111 | yes | 5/5 | 3/3 | 222 | 111 | yes |
| combined | default | off | 390 | 4/5 | 2/3 | 78 | 474 | yes | 5/5 | 3/3 | 324 | 93 | no |
| combined | default | off | 1024 | 5/5 | 3/3 | 59-91 | 258-492 | yes | 5/5 | 3/3 | 59-91 | 258-492 | yes |
| combined | default | off | 1366 | 5/5 | 3/3 | 295 | 60-78 | yes | 5/5 | 3/3 | 295 | 60-78 | yes |
| combined | default | on | 390 | 4/5 | 2/3 | 240 | 79 | yes | 5/5 | 3/3 | 240 | 78 | no |
| combined | default | on | 1024 | 5/5 | 3/3 | 59 | 492 | yes | 5/5 | 3/3 | 59 | 492 | yes |
| combined | default | on | 1366 | 5/5 | 3/3 | 295 | 60-78 | yes | 5/5 | 3/3 | 295 | 60-78 | yes |
| combined | material | off | 390 | 4/5 | 2/3 | 72 | 742-765 | yes | 5/5 | 3/3 | 300 | 130 | no |
| combined | material | off | 1024 | 5/5 | 3/3 | 222 | 111 | yes | 5/5 | 3/3 | 222 | 111 | yes |
| combined | material | off | 1366 | 5/5 | 3/3 | 222 | 111 | yes | 5/5 | 3/3 | 222 | 111 | yes |
| combined | material | on | 390 | 4/5 | 2/3 | 240 | 118 | yes | 5/5 | 3/3 | 240 | 118 | no |
| combined | material | on | 1024 | 5/5 | 3/3 | 222 | 111 | yes | 5/5 | 3/3 | 222 | 111 | yes |
| combined | material | on | 1366 | 5/5 | 3/3 | 222 | 111 | yes | 5/5 | 3/3 | 222 | 111 | yes |
| combined | material-dark | off | 390 | 4/5 | 2/3 | 72 | 742-765 | yes | 5/5 | 3/3 | 300 | 130 | no |
| combined | material-dark | off | 1024 | 5/5 | 3/3 | 222 | 111 | yes | 5/5 | 3/3 | 222 | 111 | yes |
| combined | material-dark | off | 1366 | 5/5 | 3/3 | 222 | 111 | yes | 5/5 | 3/3 | 222 | 111 | yes |
| combined | material-dark | on | 390 | 4/5 | 2/3 | 240 | 118 | yes | 5/5 | 3/3 | 240 | 118 | no |
| combined | material-dark | on | 1024 | 5/5 | 3/3 | 222 | 111 | yes | 5/5 | 3/3 | 222 | 111 | yes |
| combined | material-dark | on | 1366 | 5/5 | 3/3 | 222 | 111 | yes | 5/5 | 3/3 | 222 | 111 | yes |

All 80 screenshots at 1024 and 1366 (both installations, browsers, themes, header settings and
users) are pixel-identical before and after. At 390 with headers on, the table scrolls sideways,
as core's does. The row's actions menu opens at 390 in every variant after the change (before,
the first row's menu could not be reached: the row was hidden). The plugin's settings page and
the project's "Issue columns" tab: no hidden rows, no console errors, unchanged.

Sheets: `phone_layout/<installation>-<theme>-<browser>-390-before-after.png` (per header setting
and user, before next to after); `combined-desktop-after.png`; `alone-default-chromium-1024-unchanged.png`
shows the narrow subject at 1024 in the default theme, which this change leaves as it was.
