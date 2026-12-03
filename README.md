# SkillSwap Hub 2.0

ASP.NET Core MVC application using .NET 8, SQL Server, Entity Framework Core and ASP.NET Core Identity.

## Included
- Registration, login, logout and role-based authorization
- Member dashboard
- Skill listing CRUD with ownership checks
- Skill search and type filtering
- Incoming/outgoing exchange requests with accept/reject
- Admin dashboard
- Professional responsive UI (top navigation, light/dark theme, animated landing page)
- Explore page with instant search, type/category/level filters, sorting, grid/list view, saved skills and request dialog
- Dashboard with stats, activity feed, request-status donut, trending categories and onboarding checklist
- Command palette (Ctrl/Cmd+K, or `/` to search), toast notifications, live listing preview, password strength meter
- Optional demo content: set `"SeedDemoData": false` in `appsettings.json` to disable (seeds only when there are no listings)

## Requirements
- Visual Studio 2022 with the ASP.NET and web development workload
- .NET 8 SDK
- SQL Server LocalDB (installed with the SQL Server Express LocalDB component) or a SQL Server instance

## Open in Visual Studio
1. Extract the ZIP to a normal folder (do not run from inside the ZIP).
2. Open `SkillSwapHub.csproj` in Visual Studio.
3. In Visual Studio, open Tools > NuGet Package Manager > Package Manager Console and run `dotnet restore` in the terminal, or use Build > Restore NuGet Packages.
4. Ensure LocalDB is installed. The default connection string uses `(localdb)\MSSQLLocalDB`.
5. Press Ctrl+F5. The app creates the `SkillSwapHubDb` database and Identity tables on first run.
6. Register a normal member account.

## Admin demo account
- Email: `admin@skillswaphub.local`
- Password: `ChangeMe123!`

**Change the seed admin password before using this outside a local demo.** For local development, edit the `SeedAdmin` values in `appsettings.json` before the first run. If the admin user already exists, changing appsettings alone does not reset that user's password.

## Use a different SQL Server
Change `ConnectionStrings:DefaultConnection` in `appsettings.json`. Example:
`Server=YOUR_SERVER;Database=SkillSwapHubDb;Trusted_Connection=True;TrustServerCertificate=True`

## Important database note
This version uses `EnsureCreated()` to make first-run setup easy for a student project. It does not apply EF Core migrations. If you later change model classes after the database has already been created, use migrations or delete the local demo database after backing up any data.

## Security / production notes
This is an educational starter application, not production-ready. Configure a strong unique admin password, HTTPS, secure secrets management, email confirmation, password reset, rate limiting, logging, and privacy controls before deployment. Admin dashboard currently provides read-only aggregate/member overview; it does not include destructive user management.
