# Ho Viet Duc Luong – Portfolio

Personal site with publications, books, teaching and a photo gallery.
Built with [Next.js](https://nextjs.org) and hosted on Vercel.

## Run it

```
npm install
npm run dev
```

## Edit the content

| What | Where |
| --- | --- |
| Name, links, metrics, About page, gallery, donation text | `src/resources/content.js` |
| Publications | `src/app/work/projects/*.mdx` and `public/bib/*.bib` |
| Books | `src/app/blog/posts/*.mdx` |
| Colors and type | `src/app/globals.css` |

### Add a publication

1. Create `src/app/work/projects/<slug>.mdx`:

   ```
   ---
   title: "Paper title"
   summary: "One or two sentences."
   link: "https://doi.org/..."
   authors: "First Author, Ho Viet Duc Luong"
   publishedAt: "2026-07-15"
   type: "conference"
   venue: "GECCO 2026"
   rank: "CORE A"
   topics: [optimization, evolutionary, networks]
   ---
   ```

2. Save its BibTeX as `public/bib/<slug>.bib`, with the same slug.

The page sorts papers by `publishedAt` and groups them by year.

| Field | Values |
| --- | --- |
| `type` | `journal` or `conference` |
| `topics` | Any number of labels. Methods: `optimization`, `evolutionary`, `multi-objective`, `multitask`, `exact`, `learning`. Applications: `networks`, `robotics`, `health` |
| `rank`, `impactFactor`, `format`, `award` | Optional, for example `Q1`, `8.0`, `Full paper`, `Best Paper Award nominee` |

To add or rename a label, edit `work.topicGroups` in `content.js`.

`type` and `venue` fall back to the `.bib` file when they are left out.

### Add a photo

Put the file in `public/images/gallery` and add its `src` and `alt` to `gallery.images` in
`content.js`. The layout reads the size from the file.

## Settings

See `.env.example`. On Vercel the site address is detected automatically. Set
`NEXT_PUBLIC_SITE_URL` when you use a custom domain that is not the project's main one.

## License

Started from [Magic Portfolio](https://github.com/once-ui-system/magic-portfolio) by Once UI,
licensed under CC BY-NC 4.0, and since redesigned. See `LICENSE`.
