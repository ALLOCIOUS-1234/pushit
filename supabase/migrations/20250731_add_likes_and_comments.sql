-- Create likes table
CREATE TABLE IF NOT EXISTS public.likes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  report_id UUID NOT NULL REFERENCES public.reports(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(report_id, user_id)
);

-- Create comments table
CREATE TABLE IF NOT EXISTS public.comments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  report_id UUID NOT NULL REFERENCES public.reports(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  user_name TEXT NOT NULL,
  user_avatar TEXT,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_likes_report_id ON public.likes(report_id);
CREATE INDEX IF NOT EXISTS idx_likes_user_id ON public.likes(user_id);
CREATE INDEX IF NOT EXISTS idx_comments_report_id ON public.comments(report_id);
CREATE INDEX IF NOT EXISTS idx_comments_user_id ON public.comments(user_id);

-- Set up Row Level Security (RLS) for likes
ALTER TABLE public.likes ENABLE ROW LEVEL SECURITY;

-- RLS policies for likes
CREATE POLICY "Enable read access for all users" 
ON public.likes 
FOR SELECT 
USING (true);

CREATE POLICY "Enable insert for authenticated users"
ON public.likes
FOR INSERT
TO authenticated
WITH CHECK (true);

CREATE POLICY "Enable delete for users based on user_id"
ON public.likes
FOR DELETE
USING (auth.uid() = user_id);

-- Set up Row Level Security (RLS) for comments
ALTER TABLE public.comments ENABLE ROW LEVEL SECURITY;

-- RLS policies for comments
CREATE POLICY "Enable read access for all users" 
ON public.comments 
FOR SELECT 
USING (true);

CREATE POLICY "Enable insert for authenticated users"
ON public.comments
FOR INSERT
TO authenticated
WITH CHECK (true);

CREATE POLICY "Enable update for users based on user_id"
ON public.comments
FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Enable delete for users based on user_id"
ON public.comments
FOR DELETE
USING (auth.uid() = user_id);

-- Create a function to update the updated_at column
CREATE OR REPLACE FUNCTION update_modified_column() 
RETURNS TRIGGER AS $$
BEGIN
   NEW.updated_at = NOW();
   RETURN NEW; 
END;
$$ language 'plpgsql';

-- Create triggers to update updated_at
CREATE TRIGGER update_likes_updated_at
BEFORE UPDATE ON public.likes
FOR EACH ROW
EXECUTE FUNCTION update_modified_column();

CREATE TRIGGER update_comments_updated_at
BEFORE UPDATE ON public.comments
FOR EACH ROW
EXECUTE FUNCTION update_modified_column();

-- Create a function to get the like count for a report
CREATE OR REPLACE FUNCTION get_report_like_count(report_id_param UUID)
RETURNS BIGINT AS $$
BEGIN
  RETURN (SELECT COUNT(*) FROM public.likes WHERE report_id = report_id_param);
END;
$$ LANGUAGE plpgsql STABLE;
