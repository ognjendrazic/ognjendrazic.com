# ognjendrazic.com

Source for my personal site, as an ASP.NET Core MVC app (.NET 10).

```sh
dotnet run
```

| Path | What it is |
| --- | --- |
| `appsettings.json` | the site's content, including the hero tool badges, in the `Profile` section |
| `Controllers/HomeController.cs` | home page, status pages and error handling |
| `Models/` | `Profile` (bound from config), view models |
| `Views/Shared/_Layout.cshtml` | header, footer and page shell |
| `Views/Home/Index.cshtml` | portfolio homepage, selected projects, and tool badges |
| `wwwroot/` | responsive styles |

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

## Tool artwork

- C, C++, JavaScript, TypeScript, React, and the Tux rendering are from [Simple Icons](https://github.com/simple-icons/simple-icons) ([asset terms](https://github.com/simple-icons/simple-icons/blob/develop/DISCLAIMER.md)). Tux is by Larry Ewing, created with GIMP.
- The .NET logo is from the [.NET brand repository](https://github.com/dotnet/brand), Python from the [Python Software Foundation](https://www.python.org/community/logos/), and Zephyr from the [Zephyr Project](https://zephyrproject.org/branding/). Zephyr® is a trademark of The Linux Foundation; its logo links to the official project.
- Docker is identified by name. The marks identify technologies used; they do not imply affiliation or endorsement.
