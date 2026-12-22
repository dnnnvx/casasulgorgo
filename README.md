# Casa sul Gorgo

SvelteKit site for [casasulgorgo](https://casasulgorgo.net).

```sh
npm run dev
npm run check
npm test
npm run lint
```

## Where things live

```
src/
  routes/[locale=locale]/   one folder per page; pages compose components, little CSS of their own
  lib/
    components/
      ui/        generic building blocks: Button, Card, IconCells, PageHeader, SectionHeading…
      site/      layout chrome: header, footer, SEO, switches, map
      nature/    species & season widgets: SpeciesTable, SpeciesCard, SeasonCell, YearGrid…
      weather/   the live weather cell
      home/      blocks used only by the home page
      art/       pixel-art rendering: Scene, Pixels, SpriteIcon
    art/         pixel/isometric drawing engine and scene sprites
    nature/      the catalogue: species data, groups, seasons, calendar and list filter
    i18n/
      messages/<locale>/   UI text split per page (common.ts + one file per page); `it` defines the shape
    config/      site URL, place coordinates
    forms/       field rules shared by form pages and their server actions
    server/      server-only code: weather client, reading cache, contact messages
    styles/      tokens.css (all raw values), base.css (elements), utilities.css (.wrap, .section, .sheet, .cells, .control…)
```

## Conventions

- Import through `#lib/...`, never relative paths across folders.
- Colours, spacing, sizes and defaults come from `styles/tokens.css`; add a token rather than a raw value.
- A pattern used on two or more pages becomes a component in `components/ui` (or the matching domain folder).
- Adding a page: create the route, add `messages/it/<page>.ts` and `messages/en/<page>.ts`, register both in each locale's `index.ts`.
- Surfaces are flat: `.sheet` is a bordered panel, `.sheet.cells` a grid of cells split by hairlines (its rows must be full). Pixel art is only for the scene and the species sprites.
- Outside data goes through `cached()` in `lib/server/cached.ts`: it never rejects, keeps the last reading while the source is down, and `inlineIfFast()` streams it when it is slow. A new source also needs an egress rule in the `infra` repo.
- Logic that needs tests must not import `nature/catalog.ts`: it loads the species through Vite, which `npm test` (plain Node) can't.
