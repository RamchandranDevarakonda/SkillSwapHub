using System.ComponentModel.DataAnnotations;

namespace SkillSwapHub.Models;

public class ExchangeRequest
{
    public int Id { get; set; }
    public int SkillListingId { get; set; }
    public SkillListing? SkillListing { get; set; }
    [Required]
    public string SenderId { get; set; } = "";
    public AppUser? Sender { get; set; }
    [Required]
    public string ReceiverId { get; set; } = "";
    public AppUser? Receiver { get; set; }
    [StringLength(600)]
    public string? Message { get; set; }
    [Required, StringLength(20)]
    public string Status { get; set; } = "Pending";
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
