# Agent Instructions

What this repository is and how it is laid out: [README.md](README.md).

- Human-facing replies are in Thai by default; keep code, commands and identifiers as they are.
- Never print, commit or copy secrets; environment files stay out of Git.
- Work on a branch and open a pull request. Merge only when every check on its latest commit passed.
- Fix what a check finds. Do not loosen, skip or delete the check.

## Commands

<!-- commands: platform-ci-workflows scripts/repo_standard.py -->
Node 22:

```bash
npm ci  # install
npm run dev  # run it locally
npm run format  # format the code
npm run check  # all of the checks, before every push
```

The repository's own CI jobs run:

```bash
npm ci
npx playwright install --with-deps chromium
npm run build:release
npm run test:e2e
```

The file layout, script names and formatters follow the shared
[repository standard](https://github.com/bookchaowalit/platform-ci-workflows/blob/main/standard/README.md).
