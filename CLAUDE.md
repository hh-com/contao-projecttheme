# Contao Project Theme

Accessible starter theme for Contao 6, installed with the Contao Manager. The grid settings are in a second repository, `contao-projectbundle`. Read this file before you change anything.

## Principles

- **KISS.** The least code that solves the problem. No build tools, no CSS or JavaScript frameworks, no options "for later".
- **Contao first.** Style the markup of Contao. Override a template only if accessibility or the design requires it, and extend the original instead of copying it.
- **Accessibility is not optional.** The goal is WCAG 2.2 AA, see the checklist below.
- **The theme is copied once.** Websites do not get updates of these files. Features that need updates belong in the bundle.
- **Language:** code, comments and commit messages in English. Demo content and front end texts in German. New texts of templates go to `translations/theme.de.yaml` **and** `theme.en.yaml`.

## Structure

| Path | Content |
|---|---|
| `files/project/style/main.scss` | Front end, only imports |
| `files/project/style/backend.scss` | Grid preview in the back end, loaded by the bundle |
| `files/project/style/custom.scss` | Stays empty, for the websites that use the theme |
| `files/project/style/theme/_variables.scss` | **All** variables |
| `files/project/style/theme/layout/` | Page structure: `_grid`, `_typography`, `_button`, `_form`, `_header` … |
| `files/project/style/theme/content/` | One file per content element |
| `files/project/style/theme/modules/` | One file per group of modules |
| `files/demo/` | Demo media, all self-made |
| `templates/` | Twig templates |
| `config/config.yaml` | Image sizes, their labels are in `translations/image_sizes.*.yaml` |
| `var/backups/` | Exactly one database dump, the demo website |
| `theme.xml` | Shown by the Contao Manager when the theme is uploaded as a ZIP file |
| `.github/tests/` | Browser tests, not part of the package |

Everything on the top level that does not start with a dot ends up in the installed website. Exclude new files that do not belong there in `.gitattributes`.

## SCSS

- Name the file after the CSS class: `.content-description-list` → `content/_description-list.scss`. Add it to `main.scss`.
- No fixed colors, font sizes or distances outside of `_variables.scss`. Use the custom properties, for example `var(--space-l)`.
- SCSS variables only for values that are needed when compiling (breakpoints, columns). Everything else is a custom property.
- Colors: use `--color-text`, `--color-line` … They change automatically inside of `.bgcolor1`, `.bgcolor2` and `.bgcolor3`.
- Mobile first with `@media (min-width: $breakpoint-sm|md|lg)`: 600, 900 and 1200 pixels
- Sizes in `rem` or `clamp()` with a `rem` part, so that text can be enlarged in the browser
- Low specificity: one class, `:where()` for defaults. IDs only for the page areas of Contao (`#header`, `#main`, `#footer` …), `!important` only for print, hidden elements and reduced motion.
- Declarations come before nested rules and before `@include grid-row`
- Contao uses scssphp: `@import` works, `@use` does not

**Changes are not visible?** Outside of the debug mode, Contao only checks the date of `main.scss` and `backend.scss`. Enable the debug mode or run `touch files/project/style/{main,backend}.scss`.

**Grid:** `_grid.scss` is used in the front end and in the back end, do not add a second one. The class names are created in the bundle (`GridClasses.php`), change both together.

## Contao 6

- PHP 8.4. Templates are Twig only, `.html5` is no longer supported.
- Extend with `{% extends "@Contao/…" %}` and override single blocks. Elements and front end modules with a fragment controller are in `content_element/` and `frontend_module/`. Variants are in a subfolder: `content_element/text/card.html.twig` appears as a template option for the text element.
- Never use `|raw` for user input. Use `|insert_tag` for texts with insert tags and `|insert_tag_html` for HTML from the database.
- Add HTML attributes with `attrs()`, not by concatenating strings
- The page has a `<base>` tag. Anchor links need the current address: `{{ app.request.requestUri }}#main`
- The page layout has the type "default" with the template `fe_page`, because only this type can load SCSS files. The type "modern" cannot.
- YouTube and Vimeo elements always need a splash image, otherwise they connect to the provider without consent
- Before you override something: `vendor/bin/contao-console debug:contao-twig <name>` shows the template hierarchy

## Accessibility checklist

- [ ] Works with the keyboard only, in a sensible order, and the focus is always visible
- [ ] Every control has a name, and the visible text is part of it
- [ ] Status in the markup: `aria-expanded`, `aria-current`, `aria-invalid`, `aria-describedby`
- [ ] Contrast at least 4.5:1 for text, 3:1 for controls and focus, on all background colors
- [ ] Color is never the only indication (links in texts are underlined)
- [ ] Touch targets at least 24 × 24 pixels, 44 × 44 for the main controls
- [ ] One `h1` per page, no skipped heading levels
- [ ] No horizontal scrolling at 320 pixels
- [ ] Animations respect `prefers-reduced-motion`, nothing starts automatically
- [ ] Automated tests are green **and** you have tried it yourself with the keyboard and a screen reader

## Development

The repository is a complete Contao project. Git ignores everything that Contao creates.

```
composer install
echo 'DATABASE_URL="mysql://user:password@localhost:3306/database"' >> .env.local
vendor/bin/contao-console contao:backup:restore
vendor/bin/contao-console contao:migrate --no-backup
vendor/bin/contao-console contao:user:create
vendor/bin/contao-console dbal:run-sql "UPDATE tl_page SET useSSL=0"   # without HTTPS
```

Without `--no-backup`, Contao creates a backup and may delete the dump of the theme, because it only keeps a few backups. `git restore var/backups` brings it back.

Tests, with a running web server and Google Chrome:

```
vendor/bin/contao-console lint:twig templates
vendor/bin/contao-console lint:yaml config translations
cd .github/tests && npm install && BASE_URL=http://localhost:8000 npm test
```

The tests use the demo content. If you add an element to the demo, it is tested automatically as long as its page is in the sitemap.

## Update the database dump

Needed after every change to the demo content, modules, layout or files. Delete the old dump: the Contao Manager needs exactly one.

```
vendor/bin/contao-console contao:filesync
vendor/bin/contao-console contao:migrate --no-backup
vendor/bin/contao-console dbal:run-sql "UPDATE tl_page SET useSSL=1 WHERE type='root'"
git rm var/backups/backup__*.sql   # only removes the old dump of the theme
vendor/bin/contao-console contao:backup:create --ignore-tables=-tl_crawl_queue,+tl_user,+tl_member,+tl_version,+tl_undo,+tl_job,+tl_cron_job,+tl_favorites,+tl_opt_in,+tl_opt_in_related,+tl_preview_link,+tl_trusted_device,+tl_newsletter_recipients,+tl_newsletter_deny_list,+tl_comments_notify,+rememberme_token,+webauthn_credentials,+altcha_challenges
git add -f var/backups/backup__YYYYMMDDHHMMSS.sql   # the new file, see the output above
```

- **Never deliver users, members or personal data.** Search the dump for your name, e-mail address and domain.
- The ignored tables belong in this command, not in `config.yaml`. Otherwise users would be missing in the backups of the websites, too.
- `tl_crawl_queue` and `tl_message_queue` must be empty but included. Without them, users have to update the database three times during the installation.
- If a module, the layout or the theme settings have changed: export the theme in the back end and replace `theme.xml` with the one from the `.cto` file (it is a ZIP file).

## Release

1. Set the version in `composer.json`. It must match the tag, because the Contao Manager shows it for uploaded ZIP files.
2. The tests on GitHub are green
3. Go through the demo with the keyboard and a screen reader
4. Create the tag, for example `1.0.1`, and a GitHub release
5. Install the theme once with the Contao Manager

Each Contao version needs its own version of the theme, because the database dump and the requirements (`6.0.*`) belong to it. For Contao 6.1: install the theme, update Contao, run the migrations, check all pages and create a new dump.

## Ideas

- Dark mode: a second set of colors in `_variables.scss`
- Second language with a language switcher
- A favicon and social media images
- Entry in `contao/package-metadata`, so that the Contao Manager shows a logo and a German description
