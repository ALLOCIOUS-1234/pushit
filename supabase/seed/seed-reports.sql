-- Enhanced sample locations in Konza
INSERT INTO reports (category, description, latitude, longitude, status, created_at, priority, assigned_to, resolution_time)
VALUES
  ('Waste', 'Large-scale illegal dumping of construction waste near Konza Tech City', -1.4847, 36.8935, 'Pending', now() - interval '2 days', 'High', 'Waste Management Team', null),
  ('Roads & Lights', 'Multiple street lights not working on Konza Road', -1.4841, 36.8939, 'In Progress', now() - interval '1 day', 'Medium', 'Electrical Maintenance', now() - interval '12 hours'),
  ('Bees/Wildlife', 'Large beehive on Konza Tech City fence causing safety hazard', -1.4845, 36.8937, 'Resolved', now() - interval '3 days', 'High', 'Wildlife Management', now() - interval '24 hours'),
  ('Water & Drainage', 'Flooded drainage system near Konza Tech City causing traffic disruption', -1.4848, 36.8936, 'Pending', now() - interval '4 hours', 'High', 'Drainage Team', null),
  ('Safety', 'Multiple broken traffic lights at Konza roundabout', -1.4843, 36.8938, 'In Progress', now() - interval '6 hours', 'High', 'Traffic Management', now() - interval '3 hours'),
  ('Waste', 'Garbage collection not happening in Konza Tech City for 3 days', -1.4846, 36.8934, 'Pending', now() - interval '12 hours', 'High', 'Waste Management Team', null),
  ('Roads & Lights', 'Multiple potholes on Konza Road near entrance causing safety hazard', -1.4842, 36.8940, 'In Progress', now() - interval '1 day', 'High', 'Road Maintenance', now() - interval '8 hours'),
  ('Bees/Wildlife', 'Wild animals entering Konza Tech City premises multiple times', -1.4844, 36.8933, 'Pending', now() - interval '2 hours', 'High', 'Security Team', null),
  ('Water & Drainage', 'Water leakage from main pipe near Konza Tech City causing water shortage', -1.4849, 36.8932, 'Resolved', now() - interval '1 day', 'High', 'Water Supply Team', now() - interval '18 hours'),
  ('Safety', 'Multiple security cameras not working at Konza Tech City entrance', -1.4840, 36.8941, 'In Progress', now() - interval '3 hours', 'High', 'IT Team', now() - interval '2 hours'),
  ('Infrastructure', 'Cracked pavement on Konza Avenue', -1.4845, 36.8935, 'Pending', now() - interval '1 day', 'Medium', 'Infrastructure Team', null),
  ('Public Services', 'Missing street signs in Konza Business District', -1.4843, 36.8937, 'In Progress', now() - interval '12 hours', 'Low', 'Public Works', now() - interval '6 hours'),
  ('Green Spaces', 'Overgrown vegetation in Konza Central Park', -1.4847, 36.8939, 'Pending', now() - interval '2 days', 'Low', 'Parks & Recreation', null),
  ('Transport', 'Bus stop shelter damaged at Konza Tech City', -1.4844, 36.8934, 'In Progress', now() - interval '6 hours', 'Medium', 'Transport Team', now() - interval '4 hours'),
  ('Facilities', 'Public restroom facilities not functioning in Konza Central Park', -1.4846, 36.8936, 'High', 'Facilities Management', now() - interval '3 hours');
