<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- **Persistence.** Use the typed store in `src/lib/rifq/store.ts` for all data. Keep accessibility settings and local-account backups in `localStorage` under the `rifq_v1_` prefix. Shared places, reports, bookings, messages, tickets, forum posts, and reviews must keep using the existing Supabase auth, RLS, and Realtime paths.
- **Colours.** Use the botanical sage/forest tokens in `src/styles.css` for the light and dark themes. Preserve the explicit high-contrast and reduced-transparency overrides; do not introduce inline palette values or hard-coded blues in app components. Keep standard `backdrop-filter` only; the build adds vendor prefixes.
- **Navigation.** Service cards use same-tab app navigation at `/?view=<service>`. Keep query-based `view` and `place` URLs refreshable on static hosting; do not add `target="_blank"` for internal RIFQ navigation.
- **Product copy.** Never add commission, decree, RIFQ access-fee, preview-phase, MVP, or simulation claims. Use clear service prices and booking states. Seed place and partner records are examples, not verified real-world listings: retain a clear, friendly notice that they need confirmation rather than presenting them as verified.
- **Trust data.** Home counts and status history must be computed from stored/Supabase records. Do not invent user counts, verification events, contributors, reviews, or partner credentials.
