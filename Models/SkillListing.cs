using System.ComponentModel.DataAnnotations;

namespace SkillSwapHub.Models;

public class SkillListing
{
    public int Id { get; set; }

    [Required, StringLength(100)]
    public string SkillName { get; set; } = "";

    [Required, StringLength(30)]
    public string Type { get; set; } = "Can Teach";

    [Required, StringLength(1000)]
    public string Description { get; set; } = "";

    [StringLength(100)]
    public string? Level { get; set; }

    [StringLength(120)]
    public string? Category { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public string OwnerId { get; set; } = "";
    public AppUser? Owner { get; set; }
}
