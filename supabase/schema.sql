-- Create reports table
CREATE TABLE reports (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  category TEXT NOT NULL,
  description TEXT NOT NULL,
  latitude DECIMAL(9,6) NOT NULL,
  longitude DECIMAL(9,6) NOT NULL,
  status TEXT NOT NULL DEFAULT 'Pending',
  priority TEXT NOT NULL DEFAULT 'Medium',
  assigned_to TEXT,
  resolution_time TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  image_url TEXT,
  reporter_email TEXT,
  reporter_phone TEXT,
  reporter_name TEXT,
  department TEXT,
  notes TEXT,
  estimated_cost INTEGER,
  CONSTRAINT valid_status CHECK (status IN ('Pending', 'In Progress', 'Resolved', 'Rejected')),
  CONSTRAINT valid_priority CHECK (priority IN ('Low', 'Medium', 'High'))
);

-- Create RLS policies
ALTER TABLE reports ENABLE ROW LEVEL SECURITY;

-- Policy to allow public insert
CREATE POLICY "Public can insert reports"
  ON reports FOR INSERT
  WITH CHECK (true);

-- Policy to allow service role to read and update
CREATE POLICY "Service role can read and update reports"
  ON reports FOR ALL
  USING (auth.role() = 'service_role')
  WITH CHECK (auth.role() = 'service_role');

-- Policy to prevent public updates to resolved reports
CREATE POLICY "Prevent public updates to resolved reports"
  ON reports FOR UPDATE
  USING ((status != 'Resolved' AND status != 'Rejected') OR auth.role() = 'service_role');

-- Create storage bucket for images
CREATE OR REPLACE FUNCTION create_storage_bucket()
RETURNS void AS $$
BEGIN
  -- Create storage bucket if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM storage.buckets WHERE id = 'reports'
  ) THEN
    INSERT INTO storage.buckets (id, name) VALUES ('reports', 'reports');
  END IF;
END;
$$ LANGUAGE plpgsql;

-- Create function to verify admin role
CREATE OR REPLACE FUNCTION verify_admin_role()
RETURNS trigger AS $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM auth.users 
    WHERE email = NEW.reporter_email 
    AND auth.users.raw_user_meta_data->>'role' = 'admin'
  ) THEN
    RAISE EXCEPTION 'Only admin users can update reports';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to verify admin role on updates
CREATE TRIGGER verify_admin_role_trigger
  BEFORE UPDATE ON reports
  FOR EACH ROW
  WHEN (NEW.status = 'Resolved' OR NEW.status = 'Rejected')
  EXECUTE FUNCTION verify_admin_role();

-- Create function to update updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE 'plpgsql';
    new.updated_at = now();
    return new;
end;
$$ language 'plpgsql';

-- Trigger to update updated_at
create trigger update_reports_updated_at
    before update on reports
    for each row
    execute procedure update_updated_at_column();

-- Create storage bucket for images
-- This needs to be done through the Supabase UI or API
-- Bucket name: report-images
-- Public access: true
-- Enable CDN: true
