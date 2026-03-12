# Custom Pages / Landing Page Starter (Multi-Page Architecture)

This project is organized to manage multiple custom pages and landing pages under a single repository. Each page has its own unique assets (CSS, JS, images) while sharing a single compiler and `node_modules`. This structure ensures consistency, prevents dependency bloat, and provides a powerful, unified build system for all your static pages.

## Project Structure

```text
project-root/
├── src/                  # Container for all pages
│   └── [page-folder-name]/  # Unique folder for each page (e.g., global, landing-page-1..)
│       ├── assets/
│       │   ├── js/
│       │   │   └── scripts.js      # Main JS/ES6 file (compiled by webpack)
│       │   ├── vendors/            # Third-party JS files (copied to dist automatically)
│       │   ├── images/             # Image assets (copied to dist automatically)
│       │   └── scss/
│       │       ├── common.scss     # Common/base styles (loaded on every page)
│       │       ├── single.scss     # Single post/page styles
│       │       ├── archive.scss     # Archive page styles
│       │       ├── editor-style.scss # WordPress editor styles
│       │       ├── abstracts/      # Variables, mixins, functions
│       │       ├── base/           # Reset, typography, globals
│       │       ├── components/     # Buttons, cards, etc.
│       │       ├── layout/         # Header, footer
│       │       ├── sections/       # Page sections
│       │       ├── pages/          # Page-specific styles
│       │       └── vendors/        # Third-party SCSS
│       ├── dist/                   # Compiled output (generated)
│       │   ├── css/
│       │   │   ├── style.min.css        # Compiled from common.scss
│       │   │   ├── single.min.css       # Compiled from single.scss
│       │   │   ├── archive.min.css      # Compiled from archive.scss
│       │   │   └── editor-style.min.css # Compiled from editor-style.scss
│       │   ├── images/             # Copied image assets
│       │   └── js/
│       │       ├── scripts.min.js  # Compiled & bundled JS
│       │       └── [vendor].js     # Copied vendor files
│       └── index.html              # HTML for this specific page
├── node_modules/            # Shared dependencies for all pages
├── package.json             # Shared scripts and config
└── webpack.config.js        # Dynamic compiler configuration
```

## How it Works

The build system uses a dynamic `webpack.config.js` that targets a specific page folder based on an environment variable (`lp`). 

1. **Shared Compiler**: One set of tools (`@wordpress/scripts`) handles everything.
2. **Asset Isolation**: Each page keeps its source and compiled files in its own directory under `src/`.
3. **Multiple Style Entry Points**: The build system supports multiple SCSS entry points for different WordPress page types:
   - `common.scss` → `css/style.min.css` (loaded on every page)
   - `single.scss` → `css/single.min.css` (for single post/page templates)
   - `archive.scss` → `css/archive.min.css` (for archive pages)
   - `editor-style.scss` → `css/editor-style.min.css` (for WordPress editor)
   - Only existing SCSS files are compiled (optional entry points)
4. **Vendor Copying**: Any `.js` file placed in `assets/vendors/` or `assets/js/` (except `scripts.js`) is automatically copied to the `dist/js/` folder during build/watch.
5. **Image Copying**: All image files (webp, png, jpg, jpeg, svg, gif, ico) from `assets/images/` are automatically copied to `dist/images/` during build/watch.

## Developer Experience & Standards

This setup is pre-configured for **Cursor** and **VS Code** to ensure high-quality, professional code output:

- **WordPress Best Practices**: All SCSS and JS are linted and formatted according to official WordPress coding standards. This makes the code 100% ready to be converted into real WordPress blocks, page templates, or themes.
- **Auto-Formatting**: Includes `.prettierrc` and `.vscode/settings.json` to enable "Format on Save." Your code will always stay clean and consistent.
- **Linting**: Pre-configured `stylelint` and `eslint` (via `@wordpress/scripts`) catch errors early and enforce professional standards.
- **Component-Driven**: The SCSS structure encourages breaking styles into small, reusable components (buttons, cards, etc.), which mirrors the logic of WordPress block development.

## Commands

Building or starting a project **requires** the landing page folder name.

- **Start Development (Watch Mode)**:
  ```bash
  npm run start -- --env lp=your-page-name
  ```

- **Build for Production**:
  ```bash
  npm run build -- --env lp=your-page-name
  ```

- **Formatting & Linting**:
  ```bash
  npm run format    # Format all files in the project
  npm run lint:js   # Lint all JS files
  npm run lint:css  # Lint all SCSS files
  ```

## Usage Notes

- **HTML/WP-TEMPLATE/ANY PAGE**: Edit your page and assign the related CSS/JS from the `/dist` folder:
  - Use `css/style.min.css` on all pages (common styles)
  - Use `css/single.min.css` on single post/page templates
  - Use `css/archive.min.css` on archive pages
  - Use `css/editor-style.min.css` in WordPress editor
- **SCSS/JS**: Source files are located in the `assets/` subfolder of your page.
- **SCSS Entry Points**: Create the SCSS entry files (`common.scss`, `single.scss`, `archive.scss`, `editor-style.scss`) as needed. The build system will only compile files that exist.
- **Adding a New Page**: Simply create a new folder inside `src/` following the existing structure, and run the commands using your new folder name as the `lp` value.
- **Errors**: If you forget to provide the `lp` name, the compiler will stop and remind you of the correct usage.
