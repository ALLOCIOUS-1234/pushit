export type ReportStatus = 'Pending' | 'In Progress' | 'Resolved' | 'Rejected';

export type ReportCategory = 
  | 'Infrastructure'
  | 'Public Services'
  | 'Green Spaces'
  | 'Transport'
  | 'Facilities'
  | 'Safety'
  | 'Sanitation'
  | 'Other';

export interface Report {
  id: string;
  category: ReportCategory;
  description: string;
  latitude: number;
  longitude: number;
  status: ReportStatus;
  created_at: string;
  image_url?: string;
  notes?: string;
  priority?: 'Low' | 'Medium' | 'High';
  assigned_to?: string;
  resolution_time?: string;
  reporter_email: string; // Required for email notifications
  reporter_phone?: string;
  reporter_name?: string;
  department?: string;
  estimated_cost?: number;
}
