# Living Things

An engineering and research registry for describing technical systems and components by their Living Things
properties: objects that sense their own condition, adapt, heal damage and pass experience on.

## Running it

Node.js 24 or newer. No packages to install.

```sh
npm start
```

Open http://127.0.0.1:4173. An empty database is created for you in `var/portal.sqlite`. One server serves both
the interface and the API from one address, and every client of that server works against the same SQLite file.

Tests: `npm test`.

## The Living House helper

An optional helper for house passports, in `house-model/`. The author builds the house as a graph of parts and
links, with no dimensions: body (following IFC and BOT), sensors and nerves, centres, DNA and Constitution,
networks and reserves, actuators and healing. For every load-bearing element the helper checks two loops —
continuous upkeep and one-off repair — and shows what is missing.

- In a passport whose area is "Buildings", the "Living house model" panel opens the helper in a frame. Only the
  owner can save: the model is attached to the passport as a `*.living-house.json` file. Everyone else sees it
  read-only.
- In the passport form, under the house project sections, a "Variant from the house model" appears. The author
  inserts it, adds to it, or writes their own. "Insert" never replaces text that is already there.
- On its own the helper opens at `/house-model/` and saves the model as a file on the author's computer.
- File format: `house-model/FORMAT.md`. The logic behind the interface (`graph.js`, `check.js`, `suggest.js`) is
  covered by tests.
- Scenarios, disasters and tests run on that graph are the next stage.

## Storage and access

- Registration creates an account in the database. Passwords are stored as scrypt hashes; sessions use an
  HttpOnly cookie.
- Drafts and closed passports are visible to the account that owns them. A published passport with public access
  is visible to every visitor. Editing and uploading are the owner's; comments can be left by signed-in users who
  can see the passport.
- Permissions are checked on the server and cover the catalog, comparison, related objects, attachments and
  version history. Public history shows the versions that were saved with public access and published status.
- Attachments live in the same database: up to 50 MiB per file and 250 MiB per passport. On upload you can state
  the file category and the revision. DWG, DXF and IFC models can be downloaded; PNG, JPEG and WebP images can be
  shown in the passport. External links must use HTTP or HTTPS.
- The vocabularies of areas, types, levels, stages and relations are in `taxonomy.js`. For a new area, add its
  name, description, fields and, if needed, links to tools.

## Deployment

For shared access you need a host with Node.js 24+, HTTPS and a persistent disk. Run one instance of the
application behind an HTTPS proxy. Process settings:

| Variable | Purpose |
| --- | --- |
| `HOST` | Listening address, `127.0.0.1` by default |
| `PORT` | Application port, `4173` by default |
| `LIVING_THINGS_ORIGIN` | The external HTTPS address with no trailing slash, for example `https://portal.example.org`. It turns on Secure for cookies and is used to check the origin of write requests. |
| `LIVING_THINGS_DB` | Path to the SQLite file on the persistent disk |
| `LIVING_THINGS_TRUST_PROXY` | `1` when the application runs behind an HTTPS proxy. Sign-in attempts are then counted against the client address from the last `X-Forwarded-For` entry instead of the proxy's. Do not turn it on without a proxy: the client can forge that header. |

Set up backups through SQLite's snapshot mechanism, or copy the database after stopping the process.

### The public site on GitHub Pages

The version at `https://portal.living-things.org/` (`https://evgeniypusser.github.io/git-living-things/`
redirects there) uses Supabase Auth, the Data API and a private attachment bucket. The local server uses SQLite.
The public Supabase client is wired up in `supabase-backend.js`.

1. In the Supabase project, enable the Data API. The migration in `supabase/migrations/` creates the tables and
   the storage together with their access rules. With **Deploy to production** enabled for `main`, the GitHub
   integration applies the migration when the branch is pushed.
2. In **Authentication → URL Configuration** set **Site URL** to `https://portal.living-things.org/`. Add
   `https://portal.living-things.org/**` and `https://evgeniypusser.github.io/git-living-things/**` to the allowed
   redirects, so confirmation emails come back to the site.
3. Set up Supabase SMTP for the confirmation emails external users receive. Then check the registration form and a
   file upload from a separate test account on the public site.

The SQLite and Supabase stores are created independently. Moving existing local accounts and passports over would
need a separate import.

Local accounts are created immediately. Older prototype pages are kept in the repository; the new portal does not
import their demonstration records.

Links to software and papers sit in the subject sections they belong to. Material from neighbouring projects is
available when the portal is opened on `localhost` or `127.0.0.1`. To open the local copies of the manuscripts on
the Living Things concept and on morphogenesis, give the path to the `ARTICLE` archive folder in
`LIVING_THINGS_ARTICLE_DIR` when starting the server.

In every subject section the "See the example" link shows the path from passport and data source through to
procedure and result, and a CSV template can be downloaded there. When a new object is created from an example,
the portal fills in only the subject area, the type and the level.

## Language

The portal is English only. Nothing a visitor meets is in any other language: not the page language, not the tags
search engines and link previews read, and never the visitor's own browser language. `tests/no-russian-face.test.js`
fails if that changes.
