# TIC TAC TOE Planning

Phased delivery of a **client-only web application**: core rules, local
two-player play, computer opponent with three difficulties, then internet
multiplayer via WebRTC. Stack choices are deferred until implementation;
see [requirements.md](requirements.md).

## Plan index

| Document | Description |
| -------- | ----------- |
| [requirements.md](requirements.md) | Platform, abstract game rules, UX, and constraints |
| [plan00.md](plan00.md) | Two player on the same computer |
| [plan01.md](plan01.md) | Human vs computer (three difficulty levels) |
| [plan02.md](plan02.md) | Two humans over the internet (WebRTC P2P) |

## Phase order

```mermaid
flowchart LR
  req[requirements]
  p0[plan00]
  p1[plan01]
  p2[plan02]
  req --> p0 --> p1
  p0 --> p2
```

plan01 extends local play with AI. plan02 can proceed after plan00; sharing
plan01 UI is optional.

## Status

At most one implementation plan may be **active** at a time.

| Plan | Name | Status | Depends on |
| ---- | ---- | ------ | ---------- |
| Requirements | Platform and rules | done | — |
| [plan00.md](plan00.md) | Two player (local) | **done** | requirements |
| [plan01.md](plan01.md) | vs computer | **active** | plan00 |
| [plan02.md](plan02.md) | WebRTC multiplayer | postponed | plan00 |

Mark a plan **done** after explicit product-owner acceptance.
Activating or implementing any subsequent phase requires explicit product-owner authorization.
Cancelled work should be marked **canceled** with a short note in this table.
