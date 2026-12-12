# Moon Bay Street

**English** · [简体中文](README.zh-CN.md)

[Walk down Moon Bay Street](https://puzi12138.github.io/) · [Visit after dark](https://puzi12138.github.io/?time=night) · [Start by the bookshop](https://puzi12138.github.io/?shop=book)

A small pixel town by the river. The soup is hot, the cat has claimed a stool, and there’s a puzzle in the red mailbox.

## Take a walk

- The whole waterfront is one continuous scene. On a narrow screen, swipe or use the arrows to walk along the river. The light follows your local clock, or you can choose dawn, day, dusk, or night.
- The telescope opens my mathematics catalog. Tap the soup pot to see my contribution calendar and streaks, the computer for recent pull requests, and the red mailbox for a puzzle. The cat likes attention, too.
- Search **Projects** in English or Chinese. The language switch also changes the links to the project introductions.
- Use Tab and Enter to explore, left and right arrows to move between windows, and Escape to return to the street. The pause button stops the animations. The initial setting respects reduced motion.

## Run locally

Serve this directory with `python -m http.server 8000` and open [localhost](http://localhost:8000/). The site uses plain HTML, CSS and JavaScript.

## Public activity

A [daily workflow](.github/workflows/refresh.yml) runs [the sync script](scripts/sync.py). It reads the bilingual directory, contribution counts and calendar artwork from the [profile repository](https://github.com/puzi12138/puzi12138), then adds public, non-fork repositories and the 12 most recently updated public pull requests in other accounts’ repositories. A failed refresh leaves the last published snapshot in place.

The street uses [Fusion Pixel Font](fonts/SOURCE.md). The font and its license notices are included in this repository.
