# Contao Project Theme

An accessible starter theme for Contao 6 with a 12-column grid. Install it with the Contao Manager, adjust a few variables and start with your project.

![The home page of the demo](files/project/images/theme-preview.jpg)

## Features

- **Grid for content elements and form fields:** editors set the width for mobile, tablet and desktop. The back end shows the same columns as the website.
- **Accessible:** built for WCAG 2.2 AA. Keyboard navigation, visible focus, sufficient contrast, linked form errors, subtitles, support for 400 % zoom and reduced motion.
- **Styles for everything in Contao:** all content elements, form fields and front end modules, each with its own SCSS file
- **Privacy-friendly:** the font is stored locally, YouTube and Vimeo videos are loaded after a click
- **Demo website in German** with sample pages for all elements, and templates for the legal notice, privacy policy and accessibility statement

## Requirements

- Contao 6.0
- PHP 8.4 or later
- A **new installation**. A Contao theme cannot be added to an existing website.

## Installation

### With the Contao Manager

1. Start the Contao Manager in an empty directory and select **Contao Theme** as distribution
2. Search for `hh-com/contao-projecttheme` and install it. You can also upload the ZIP file of a [release](https://github.com/hh-com/contao-projecttheme/releases).
3. Enter your database and click **Import theme database**
4. Click **Check database** and apply the changes. This creates the tables that are not part of the theme.
5. Create your administrator account

### With Composer

```
composer create-project hh-com/contao-projecttheme my-website
cd my-website
```

Add the database to the file `.env.local`:

```
DATABASE_URL="mysql://user:password@localhost:3306/database"
```

```
vendor/bin/contao-console contao:backup:restore
vendor/bin/contao-console contao:migrate
vendor/bin/contao-console contao:user:create
```

### Without HTTPS

The website redirects to HTTPS. If your local web server does not support it, select `http://` as protocol in the settings of the website root, or run:

```
vendor/bin/contao-console dbal:run-sql "UPDATE tl_page SET useSSL=0"
```

## First steps

| What | Where |
|---|---|
| Accent color and font | `files/project/style/theme/_variables.scss`, block "Project" |
| Your own styles | `files/project/style/custom.scss` |
| Logo | `files/project/images/logo.svg` |
| Name, address, phone, e-mail | Themes → Front end modules → "Footer: Logo und Adresse", "Footer: Copyright", "Header: Logo" |
| Recipient of the contact form | Forms → "Kontaktformular" |
| Sender of the newsletter | Newsletters → "Neuigkeiten" |
| Name of the website | Pages → website root "Muster GmbH" |
| Legal notice, privacy policy, accessibility statement | Pages "Impressum", "Datenschutz", "Barrierefreiheit" |

> [!IMPORTANT]
> The legal texts are samples with placeholders. Replace them before you publish the website.

The user group "Redakteur" contains sensible permissions for editors. You can delete the demo pages and the folder `files/demo` when you no longer need them.

## Working with the styles

```
files/project/style/
├── main.scss          Front end (only imports)
├── backend.scss       Grid in the back end
├── custom.scss        Your adjustments
└── theme/
    ├── _variables.scss    All colors, sizes, spacing and breakpoints
    ├── layout/            Page structure: typography, grid, header, forms …
    ├── content/           One file per content element
    └── modules/           One file per group of modules
```

Contao compiles the SCSS files itself, you do not need any build tools. **Enable the debug mode while you work on the styles.** Outside of the debug mode, Contao only notices changes in `main.scss` and `backend.scss`, not in the imported files. In this case, save these two files again or purge the script cache in the system maintenance.

### Grid

| Setting | Applies from | Class |
|---|---|---|
| Mobile width | 600 pixels | `col-6` |
| Tablet width | 900 pixels | `col-6-md` |
| Desktop width | 1200 pixels | `col-6-lg` |

Every element takes the full width below 600 pixels. Without a tablet or desktop width, the next smaller setting applies. The grid settings come from the [Contao Project Bundle](https://github.com/hh-com/contao-projectbundle), which is installed automatically and gets updates through the Contao Manager.

## Accessibility

Automated tests check all demo pages for WCAG 2.2 AA violations, on mobile and desktop. They only find some of the possible problems. Your own colors, texts and images also decide whether your website is accessible:

- Keep the contrast given in `_variables.scss` if you change the colors
- Add an alternative text to each image, and subtitles to each video
- Use one `h1` per page and do not skip heading levels
- Check your website with the keyboard and a screen reader before you publish the accessibility statement

## Updates

The theme is a starting point: its files belong to your website and are not changed by updates. Contao and the bundle are updated through the Contao Manager as usual.

## License

- Theme: [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)
- Font [Instrument Sans](https://github.com/Instrument/instrument-sans): SIL Open Font License 1.1, see `files/project/fonts/instrument-sans/LICENSE`
