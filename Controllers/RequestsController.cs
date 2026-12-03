using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SkillSwapHub.Data;
using SkillSwapHub.Models;

namespace SkillSwapHub.Controllers;

[Authorize]
public class RequestsController : Controller
{
    private readonly ApplicationDbContext _db;
    private readonly UserManager<AppUser> _users;
    public RequestsController(ApplicationDbContext db, UserManager<AppUser> users) { _db = db; _users = users; }

    [HttpPost, ValidateAntiForgeryToken]
    public async Task<IActionResult> Send(int listingId, string? message)
    {
        var senderId = _users.GetUserId(User)!;
        var listing = await _db.SkillListings.FindAsync(listingId);
        if (listing == null) return NotFound();
        if (listing.OwnerId == senderId) return BadRequest("You cannot request your own listing.");
        var exists = await _db.ExchangeRequests.AnyAsync(r => r.SkillListingId == listingId && r.SenderId == senderId && r.Status == "Pending");
        if (exists) { TempData["Error"] = "You already have a pending request for this listing."; return RedirectToAction("Index", "Listings"); }
        _db.ExchangeRequests.Add(new ExchangeRequest {
            SkillListingId = listingId, SenderId = senderId, ReceiverId = listing.OwnerId,
            Message = message, Status = "Pending", CreatedAt = DateTime.UtcNow
        });
        await _db.SaveChangesAsync();
        TempData["Success"] = "Exchange request sent.";
        return RedirectToAction(nameof(Mine));
    }

    public async Task<IActionResult> Mine()
    {
        var id = _users.GetUserId(User)!;
        ViewBag.Incoming = await _db.ExchangeRequests.Include(r => r.SkillListing).Include(r => r.Sender)
            .Where(r => r.ReceiverId == id).OrderByDescending(r => r.CreatedAt).ToListAsync();
        ViewBag.Outgoing = await _db.ExchangeRequests.Include(r => r.SkillListing).Include(r => r.Receiver)
            .Where(r => r.SenderId == id).OrderByDescending(r => r.CreatedAt).ToListAsync();
        return View();
    }

    [HttpPost, ValidateAntiForgeryToken]
    public async Task<IActionResult> Respond(int id, string decision)
    {
        var request = await _db.ExchangeRequests.FindAsync(id);
        if (request == null) return NotFound();
        if (request.ReceiverId != _users.GetUserId(User)) return Forbid();
        if (decision is not ("Accepted" or "Rejected")) return BadRequest();
        if (request.Status != "Pending") return BadRequest("This request has already been handled.");
        request.Status = decision;
        await _db.SaveChangesAsync();
        TempData["Success"] = $"Request {decision.ToLower()}.";
        return RedirectToAction(nameof(Mine));
    }
}
