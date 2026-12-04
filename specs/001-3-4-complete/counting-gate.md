# Counting gate (verify-play) — baseline and final table

## RED baseline (2026-12-01, T005, before implementation)

Printed counts recorded in spec.md SC-001:

| page | count |
|---|---|
| street.html | 2 |
| rooms.html | 0 |
| rooms-toronto.html | 0 |
| rooms-niagara.html | 5 |
| rooms-journey.html | 0 |
| rooms-cntower.html | 3 |
| rooms-goat.html | 0 |
| rooms-fukuoka.html | 3 |

Exit non-zero (street 2 < 3; four pages at 0).

## GREEN final table (T026 + T034 battery gate 38/43, T037)

`node .verify/verify-play.mjs` → exit 0

```
verify-play — playful pressable loops per walkable page (bar: ≥ 3)
page                   count  loops
street.html            3       stall-kingyo, stall-menya, vending-s
rooms.html             9       shopbay-w1, shopbay-w2, shopbay-w3, shopbay-e1, shopbay-e2, shopbay-e3, shopbay-e4, vending-nakamise, mailbox-nakamise
rooms-toronto.html     3       dome-rc, pool-lake, boat-lake
rooms-niagara.html     5       shed-rapids, falls-incline, incline-upper-door, skywheel, carousel
rooms-journey.html     3       portal-jb, deckwall-jb, lift-jb
rooms-cntower.html     3       lift-cn, glassfloor-cn, lift-skypod
rooms-goat.html        3       luna-island, channel-w, plunge-w
rooms-fukuoka.html     3       pool-moji, pool-strait, drawbridge-mj
PASS  all 8 pages ≥ 3
```

## Sabotage evidence (T032)

Removing street `vending-s`'s `demo: "vend"` and rebuilding printed
`street.html 2` and `FAIL  below the bar: street.html (2)` with exit 1;
restoring and rebuilding returned `PASS  all 8 pages ≥ 3` exit 0.
