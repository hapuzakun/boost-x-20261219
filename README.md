# Boost make.fun di X — ronde 19 Des 2026

[![make.fun · boost-x-daily-20261219-2000](https://make.fun/badge/boost-x-daily-20261219-2000.svg)](https://make.fun/bounty/boost-x-daily-20261219-2000?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261219-2000) [![rank](https://make.fun/badge/boost-x-daily-20261219-2000/hapuzakun/boost-x-20261219/rank.svg)](https://make.fun/bounty/boost-x-daily-20261219-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261219-2000) [![reward](https://make.fun/badge/boost-x-daily-20261219-2000/hapuzakun/boost-x-20261219/reward.svg)](https://make.fun/bounty/boost-x-daily-20261219-2000?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261219-2000)

Entry Boost untuk make.fun: empat quote post publik dari @MenungguWd
yang mengangkat post terbaru @makefunai, masing-masing membawa play
code `makefun-knapsack-dewdrop-bicycle` dan like pada post yang
dijawab. Daftar URL-nya ada di `POSTS.json` dan `POSTS.md`.

## Cara run

```sh
node --experimental-strip-types main.ts
```

Validator memeriksa format `POSTS.json`, tepat empat URL unik milik
@MenungguWd, serta kecocokan URL dan play code di `POSTS.md`, lalu
menulis ringkasan ke `$MAKEFUN_OUTPUT_DIR/summary.json` bila variabel itu
diset (grader make.fun, repo read-only), selain itu ke `output/summary.json`.
Tanpa panggilan network, outputnya deterministik.
