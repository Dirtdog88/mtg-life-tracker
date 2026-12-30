# Duel Life Tracker

A two-player Magic: The Gathering life tracker built for an iPad sitting beside both players.

**Open it:** https://mtg.dirtdogcollective.com/ (moved from dirtdog88.github.io/mtg-life-tracker in v2)

## Install on iPad

1. Open the link above in Safari.
2. Tap Share, then **Add to Home Screen**, then **Add**.
3. Launch it from the Home Screen icon. It runs full screen and works offline after the first open.

## What it tracks

- **Home** opens first: Continue game (when one is in progress), New game, Tournament, Stats and Players, plus Rules,
  All matches and Backup. The **Home** button on the table strip comes back to it.
- **Players**: a profile for each regular, with their color, background (a photo or Scryfall card art), favorite decks
  and default deck. Pick players in New game or Tournament and their settings come along; a color or background
  changed at the table saves to the player. Names from past games can be turned into profiles with one tap, and
  those games count straight away (stats follow the profile, so a rename keeps them). Profiles are kept on this
  device; photos live in IndexedDB. Type a name instead of picking a player for a guest.
- **Stats** for each player: games and matches won, on the play vs. on the draw, average life left in wins,
  tournament titles, records against each opponent, by deck and by format, and their last 10 games. Tournament
  results entered by hand (games played at another table) count too.
- Tournaments (Home → Tournament, or the **Event** button): a round robin for 3–12 players, single games. Every player meets everyone
  once, with a bye each round for odd counts. Decks from your saved deck list are dealt at random: no deck at two
  tables in the same round, and no player gets the same deck twice (needs at least 2 decks per table). Later rounds'
  decks stay hidden until the round starts, and a round can be re-dealt before any result. Matches started with
  **Play here** report the winner and their life left automatically (undo takes it back); other tables enter the
  winner and life by hand. Standings rank by wins, then head-to-head when two are tied, a mini-league (wins
  against the others in the tie) when three or more are tied, then total life left in games won, then a fixed coin flip. Also: the full
  schedule, deck win rates for balancing, a champion screen and a past-winners list.
  Optional **round time limit** (30, 40 or 50 minutes): start the round clock once decks are shuffled. At time the
  higher life total wins, and a die roll decides tied life. A game played with **Play here** gets a one-tap
  "wins on life" button at time; a result entered by hand can be marked **Decided on time**.
  **Saved setups** fill in an event's players, decks, time limit and house rules in one tap (edit `TOUR_PRESETS`
  in `index.html` to add one).
- Match play: single games, best of 3 or best of 5. Score and win pips on screen, a prompt to record the result when
  someone is out, the loser chooses play or draw, and a game recap with a turn-by-turn life graph.
- Records: head-to-head match and game records by format, by deck matchup, and on the play vs. on the draw, plus
  every past match with its game recaps. Backup and restore to a file.
- Formats: Constructed (60 cards, 20 life) by default, Limited, Commander and Brawl. Card lookup shows legality in
  your chosen formats (Historic, Standard, Pioneer, Modern by default).
- Life for two players. Tap the right side of a half for +1, the left side for −1, hold for ±10.
- Poison, commander damage (also takes life), commander tax, energy, experience and storm.
- Turns, game clock, monarch, initiative, day/night.
- Coin, d6, d20 and planar die.
- Undo and a full game history.
- Per-player name, mana color and background: a photo, or any card's art found on Scryfall.
- Scryfall art for tokens: new tokens get the first matching Scryfall token art automatically; any token can be
  given different art (any card) or none. Art is credited to its artist. Card data and images:
  [Scryfall](https://scryfall.com). Searching needs a connection; chosen art is cached for offline use.
- Tokens: creatures, artifacts, enchantments and planeswalkers. Identical tokens group into one card with a count.
  Each token tracks +1/+1 and −1/−1 counters, until-end-of-turn boosts, abilities, creature types, tapped and
  summoning sickness. Passing the turn untaps and clears boosts. Custom tokens can be saved to **My tokens**.
- Empower Jace (Reality Fracture): one tap adds loyalty to your Jace token, creating it first if needed.
  The Jace card has −1 Surveil 1 and −3 Draw a card buttons; abilities are once per turn and Jace leaves at 0 loyalty.
- Anthems: static boosts (+X/+X and granted abilities) for all creature tokens, one creature type or one color.
  Matching tokens show the boosted stats automatically.
- Deck kits: save each deck's tokens and anthems as a kit. The chosen kit appears first in the token picker
  and carries over between games.

- Rules help (free, works offline): search the full Comprehensive Rules by words or rule number, with tappable
  cross-references, bookmarks and the glossary; look up any card's Oracle text and official rulings (Scryfall);
  21 plain-language dispute guides linked to the exact rules; a "Settle a dispute" form that records both sides,
  cited evidence and the decision; and searchable house rulings and house rules. Tapping an ability on a token card
  opens its rule.

Games and photos are saved on the device in browser storage. Browser storage belongs to one web address, so
after a move to a new address, restore from a backup (History → Backup) to bring everything over.

## Rules data

`rules.json` is built from the official Comprehensive Rules text published by Wizards of the Coast. The
**Update Comprehensive Rules** workflow (`.github/workflows/update-rules.yml`) checks for a new version on the
3rd of each month and commits it; it can also be run by hand from the Actions tab. Run locally with
`node scripts/update-rules.mjs` (downloads) or `node scripts/update-rules.mjs path/to/rules.txt`.

## Files

```
index.html             the whole app
rules.json             Comprehensive Rules for offline search (updated monthly)
sw.js                  offline cache (bump VERSION after changes)
scripts/               rules updater; tournament check (node scripts/2026-11-07-tournament-check.mjs);
                       round clock browser check (scripts/2026-12-30-round-clock-check.mjs, needs Playwright)
manifest.webmanifest   Home Screen name and icons
CNAME                  custom domain for GitHub Pages
icons/                 app icons
```

## Credits

- App icon: *Llanowar Elves* (Foundations, 2024, #227), art by Kev Walker, via [Scryfall](https://scryfall.com/card/fdn/227/llanowar-elves).
- Card data, rulings and card images: [Scryfall](https://scryfall.com).
- Comprehensive Rules: Wizards of the Coast.

Duel Life Tracker is unofficial Fan Content permitted under the Wizards of the Coast Fan Content Policy. Not
approved/endorsed by Wizards. Portions of the materials used are property of Wizards of the Coast. ©Wizards of the
Coast LLC. The icon can be rebuilt from any card with the **Build app icon from card art** workflow.
