namespace OgnjenDrazic.Web.Models;

public record HomeViewModel(Profile Profile, IReadOnlyList<LogLine> BootLog);
