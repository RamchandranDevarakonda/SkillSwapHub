using Microsoft.AspNetCore.Identity;
using System.ComponentModel.DataAnnotations;

namespace SkillSwapHub.Models;

public class AppUser : IdentityUser
{
    [Required, StringLength(70)]
    public string DisplayName { get; set; } = "";
    [StringLength(500)]
    public string? Bio { get; set; }
    [StringLength(120)]
    public string? Location { get; set; }
    public DateTime JoinedAt { get; set; } = DateTime.UtcNow;
    public ICollection<SkillListing> SkillListings { get; set; } = new List<SkillListing>();
}
