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
    public FeaturedProject Featured { get; set; } = new();
    public List<ProfileProject> Projects { get; set; } = [];
    public List<ProfileJob> WorkHistory { get; set; } = [];
    public List<ProfileLink> Links { get; set; } = [];
}

// The main project, shown in the hero and in its own section.
public class FeaturedProject
{
    public string Name { get; set; } = "";
    public string Category { get; set; } = "";
    public string Tagline { get; set; } = "";
    public string Summary { get; set; } = "";
    public string Note { get; set; } = "";
    public List<string> Highlights { get; set; } = [];
    public List<FeaturedStep> Steps { get; set; } = [];
    public List<FeaturedLogEntry> SerialLog { get; set; } = [];
    public List<string> Tags { get; set; } = [];
}

public class FeaturedStep
{
    public string Title { get; set; } = "";
    public string Detail { get; set; } = "";
}

public class FeaturedLogEntry
{
    public string Level { get; set; } = "inf";
    public string Label { get; set; } = "";
    public string Value { get; set; } = "";
    public bool IsQuoted { get; set; }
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
