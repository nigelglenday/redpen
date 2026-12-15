# Changelog

All notable changes to redpen. Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/);
versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.4.5] - 2026-12-15

### Fixed
- **Letters typed twice in edit mode.** After you sent an edit and edited the same block again, every
  letter came out doubled ("tthhee"). Each new edit record added another set of key handlers to the
  block. The block now gets one set, which looks up its current record. Test: `tests/e2e_typing.mjs`
  (headless; needs `playwright-core`). Pages already open keep the old script until redpen restarts.

## [0.4.4] - 2026-12-12

### Changed
- Tests and notes use neutral addresses.

## [0.4.3] - 2026-11-22

### Fixed
- **The on-page hint says Ctrl+A and Ctrl+E** (redpen#6). 0.4.2 moved the shortcuts to Ctrl but
  the hint at the bottom of every page still said "select text + A", so pressing A did nothing.
  The hint now names Ctrl+A, right-click and Ctrl+E; so does the start-up message.

## [0.4.2] - 2026-11-20

### Fixed
- **Typing A or E in a text box no longer fires a shortcut** (redpen#5). Compass's reply slip
  puts its text box in a shadow root, so the keydown target was the host element and the text-box
  check missed it. The check now reads the real target (`composedPath()[0]`).

### Changed
- **The shortcuts need Ctrl: Ctrl+A comments on the selected text, Ctrl+E toggles edit mode.**
  Plain A and E now always type. This was a requested change.

## [0.4.1] - 2026-11-20

### Fixed
- **The tailnet address is found without ifconfig.** Ubuntu ships no `ifconfig`, so on
  a Linux server redpen could not find the address to bind to.
  It now asks `ip -4 -o addr show tailscale0` first, then `tailscale ip -4` (not on a Mac,
  where the CLI can print a GUI error and exit 0), then `ifconfig` as before. Every answer
  must be a Tailscale address (100.64.0.0/10). Unit tests in `tests/test_tailnet_ip.py`
  (`python3 -m unittest discover tests`). redpen#2.

## [0.4.0] - 2026-11-20

### Added
- **Esc inside a framed page reaches the page around it.** When a redpen page is shown
  inside another page (Compass's Catch up shows the card's page beside the card) and no
  comment box, drag box or edit mode is open, Esc posts `{redpen: 'escape'}` to the parent
  window, so the parent can take the keyboard back. A page not in a frame is unchanged.
  redpen pages already allow framing (no X-Frame-Options or frame-ancestors).
  atlas-tools#128.

## [0.3.0] - 2026-11-19

### Added
- **A server stops itself after 24 hours unused.** `--idle-hours H` sets the limit
  (0 = never). A page load, comment or edit counts as use; the overlay's background
  poll does not, so an open tab does not keep it alive. Queued comments are delivered
  before it stops. 45 forgotten servers had piled up on one machine.

## [0.2.1] - 2026-11-03

### Added
- **First version recorded in this changelog.** Changes before it are in the git history:
  `git log -- redpen`.
