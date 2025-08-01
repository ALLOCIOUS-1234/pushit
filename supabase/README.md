# FixItHub Database Setup

This directory contains the database migrations and setup scripts for the FixItHub application.

## Prerequisites

1. Install the Supabase CLI:
   ```bash
   npm install -g supabase
   ```

2. Log in to your Supabase account:
   ```bash
   supabase login
   ```

## Setting Up the Database

1. **Link your local project to your Supabase project**:
   ```bash
   supabase link --project-ref your-project-ref
   ```
   (Replace `your-project-ref` with your actual Supabase project reference)

2. **Apply migrations**:
   ```bash
   supabase db push
   ```

## Database Schema

The database consists of the following tables:

1. **users** - Stores user information and authentication
2. **departments** - Stores department information
3. **reports** - Stores issue reports submitted by users
4. **comments** - Stores comments on reports
5. **likes** - Tracks user likes on reports

## Row Level Security (RLS)

RLS is enabled on all tables with the following policies:

- Users can only view and update their own profile
- Departments are viewable by everyone
- Reports are viewable by everyone, but only the creator can update them
- Department staff can update reports assigned to their department
- Users can create and manage their own comments and likes

## Helper Functions

- `update_modified_column()` - Automatically updates the `updated_at` timestamp
- `get_user_role()` - Returns the current user's role
- `is_admin()` - Checks if the current user is an admin

## Running Migrations in Production

Migrations are automatically applied when deploying to production using the Supabase CLI or dashboard.

## Local Development

To reset your local database:

```bash
supabase db reset
```

This will drop all tables and reapply all migrations.
