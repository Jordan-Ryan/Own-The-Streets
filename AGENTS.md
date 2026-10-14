# AGENTS.md

These notes describe `main`.

## Tree

- `README.md` — title, setup, and run
- `AGENTS.md` — this file
- `docs/STATE.md` — inventory of `main`

`main` has no application source, dependency manifest, lockfile, Makefile, shell script, database migration, or runtime config.

## Setup and run

`README.md` is the setup and run guide. Both sections say that no command is defined. Add a command there only after a manifest or script on `main` defines it, and match the command to that file.

## Other branches

`origin/cursor/develop-street-ownership-running-app-baaa` is a separate branch. It contains a `StreetRunner/` tree and `StreetRunner/README.md`. Those files are not on `main`. Use `main` for setup and run instructions in this repository.
