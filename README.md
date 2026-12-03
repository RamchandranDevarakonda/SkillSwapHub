# SkillSwap Hub

A community web app where people trade what they know for what they want to learn. Members list skills they can teach or want to learn, browse what others offer, and send exchange requests that can be accepted or declined.

Built with **ASP.NET Core MVC (.NET 8)**, **Entity Framework Core**, **SQL Server** and **ASP.NET Core Identity**.

## Features

**For members**
- Register, sign in and sign out, with role-based access (Member and Admin)
- Landing page with animated hero, live community stats, categories, FAQ and example swaps
- Explore page: instant search, filters by type, category and level, sorting, grid or list view, "load more"
- Save skills for later (kept in the browser) and copy a shareable link to any search
- Create, edit and delete your own listings, with a live preview and character counter
- Send an exchange request with a short message; accept or decline requests you receive
- Dashboard with stats, recent activity, request-status chart, trending categories and a getting-started checklist

**Interface**
- Responsive layout that works on phones, tablets and desktops
- Light and dark theme (remembers your choice)
- Quick search and navigation palette (`Ctrl+K`, or `/` on the Explore page)
- Toast notifications, delete confirmation dialog, loading state on buttons
- Password show/hide button and strength meter

**For admins**
- Overview of members, listings and requests
- Request-outcome chart, teach-versus-learn split and top categories
- Filterable member table

## Tech stack

| Area | Technology |
|---|---|
| Backend | C#, ASP.NET Core MVC on .NET 8 |
| Data | Entity Framework Core 8, SQL Server (LocalDB by default) |
| Authentication | ASP.NET Core Identity, cookie authentication, roles |
| Views | Razor (`.cshtml`), tag helpers, partial views |
| Styling | Plain CSS with CSS variables (no framework) |
| Scripting | Plain JavaScript (no framework or jQuery) |
| Icons and fonts | Inline SVG icon sprite, Google Fonts (Manrope, DM Sans) |

## Project structure

```
SkillSwapHub/
├── Controllers/     Home, Account, Dashboard, Listings, Requests, Admin
├── Models/          AppUser, SkillListing, ExchangeRequest
├── ViewModels/      Login and register view models
├── Data/            ApplicationDbContext, CategoryHelper, DemoDataSeeder
├── Views/           Razor views and shared layout, icons and listing card
├── wwwroot/
│   ├── css/site.css
│   └── js/          site.js, explore.js, forms.js, dashboard.js, palette.js
├── Program.cs       Startup, services, database and admin seeding
└── appsettings.json Connection string and seed settings
```

## Getting started

### Requirements
- Visual Studio 2022 with the **ASP.NET and web development** workload
- .NET 8 SDK
- SQL Server LocalDB (installed with Visual Studio) or any SQL Server instance

### Run it
1. Clone the repository, or download it and extract the files to a normal folder.
2. Open `SkillSwapHub.csproj` in Visual Studio.
3. Restore packages (Build, then Restore NuGet Packages).
4. Press `Ctrl+F5`. On first run the app creates the `SkillSwapHubDb` database, the Identity tables, the admin account and sample content.
5. Register a member account, or sign in as the admin (see below).

From the command line you can also run `dotnet run` inside the project folder.

### Admin account
The first run creates an admin from the `SeedAdmin` section of `appsettings.json`:

- Email: `admin@skillswaphub.local`
- Password: `ChangeMe123!`

**Change these values before the first run, and never keep the default password on a public or deployed site.** Changing `appsettings.json` later does not reset an admin that already exists.

### Sample data
On an empty database the app adds 12 sample skills and 6 demo members (the demo members have no password, so nobody can sign in as them). Turn this off with:

```json
"SeedDemoData": false
```

### Use a different SQL Server
Edit `ConnectionStrings:DefaultConnection` in `appsettings.json`, for example:

```
Server=YOUR_SERVER;Database=SkillSwapHubDb;Trusted_Connection=True;TrustServerCertificate=True
```

## Notes
- The database is created with `EnsureCreated()` for easy setup. It does not use EF Core migrations, so if you change the models after the database exists, delete the local database or add migrations.
- This is a learning project, not production-ready. Before deploying, add a strong admin password, HTTPS, secure secrets (User Secrets or environment variables), email confirmation, password reset and rate limiting.

## Roadmap ideas
- User profile pages
- Ratings and reviews after a completed swap
- In-app messaging between matched members
- Email notifications for new requests
