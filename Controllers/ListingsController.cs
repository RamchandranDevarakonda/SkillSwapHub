using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SkillSwapHub.Data;
using SkillSwapHub.Models;

namespace SkillSwapHub.Controllers;

[Authorize]
public class ListingsController : Controller
{
    private readonly ApplicationDbContext _db;
    private readonly UserManager<AppUser> _users;
    public ListingsController(ApplicationDbContext db, UserManager<AppUser> users) { _db = db; _users = users; }

    [AllowAnonymous]
    public async Task<IActionResult> Index(string? q, string? type, string? category)
    {
        // The page filters and sorts the list in the browser (site.js),
        // so here we just load all the listings.
        var items = await _db.SkillListings
            .Include(s => s.Owner)
            .OrderByDescending(s => s.CreatedAt)
            .Take(500)
            .ToListAsync();

        ViewBag.Query = q;
        ViewBag.Type = type;
        ViewBag.CategoryCounts = await CategoryHelper.GetCategoryCounts(_db);

        return View(items);
    }

    [HttpGet]
    public IActionResult Create() => View(new SkillListing());

    [HttpPost, ValidateAntiForgeryToken]
    public async Task<IActionResult> Create(SkillListing model)
    {
        ModelState.Remove(nameof(model.OwnerId));
        ModelState.Remove(nameof(model.Owner));
        if (!ModelState.IsValid) return View(model);
        model.OwnerId = _users.GetUserId(User)!;
        model.CreatedAt = DateTime.UtcNow;
        _db.SkillListings.Add(model);
        await _db.SaveChangesAsync();
        TempData["Success"] = "Your skill listing has been published.";
        return RedirectToAction(nameof(Index));
    }

    [HttpGet]
    public async Task<IActionResult> Edit(int id)
    {
        var item = await _db.SkillListings.FindAsync(id);
        if (item == null) return NotFound();
        if (item.OwnerId != _users.GetUserId(User) && !User.IsInRole("Admin")) return Forbid();
        return View(item);
    }

    [HttpPost, ValidateAntiForgeryToken]
    public async Task<IActionResult> Edit(int id, SkillListing model)
    {
        if (id != model.Id) return BadRequest();
        var item = await _db.SkillListings.FindAsync(id);
        if (item == null) return NotFound();
        if (item.OwnerId != _users.GetUserId(User) && !User.IsInRole("Admin")) return Forbid();
        ModelState.Remove(nameof(model.OwnerId));
        ModelState.Remove(nameof(model.Owner));
        if (!ModelState.IsValid) return View(model);
        item.SkillName = model.SkillName;
        item.Type = model.Type;
        item.Description = model.Description;
        item.Level = model.Level;
        item.Category = model.Category;
        await _db.SaveChangesAsync();
        return RedirectToAction(nameof(Index));
    }

    [HttpPost, ValidateAntiForgeryToken]
    public async Task<IActionResult> Delete(int id)
    {
        var item = await _db.SkillListings.FindAsync(id);
        if (item == null) return NotFound();
        if (item.OwnerId != _users.GetUserId(User) && !User.IsInRole("Admin")) return Forbid();
        _db.SkillListings.Remove(item);
        await _db.SaveChangesAsync();
        TempData["Success"] = "Listing deleted.";
        return RedirectToAction(nameof(Index));
    }
}
