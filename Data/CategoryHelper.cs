using Microsoft.EntityFrameworkCore;

namespace SkillSwapHub.Data;

public static class CategoryHelper
{
    // Counts how many listings are in each category.
    public static async Task<Dictionary<string, int>> GetCategoryCounts(ApplicationDbContext db)
    {
        List<string?> allCategories = await db.SkillListings.Select(s => s.Category).ToListAsync();

        Dictionary<string, int> counts = new Dictionary<string, int>(StringComparer.OrdinalIgnoreCase);

        foreach (string? category in allCategories)
        {
            if (string.IsNullOrWhiteSpace(category))
            {
                continue;
            }

            string name = category.Trim();

            if (counts.ContainsKey(name))
            {
                counts[name] = counts[name] + 1;
            }
            else
            {
                counts[name] = 1;
            }
        }

        return counts;
    }
}
