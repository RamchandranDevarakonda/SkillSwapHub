using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using SkillSwapHub.Models;

namespace SkillSwapHub.Data;

public class ApplicationDbContext : IdentityDbContext<AppUser>
{
    public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options) : base(options) { }

    public DbSet<SkillListing> SkillListings => Set<SkillListing>();
    public DbSet<ExchangeRequest> ExchangeRequests => Set<ExchangeRequest>();

    protected override void OnModelCreating(ModelBuilder builder)
    {
        base.OnModelCreating(builder);
        builder.Entity<SkillListing>()
            .HasOne(s => s.Owner).WithMany(u => u.SkillListings)
            .HasForeignKey(s => s.OwnerId).OnDelete(DeleteBehavior.Cascade);

        builder.Entity<ExchangeRequest>()
            .HasOne(r => r.SkillListing).WithMany()
            .HasForeignKey(r => r.SkillListingId).OnDelete(DeleteBehavior.Cascade);
        builder.Entity<ExchangeRequest>()
            .HasOne(r => r.Sender).WithMany()
            .HasForeignKey(r => r.SenderId).OnDelete(DeleteBehavior.Restrict);
        builder.Entity<ExchangeRequest>()
            .HasOne(r => r.Receiver).WithMany()
            .HasForeignKey(r => r.ReceiverId).OnDelete(DeleteBehavior.Restrict);
    }
}
