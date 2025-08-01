-- Create users table (for custom user data)
create table if not exists users (
  id uuid references auth.users on delete cascade not null primary key,
  name text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create reports table
create table if not exists reports (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  category text not null,
  description text not null,
  image_url text,
  latitude numeric not null,
  longitude numeric not null,
  status text default 'Pending' not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS
alter table users enable row level security;
alter table reports enable row level security;

-- Create policies
create policy "Users can view their own reports"
  on reports for select
  using (auth.uid() = user_id);

create policy "Admins can view all reports"
  on reports for select
  using (auth.role() = 'authenticated');

create policy "Admins can update reports"
  on reports for update
  using (auth.role() = 'authenticated');

-- Create trigger to update updated_at
create or replace function update_updated_at_column()
returns trigger as $$
begin
    new.updated_at = timezone('utc'::text, now());
    return new;
end;
$$ language 'plpgsql';

create trigger update_reports_updated_at
    before update on reports
    for each row
    execute function update_updated_at_column();
