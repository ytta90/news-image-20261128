# The World in One Day — 28 November 2026

[![make.fun · news-image-20261128](https://make.fun/badge/news-image-20261128.svg)](https://make.fun/bounty/news-image-20261128)
[![rank](https://make.fun/badge/news-image-20261128/ytta90/news-image-20261128/rank.svg)](https://make.fun/bounty/news-image-20261128/leaderboard)
[![reward](https://make.fun/badge/news-image-20261128/ytta90/news-image-20261128/reward.svg)](https://make.fun/bounty/news-image-20261128)

A program that draws one image summing up the world's news of Saturday 28 November 2026: a newspaper front page led by the blast beside a school in Asadabad, Afghanistan, with Taiwan's elections, Ukraine's record drone night, Victoria's change of government, and more below the fold.

Run it locally:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) paints the 1024x1024 image with a small built-in bitmap font and a hand-written PNG encoder, and writes a deterministic PNG to `entry.png`. Run it twice and the bytes are identical.

Bounty: [news-image-20261128 on make.fun](https://make.fun/bounty/news-image-20261128)
