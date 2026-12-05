namespace OgnjenDrazic.Web.Models;

// Bound from the "Profile" section of appsettings.json (options pattern),
// so the site's text can be changed without touching code.
public class Profile
{
    public const string SectionName = "Profile";

    public string Name { get; set; } = "";
    public string Role { get; set; } = "";
    public string Location { get; set; } = "";
    public string SiteUrl { get; set; } = "https://ognjendrazic.com/";
    public string Description { get; set; } = "";
    public string Intro { get; set; } = "";
    public string About { get; set; } = "";
    public List<ProfileProject> Projects { get; set; } = [];
    public List<ProfileJob> WorkHistory { get; set; } = [];
    public List<ProfileTool> Tools { get; set; } = [];
    public List<ProfileLink> Links { get; set; } = [];
}

public class ProfileTool
{
    public string Name { get; set; } = "";
    public List<string> Icons { get; set; } = [];
    public string? Url { get; set; }
}

public class ProfileLink
{
    public string Label { get; set; } = "";
    public string Url { get; set; } = "";
}

public class ProfileProject
{
    public string Name { get; set; } = "";
    public string Slug { get; set; } = "";
    public string Category { get; set; } = "";
    public string Description { get; set; } = "";
    public string Url { get; set; } = "";
    public List<string> Tags { get; set; } = [];
}

public class ProfileJob
{
    public string Role { get; set; } = "";
    public string Employer { get; set; } = "";
    public string Badge { get; set; } = "";
    public string Location { get; set; } = "";
    public string Period { get; set; } = "";
    public bool IsCurrent { get; set; }
    public string Description { get; set; } = "";
}
