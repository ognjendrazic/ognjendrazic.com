namespace OgnjenDrazic.Web.Models;

// Bound from the "Profile" section of appsettings.json (options pattern),
// so the site's text can be changed without touching code.
public class Profile
{
    public const string SectionName = "Profile";

    public string Name { get; set; } = "";
    public string Role { get; set; } = "";
    public string Location { get; set; } = "";
    public string Description { get; set; } = "";
    public string Intro { get; set; } = "";
    public string About { get; set; } = "";
    public List<ProfileProject> Projects { get; set; } = [];
    public List<string> Stack { get; set; } = [];
    public List<string> Interests { get; set; } = [];
    public List<ProfileLink> Links { get; set; } = [];
}

public class ProfileLink
{
    public string Label { get; set; } = "";
    public string Url { get; set; } = "";
}

public class ProfileProject
{
    public string Name { get; set; } = "";
    public string Category { get; set; } = "";
    public string Description { get; set; } = "";
    public string Url { get; set; } = "";
    public List<string> Tags { get; set; } = [];
}
