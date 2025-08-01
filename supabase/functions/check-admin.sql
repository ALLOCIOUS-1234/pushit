-- Create a function to check if a user is an admin
create or replace function check_admin_role(email text)
returns table (is_admin boolean) as $$
begin
    return query
    select exists(
        select 1 from auth.users
        where auth.users.email = $1
        and auth.users.email in ('admin@konza.go.ke')
    );
end;
$$ language plpgsql security definer;
