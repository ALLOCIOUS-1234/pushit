'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { LogOut, Plus, Loader2 } from 'lucide-react';
import { ReportCard } from '@/components/report-card';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';

interface User {
  id: string;
  name: string;
  email: string;
  avatar_url: string | null;
  role: string;
}

interface Report {
  id: string;
  title: string;
  description: string;
  image_url: string | null;
  location: string;
  status: string;
  category: string;
  created_at: string;
  user_id: string;
  user: {
    name: string;
    avatar_url: string | null;
  };
  likes_count: number;
  comments_count: number;
  user_has_liked: boolean;
}

export default function HomePage() {
  const [user, setUser] = useState<User | null>(null);
  const [reports, setReports] = useState<Report[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    // Check authentication and fetch user data
    const checkAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        router.push('/login');
        return;
      }

      // Get user profile
      const { data: userData } = await supabase
        .from('users')
        .select('*')
        .eq('id', session.user.id)
        .single();

      if (userData) {
        setUser({
          id: userData.id,
          name: userData.name,
          email: userData.email,
          avatar_url: userData.avatar_url,
          role: userData.role || 'user',
        });
      }

      // Fetch reports with like and comment counts
      await fetchReports(session.user.id);
    };

    checkAuth();
  }, [router]);

  const fetchReports = async (userId: string) => {
    try {
      setIsLoading(true);
      
      // Fetch reports with user info
      const { data: reportsData, error: reportsError } = await supabase
        .from('reports')
        .select(`
          *,
          user:user_id (name, avatar_url)
        `)
        .order('created_at', { ascending: false });

      if (reportsError) throw reportsError;

      // Fetch like counts and check if current user has liked each report
      const reportIds = reportsData.map(report => report.id);
      
      const { data: likesData, error: likesError } = await supabase
        .from('likes')
        .select('report_id, user_id')
        .in('report_id', reportIds);

      if (likesError) throw likesError;

      // Fetch comment counts
      const { data: commentsData, error: commentsError } = await supabase
        .from('comments')
        .select('report_id')
        .in('report_id', reportIds);

      if (commentsError) throw commentsError;

      // Process reports with like and comment data
      const processedReports = reportsData.map(report => {
        const reportLikes = likesData?.filter(like => like.report_id === report.id) || [];
        const reportComments = commentsData?.filter(comment => comment.report_id === report.id) || [];
        
        return {
          ...report,
          likes_count: reportLikes.length,
          comments_count: reportComments.length,
          user_has_liked: reportLikes.some(like => like.user_id === userId)
        };
      });

      setReports(processedReports);
    } catch (error) {
      console.error('Error fetching reports:', error);
      toast.error('Failed to load reports');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/landing');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center space-y-4">
          <Loader2 className="h-8 w-8 animate-spin text-gray-500" />
          <p className="text-gray-600">Loading reports...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-4xl mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-xl font-semibold">FixItHub</h1>
          <div className="flex items-center space-x-4">
            <Button variant="outline" size="sm" onClick={handleLogout}>
              <LogOut className="h-4 w-4 mr-2" />
              Logout
            </Button>
            {user?.avatar_url ? (
              <img 
                src={user.avatar_url} 
                alt={user.name}
                className="h-8 w-8 rounded-full object-cover"
              />
            ) : (
              <div className="h-8 w-8 rounded-full bg-gray-200 flex items-center justify-center">
                <span className="text-sm font-medium text-gray-600">
                  {user?.name?.charAt(0).toUpperCase()}
                </span>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-2xl font-bold">Reports</h2>
          <Button asChild>
            <a href="/report">
              <Plus className="h-4 w-4 mr-2" />
              New Report
            </a>
          </Button>
        </div>

        {/* Reports List */}
        <div className="space-y-6">
          {reports.length > 0 ? (
            reports.map((report) => (
              <ReportCard 
                key={report.id} 
                report={report} 
                user={user} 
              />
            ))
          ) : (
            <div className="text-center py-12">
              <p className="text-gray-500">No reports found. Be the first to create one!</p>
              <Button className="mt-4" asChild>
                <a href="/report">Create Report</a>
              </Button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
