using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SkillSwapHub.Data;
using SkillSwapHub.Models;

namespace SkillSwapHub.Controllers;

[Authorize(Roles = "Admin")]
public class AdminController : Controller
{
    private readonly ApplicationDbContext _db;
    private readonly UserManager<AppUser> _users;

    public AdminController(ApplicationDbContext db, UserManager<AppUser> users)
    {
        _db = db;
        _users = users;
    }

    public async Task<IActionResult> Index()
    {
        ViewBag.Users = await _users.Users.CountAsync();
        ViewBag.Listings = await _db.SkillListings.CountAsync();
        ViewBag.Requests = await _db.ExchangeRequests.CountAsync();
        ViewBag.Pending = await _db.ExchangeRequests.CountAsync(r => r.Status == "Pending");
        ViewBag.Accepted = await _db.ExchangeRequests.CountAsync(r => r.Status == "Accepted");
        ViewBag.Rejected = await _db.ExchangeRequests.CountAsync(r => r.Status == "Rejected");
        ViewBag.Teach = await _db.SkillListings.CountAsync(s => s.Type == "Can Teach");
        ViewBag.Learn = await _db.SkillListings.CountAsync(s => s.Type == "Wants to Learn");
        ViewBag.CategoryCounts = await CategoryHelper.GetCategoryCounts(_db);

        ViewBag.RecentUsers = await _users.Users
            .OrderByDescending(u => u.JoinedAt)
            .Take(25)
            .ToListAsync();

        return View();
    }
}
