# angular-oxfmt-playground

An Angular CLI project that switches its formatter from Prettier to [oxfmt](https://oxc.rs/docs/guide/usage/formatter).
Since oxfmt 0.81.0, Angular templates are formatted by oxfmt's native HTML formatter.

## Migrate your project with an agent

The [`migrate-angular-oxfmt`](https://github.com/lacolaco/skills/blob/main/skills/angular/migrate-angular-oxfmt/SKILL.md) skill runs steps 6 to 9 below on your workspace.
Install it into your project:

```bash
npx skills add lacolaco/skills --skill migrate-angular-oxfmt
```

Then ask your agent to migrate to oxfmt, or type `/migrate-angular-oxfmt` in Claude Code.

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

2. Run `npx prettier --write .`: some generated files are not formatted as `ng new` writes them.
3. Add Tailwind CSS with `ng add tailwindcss` and sort its classes with `prettier-plugin-tailwindcss`.
4. Add `@angular/localize` with `ng add @angular/localize` (ICU expressions need `$localize`).
5. Add a task board in `src/app/tasks/`, styled with Tailwind utility classes and formatted with Prettier.
   Its features use every template syntax form in the Angular docs, in external templates (`templateUrl`) and inline templates (`template`), including Tailwind class lists in `[class]` bindings.
   `npm run check:syntax` lists each form with the first place it appears and fails when one is missing.
   The `hydrate` triggers of `@defer` need server-side rendering; this client-rendered app only shows them, and the browser console logs NG0508.
   Deprecated directives (`*ngIf`, `*ngFor`, `*ngSwitch`, `NgClass`, `NgStyle`) and `@angular/animations` are left out.
6. Replace Prettier with oxfmt:

   ```sh
   npm i -D oxfmt
   npx oxfmt --migrate=prettier
   npm uninstall prettier prettier-plugin-tailwindcss
   rm .prettierrc
   npm pkg set scripts.format="oxfmt" scripts.format:check="oxfmt --check"
   ```

   `--migrate=prettier` turns the `parser: angular` override into `associations` and the Tailwind plugin into `sortTailwindcss`:

   ```json
   "sortTailwindcss": {},
   "associations": [{ "files": ["*.html"], "language": "angular-html" }]
   ```

7. Run `npm run format`. One template changes: in `task-detail.html`, a `@defer` with several triggers and an options object breaks differently ([oxc-project/oxc#30604](https://github.com/oxc-project/oxc/issues/30604)). Tailwind classes keep the order the Prettier plugin gave.
8. Use oxfmt as the VS Code formatter (`.vscode/`).
9. Narrow the association to the templates. Every `.html` under `src/app` is an Angular template, and `src/index.html` is not:

   ```json
   "associations": [{ "files": ["src/app/**/*.html"], "language": "angular-html" }]
   ```

## Why `associations` matters

oxfmt detects Angular templates only by the name `*.component.html`.
Angular CLI 20 and later names templates `task-list.html`, so without `associations` oxfmt formats them as plain HTML:
it wraps `@let` declarations and control flow blocks as text (`task-summary.html` joins its `@let` lines),
and fails on binding names that are not HTML attribute names (`[class.bg-red-500/10]` in `task-list.html`).
Starting from `oxfmt --init` instead of `--migrate=prettier` does not add `associations`.

## Prettier rewrites prefix `++` and `--`

Prettier 3.10 prints `(click)="++hours"` as `(click)="(+(+hours))"`, which no longer increments.
`src/app/tasks/task-plan.html` keeps those two handlers under `prettier-ignore`; oxfmt prints them as written.

## Options

Each `options/*` branch changes one option in `.oxfmtrc.json` and reformats the project.
Compare a branch with `main` to see what the option does to the templates.
`htmlWhitespaceSensitivity: "strict"` changes no template in this project.

## Commands

```sh
npm start              # dev server
npm run format         # format with oxfmt
npm run format:check   # check formatting
npm run check:syntax   # check that the templates use every syntax form
npm run build
npm test
```
