# Contributing

Bug reports and pull requests are welcome.

## Setup

Magic Portfolio needs Node.js 20.9 or later.

```
npm install
npm run dev
```

## Before you open a pull request

Run the same checks as CI:

```
npx tsc --noEmit
npm run build
```

Format the files you changed with `npm run biome-write`.

## Pull requests

- Branch from `preview` and open the pull request against `preview`, not `main`. [PREVIEW.md](PREVIEW.md) explains how work reaches `main`.
- Keep one change per pull request.
- Add screenshots (desktop and phone) for anything visible.
- New features should be optional and off by default when they change an existing site.
- This project is licensed under [CC BY-NC 4.0](LICENSE).
