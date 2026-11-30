# angular-oxfmt-playground

An Angular CLI project that switches its formatter from Prettier to [oxfmt](https://oxc.rs/docs/guide/usage/formatter).
Since oxfmt 0.81.0, Angular templates are formatted by oxfmt's native HTML formatter.

## Migration steps

Each step is one commit, so `git log` reads as a how-to.

1. `ng new` (Angular CLI 22.3). The generated project ships Prettier with this `.prettierrc`:

   ```json
   {
     "printWidth": 100,
     "singleQuote": true,
     "overrides": [{ "files": "*.html", "options": { "parser": "angular" } }]
   }
   ```

2. Add a task board in `src/app/tasks/` that uses a wide range of template syntax, formatted with Prettier.
   `task-list` and `task-detail` use external templates (`templateUrl`); `task-filter` and `task-summary` use inline templates (`template`).
3. Replace Prettier with oxfmt:

   ```sh
   npm i -D oxfmt
   npx oxfmt --migrate=prettier
   npm uninstall prettier
   rm .prettierrc
   npm pkg set scripts.format="oxfmt" scripts.format:check="oxfmt --check"
   ```

   `--migrate=prettier` turns the `parser: angular` override into `associations`:

   ```json
   "associations": [{ "files": ["*.html"], "language": "angular-html" }]
   ```

4. Run `npm run format`. Only `.oxfmtrc.json` changes; every template and component keeps the output Prettier gave.
5. Use oxfmt in VS Code (`.vscode/`) and run `npm run format:check` in CI (`.github/workflows/ci.yml`).
6. Narrow the association to the templates. Every `.html` under `src/app` is an Angular template, and `src/index.html` is not:

   ```json
   "associations": [{ "files": ["src/app/**/*.html"], "language": "angular-html" }]
   ```

## Why `associations` matters

oxfmt detects Angular templates only by the name `*.component.html`.
Angular CLI 20 and later names templates `task-list.html`, so without `associations` oxfmt formats them as plain HTML:
control flow blocks and `{{ }}` are left as written.
Starting from `oxfmt --init` instead of `--migrate=prettier` does not add `associations`.

## Options

Each `options/*` branch changes one option in `.oxfmtrc.json` and reformats the project.
Compare a branch with `adopt-oxfmt` to see what the option does to the templates.

## Commands

```sh
npm start              # dev server
npm run format         # format with oxfmt
npm run format:check   # check formatting
npm run build
npm test
```
