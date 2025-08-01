-- Sample reports for demonstration
INSERT INTO reports (user_id, category, description, latitude, longitude, status, created_at, image_url)
VALUES
  -- Waste Management Report
  ('user123', 'Waste', 'Abandoned waste containers on Mombasa Road near Konza Technopolis entrance', 
   -1.0999, 37.0099, 'Pending', '2025-07-30T09:00:00+03:00', 'https://storage.supabase.co/v1/object/public/reports/1-waste-container.jpg'),
  
  -- Road & Lights Report
  ('user123', 'Roads & Lights', 'Street lights not working at Konza City Hall intersection', 
   -1.1005, 37.0105, 'In Progress', '2025-07-30T10:30:00+03:00', 'https://storage.supabase.co/v1/object/public/reports/2-street-lights.jpg'),
  
  -- Safety Report
  ('user123', 'Safety', 'Damaged traffic sign at Konza University roundabout', 
   -1.1010, 37.0110, 'Resolved', '2025-07-30T12:00:00+03:00', 'https://storage.supabase.co/v1/object/public/reports/3-traffic-sign.jpg'),
  
  -- Water & Drainage Report
  ('user123', 'Water & Drainage', 'Blocked drainage system near Konza Sports Complex', 
   -1.1015, 37.0115, 'Pending', '2025-07-30T14:00:00+03:00', 'https://storage.supabase.co/v1/object/public/reports/4-drainage.jpg'),
  
  -- Bees/Wildlife Report
  ('user123', 'Bees/Wildlife', 'Beehive near Konza Primary School playground', 
   -1.1020, 37.0120, 'In Progress', '2025-07-30T16:00:00+03:00', 'https://storage.supabase.co/v1/object/public/reports/5-beehive.jpg');

-- Sample admin user for login
INSERT INTO auth.users (id, email, email_confirmed_at, created_at, updated_at)
VALUES ('admin123', 'admin@konza.go.ke', NOW(), NOW(), NOW());

-- Enable admin role for the user
INSERT INTO auth.user_roles (user_id, role)
VALUES ('admin123', 'admin');
