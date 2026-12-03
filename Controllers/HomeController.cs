using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SkillSwapHub.Data;

namespace SkillSwapHub.Controllers;

public class HomeController : Controller
{
    private readonly ApplicationDbContext _db;

    public HomeController(ApplicationDbContext db)
    {
        _db = db;
    }

    public async Task<IActionResult> Index()
    {
        // Logged in users go straight to their dashboard
        if (User.Identity != null && User.Identity.IsAuthenticated)
        {
            return RedirectToAction("Index", "Dashboard");
        }

        ViewBag.Members = await _db.Users.CountAsync();
        ViewBag.Listings = await _db.SkillListings.CountAsync();
        ViewBag.Teachers = await _db.SkillListings.CountAsync(s => s.Type == "Can Teach");
        ViewBag.Exchanges = await _db.ExchangeRequests.CountAsync(r => r.Status == "Accepted");

        ViewBag.Featured = await _db.SkillListings
            .Include(s => s.Owner)
            .OrderByDescending(s => s.CreatedAt)
            .Take(6)
            .ToListAsync();

        ViewBag.CategoryCounts = await CategoryHelper.GetCategoryCounts(_db);

        return View();
    }

    public IActionResult Error()
    {
        return View();
    }
}
