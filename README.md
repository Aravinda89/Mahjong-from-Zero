# Mahjong from Zero

An interactive website that teaches Chinese mahjong (Hong Kong style) to complete beginners, in simple English. You do not need to know the rules or read Chinese.

**[Start learning: aravinda89.github.io/Mahjong-from-Zero](https://aravinda89.github.io/Mahjong-from-Zero/)**

## What is inside

- **17 short lessons** in three levels, each with a quiz
  - Beginner: tiles, sets, turns, claiming tiles, your first win
  - Intermediate: scoring, waits, what to throw, planning a hand
  - Advanced: safe play, attack or defend, big hands, other styles
- **A playable table** against three computer players, with a coach that explains each move
- **12 practice drills** with new questions every time
- **A score calculator** and **a cheat sheet**
- **Common Mandarin words** with characters, pinyin, pronunciation hints and meanings

## Run it

Use the website above, or download the files and open `index.html` in a browser. There is nothing to install or build.

The page loads its fonts from Google Fonts. Without internet it still works, with your computer's own fonts. Progress is saved in your browser only.

## Files

| File | What it does |
| --- | --- |
| `index.html` | All lesson text |
| `css/style.css` | The look, in light and dark |
| `js/engine.js` | The rules: winning hands, waits, discard advice, scoring |
| `js/match.js` | The four-player game and the computer players |
| `js/tiles.js` | Draws the tiles |
| `js/drills.js` | Practice drills, small widgets and the calculator |
| `js/play.js` | The table you play at |
| `js/words.js` | Mandarin words and their drill |
| `js/quiz.js` | Questions at the end of each lesson |
| `js/app.js` | Pages, menu and progress |

In the lessons, tiles are written as short codes. `<mj-t>123m 555p 11z</mj-t>` shows 1-2-3 of characters, three 5s of dots and a pair of East winds.

## Tests

With [Node.js](https://nodejs.org) installed:

```
node tests/test.js
```

This checks the rules and scoring, then plays 1,900 full hands to make sure no tile is lost and the scores always balance.

## Rules used

Hong Kong style, following the [Hong Kong scoring list on Wikipedia](https://en.wikipedia.org/wiki/Hong_Kong_mahjong_scoring_rules). House rules differ from table to table.

## License

See [LICENSE](LICENSE).
