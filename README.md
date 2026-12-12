# ognjendrazic.com

Source for my personal portfolio site at <https://ognjendrazic.com>, built as an ASP.NET Core MVC app on .NET 10.

```sh
dotnet run
```

| Path | What it is |
| --- | --- |
| `appsettings.json` | site content in the `Profile` section (bio, featured BlackBox project, selected projects, work history, and links) |
| `Controllers/HomeController.cs` | home page, status pages, and error handling |
| `Models/` | `Profile` (bound from config via options) and `ErrorViewModel` |
| `Views/Shared/_Layout.cshtml` | page shell, sticky header with dark/light theme toggle, and footer |
| `Views/Home/` | `Index.cshtml` (portfolio sections), `_BlackBoxDevice.cshtml` (BlackBox display preview), and `Status.cshtml` |
| `wwwroot/` | dark/light styles (`css/site.css`), scripts (`js/theme.js`, `js/navigation.js`, `js/projects.js`), images, and downloadable CV |
| `deploy/` | Docker Compose and Caddy configuration for hosting |

## Browser checks

With the .NET 10 SDK and Node.js 24 installed, run from the repo root:

```sh
dotnet build
npm --prefix .github/browser-tests ci
cd .github/browser-tests
npx playwright install chromium
npm test
```

On Linux, add `--with-deps` to the browser install command if Chromium’s OS dependencies are missing. The tests start the built app on loopback. They do not require a deployed site, external accounts, or production credentials.
