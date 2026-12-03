using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using SkillSwapHub.Models;

namespace SkillSwapHub.Data;

/// <summary>Seeds sample members and listings on a fresh database so the UI isn't empty.</summary>
public static class DemoDataSeeder
{
    private class DemoMember
    {
        public string Name { get; set; } = "";
        public string Email { get; set; } = "";
        public string Location { get; set; } = "";
    }

    private class DemoListing
    {
        public int Owner { get; set; }
        public string Name { get; set; } = "";
        public string Type { get; set; } = "";
        public string Category { get; set; } = "";
        public string Level { get; set; } = "";
        public string Desc { get; set; } = "";
    }

    private static DemoMember M(string name, string email, string location)
        => new DemoMember { Name = name, Email = email, Location = location };

    private static DemoListing L(int owner, string name, string type, string category, string level, string desc)
        => new DemoListing { Owner = owner, Name = name, Type = type, Category = category, Level = level, Desc = desc };

    public static async Task SeedAsync(ApplicationDbContext db, UserManager<AppUser> userManager)
    {
        if (await db.SkillListings.AnyAsync()) return;

        var members = new List<DemoMember>
        {
            M("Priya Sharma", "priya@demo.skillswaphub.local", "Bengaluru"),
            M("Dev Patel", "dev@demo.skillswaphub.local", "Mumbai"),
            M("Lucia Gomez", "lucia@demo.skillswaphub.local", "Madrid"),
            M("Tom Becker", "tom@demo.skillswaphub.local", "Berlin"),
            M("Nisha Rao", "nisha@demo.skillswaphub.local", "Hyderabad"),
            M("Omar Haddad", "omar@demo.skillswaphub.local", "Dubai")
        };

        var owners = new List<AppUser>();
        var joined = DateTime.UtcNow.AddDays(-30);
        foreach (var member in members)
        {
            var user = await userManager.FindByEmailAsync(member.Email);
            if (user == null)
            {
                // Demo members have no password, so nobody can sign in as them.
                user = new AppUser
                {
                    UserName = member.Email,
                    Email = member.Email,
                    DisplayName = member.Name,
                    Location = member.Location,
                    EmailConfirmed = true,
                    JoinedAt = joined
                };
                joined = joined.AddDays(4);
                var created = await userManager.CreateAsync(user);
                if (!created.Succeeded) return;
                await userManager.AddToRoleAsync(user, "Member");
            }
            owners.Add(user);
        }

        var listings = new List<DemoListing>
        {
            L(0, "UI/UX Design with Figma", "Can Teach", "Design", "Intermediate", "Learn to turn a rough idea into a clickable prototype: wireframes, components, auto-layout and handing off to developers."),
            L(1, "Python for beginners", "Wants to Learn", "Technology", "Beginner", "I work in finance and want to automate spreadsheets. Looking for someone patient to walk me through the basics."),
            L(2, "Conversational Spanish", "Can Teach", "Languages", "Beginner", "Native speaker offering relaxed weekly conversation practice. We will cover travel phrases, pronunciation and everyday small talk."),
            L(3, "Acoustic guitar", "Can Teach", "Music", "Beginner", "From your first chords to strumming patterns. Bring any guitar and a song you love - we will play it by the end of the session."),
            L(4, "Sourdough and baking", "Can Teach", "Cooking", "Intermediate", "Starter care, hydration, shaping and scoring. I will share my schedule so fresh bread fits into a busy week."),
            L(5, "Food photography", "Can Teach", "Creative", "Advanced", "Natural-light setups, styling and editing on a phone or camera - make your dishes look as good as they taste."),
            L(0, "Public speaking", "Wants to Learn", "Business", "Beginner", "I have a conference talk coming up and would love feedback on structure, delivery and calming the nerves."),
            L(1, "Advanced Excel and dashboards", "Can Teach", "Business", "Advanced", "Power Query, pivot tables, dynamic arrays and clean dashboards that your manager will actually read."),
            L(2, "Learn the piano", "Wants to Learn", "Music", "Beginner", "Total beginner with a keyboard at home. Hoping to learn to read music and play simple pieces."),
            L(3, "German for travellers", "Can Teach", "Languages", "Beginner", "Essential German for trips: ordering food, directions, polite phrases - plus a few Berlin insider tips."),
            L(4, "Morning yoga flow", "Can Teach", "Wellness", "Beginner", "Gentle 30-minute flows for stiff shoulders and desk-bound backs. Suitable for all levels."),
            L(5, "Video editing basics", "Wants to Learn", "Creative", "Beginner", "Want to cut short videos for social media. Interested in pacing, captions and simple colour correction.")
        };

        var stamp = DateTime.UtcNow.AddHours(-2);
        foreach (var item in listings)
        {
            db.SkillListings.Add(new SkillListing
            {
                SkillName = item.Name,
                Type = item.Type,
                Category = item.Category,
                Level = item.Level,
                Description = item.Desc,
                OwnerId = owners[item.Owner].Id,
                CreatedAt = stamp
            });
            stamp = stamp.AddHours(-9);
        }
        await db.SaveChangesAsync();
    }
}
