-- Create users table for department users
create table if not exists users (
  id uuid references auth.users on delete cascade not null primary key,
  name text not null,
  email text not null unique,
  department text check (department in (
    'Waste Management',
    'Roads & Lights',
    'Bees/Wildlife',
    'Water & Drainage',
    'Safety',
    'Other'
  )),
  role text check (role in ('admin', 'department')) not null default 'department',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS
alter table users enable row level security;

-- Create policies
create policy "Users can view their own profile"
  on users for select
  using (auth.uid() = id);

create policy "Admins can view all users"
  on users for select
  using (auth.role() = 'admin');

create policy "Admins can update users"
  on users for update
  using (auth.role() = 'admin');

-- Create trigger to update updated_at
create or replace function update_updated_at_column()
returns trigger as $$
begin
    new.updated_at = timezone('utc'::text, now());
    return new;
end;
$$ language 'plpgsql';

create trigger update_users_updated_at
    before update on users
    for each row
    execute function update_updated_at_column();
