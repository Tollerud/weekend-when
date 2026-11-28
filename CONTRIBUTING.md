# Contributing

Thanks for wanting to help. This is a small hobby project, so keep changes focused.

## Before you start

- For anything bigger than a fix, open an issue first so we can agree on the idea.
- Bugs: say what you saw, what you expected, your browser, and the day and time (the app behaves differently on each weekday).

## Making a change

1. Fork the repo and branch from `main`. Name the branch `<type>/<short-description>`, for example `fix/friday-countdown` or `feat/swedish-holidays`.
2. `npm install`, then `npm run dev`. Copy `.env.example` to `.env.local` only if you work on the bar finder.
3. Keep the style you find:
   - UI uses the Tollerud Theme components in `src/components/ui` and the theme tokens (`bg-card`, `text-muted-foreground`, `text-primary-text`). Please don't add hard-coded colours or another UI kit.
   - Time logic belongs in `src/services/timeEngine.ts` and should come with a test.
   - New text needs a key in all six files in `src/locales/`. Write `no.ts` first; it defines the type.
4. Run the same checks as CI:

   ```bash
   npm run lint
   npm test
   npm run build
   ```

5. Open a pull request. Use a title like `countdown: show days when the weekend is far away` (lowercase after the colon, no trailing period) and explain why in the description. Add a screenshot for visual changes, on desktop and phone.

## Commit messages

`<scope>: <imperative summary>`, at most 72 characters, and a body that says why.

## License

By contributing you agree that your contribution is released under the [MIT License](LICENSE).
