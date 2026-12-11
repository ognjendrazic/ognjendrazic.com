using System.Diagnostics;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Options;
using OgnjenDrazic.Web.Models;

namespace OgnjenDrazic.Web.Controllers;

public class HomeController(IOptions<Profile> profileOptions) : Controller
{
    private readonly Profile profile = profileOptions.Value;

    public IActionResult Index()
    {
        // The default MVC route also exposes this page at /Home and /Home/Index.
        if (Request.Path.HasValue && Request.Path != "/")
        {
            return RedirectPermanent(Url.Content("~/"));
        }

        return View(profile);
    }

    // Program.cs re-executes requests that end in an error status (e.g. 404) here,
    // so they get a page in the site's own style.
    [Route("status/{statusCode:int}")]
    public IActionResult Status(int statusCode)
    {
        return View(statusCode);
    }

    [ResponseCache(Duration = 0, Location = ResponseCacheLocation.None, NoStore = true)]
    public IActionResult Error()
    {
        return View(new ErrorViewModel { RequestId = Activity.Current?.Id ?? HttpContext.TraceIdentifier });
    }
}
