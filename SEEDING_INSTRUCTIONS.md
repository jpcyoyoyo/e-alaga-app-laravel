# Admin & Patient Users Setup

## Test Credentials

### Admin User
- **Email:** admin001@e-alaga.com
- **Password:** Admin123

### Patient Users (3)
1. **Maria Santos**
   - Email: maria.santos@example.com
   - Password: Patient123

2. **Juan Dela Cruz**
   - Email: juan.delacruz@example.com
   - Password: Patient123

3. **Ana Garcia**
   - Email: ana.garcia@example.com
   - Password: Patient123

## How to Seed the Database

Run the following command from your project root:

```bash
php artisan db:seed
```

Or to seed specific seeders:

```bash
php artisan db:seed --class=AdminSeeder
php artisan db:seed --class=PatientSeeder
```

## Admin Pages Access

After seeding and logging in as admin, you can access:
- Admin Dashboard: `/admin/dashboard`
- Account List: `/admin/accounts`

## Files Created

- `database/seeders/PatientSeeder.php` - Creates 3 patient users
- `database/seeders/AdminSeeder.php` - Creates 1 admin user (already existed)
- Updated `database/seeders/DatabaseSeeder.php` - Calls both seeders

## Notes

- All test users have email verified (email_verified_at is set)
- Patient users have bio data stored as JSON
- Admin middleware protects all `/admin/*` routes
- Non-admin users are redirected to `/patient/dashboard`
