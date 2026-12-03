using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SkillSwapHub.Data;
using SkillSwapHub.Models;

namespace SkillSwapHub.Controllers;

[Authorize]
public class DashboardController : Controller
{
    private readonly ApplicationDbContext _db;
    private readonly UserManager<AppUser> _users;

    public DashboardController(ApplicationDbContext db, UserManager<AppUser> users)
    {
        _db = db;
        _users = users;
    }

    public async Task<IActionResult> Index()
    {
        string userId = _users.GetUserId(User);

        ViewBag.MyListings = await _db.SkillListings.CountAsync(s => s.OwnerId == userId);
        ViewBag.Pending = await _db.ExchangeRequests.CountAsync(r => r.ReceiverId == userId && r.Status == "Pending");
        ViewBag.Sent = await _db.ExchangeRequests.CountAsync(r => r.SenderId == userId);

        // Requests where the user is either the sender or the receiver
        ViewBag.Accepted = await _db.ExchangeRequests.CountAsync(r => (r.SenderId == userId || r.ReceiverId == userId) && r.Status == "Accepted");
        ViewBag.Declined = await _db.ExchangeRequests.CountAsync(r => (r.SenderId == userId || r.ReceiverId == userId) && r.Status == "Rejected");
        ViewBag.AllPending = await _db.ExchangeRequests.CountAsync(r => (r.SenderId == userId || r.ReceiverId == userId) && r.Status == "Pending");

        ViewBag.Recent = await _db.SkillListings
            .Include(s => s.Owner)
            .OrderByDescending(s => s.CreatedAt)
            .Take(6)
            .ToListAsync();

        ViewBag.Activity = await _db.ExchangeRequests
            .Include(r => r.SkillListing)
            .Include(r => r.Sender)
            .Include(r => r.Receiver)
            .Where(r => r.SenderId == userId || r.ReceiverId == userId)
            .OrderByDescending(r => r.CreatedAt)
            .Take(5)
            .ToListAsync();

        ViewBag.CategoryCounts = await CategoryHelper.GetCategoryCounts(_db);
        ViewBag.UserId = userId;

        return View();
    }
}
