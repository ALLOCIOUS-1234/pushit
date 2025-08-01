import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { Report, ReportStatus, ReportCategory as ReportCategoryType } from '@/types/report';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { Map } from '@/components/Map';

// Type definitions for map components
interface MapMarker {
  id: string;
  latitude: number;
  longitude: number;
  category: string;
  description: string;
  status: ReportStatus;
  created_at: string;
  image_url?: string;
}

// Type definitions
interface DepartmentStats {
  count: number;
  avgResolution: number;
}

interface StatusStats {
  count: number;
  percentage: number;
}

interface ReportStats {
  total: number;
  byStatus: Record<ReportStatus, StatusStats>;
  byDepartment: Record<string, DepartmentStats>;
}

// UI Constants
const statusColors: Record<ReportStatus, string> = {
  Pending: 'bg-yellow-100 text-yellow-800',
  'In Progress': 'bg-blue-100 text-blue-800',
  Resolved: 'bg-green-100 text-green-800',
  Rejected: 'bg-red-100 text-red-800'
};

// Type definitions for department colors
interface DepartmentColors {
  [key: string]: string;
}

// Department colors for visualization
const departmentColors: DepartmentColors = {
  Infrastructure: '#4F46E5',
  'Public Services': '#10B981',
  'Green Spaces': '#3B82F6',
  Transport: '#F59E0B',
  Facilities: '#EF4444',
  Safety: '#8B5CF6',
  Sanitation: '#14B8A6',
  Other: '#F97316'
};

export default function DashboardPage() {
  const router = useRouter();
  const [reports, setReports] = useState<Report[]>([]);
  const [statusFilter, setStatusFilter] = useState<ReportStatus | 'All'>('All');
  const [categoryFilter, setCategoryFilter] = useState<ReportCategory | 'All'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [stats, setStats] = useState<ReportStats>({
    total: 0,
    byStatus: {} as Record<ReportStatus, StatusStats>,
    byDepartment: {} as Record<string, DepartmentStats>
  });

  // Type assertion for Select component
  const handleStatusChange = (value: ReportStatus | 'All') => {
    setStatusFilter(value);
  };

  const handleCategoryChange = (value: ReportCategory | 'All') => {
    setCategoryFilter(value);
  };

  // Data fetching and real-time updates
  useEffect(() => {
    const fetchReports = async () => {
      try {
        const { data, error } = await supabase
          .from('reports')
          .select('*')
          .order('created_at', { ascending: false });

        if (error) throw error;
        setReports(data || []);

        // Calculate statistics
        const stats: ReportStats = {
          total: data?.length || 0,
          byStatus: {} as Record<ReportStatus, StatusStats>,
          byDepartment: {} as Record<string, DepartmentStats>
        };

        data?.forEach(report => {
          // Update status stats
          if (!stats.byStatus[report.status]) {
            stats.byStatus[report.status] = {
              count: 0,
              percentage: 0
            };
          }
          stats.byStatus[report.status].count++;

          // Update department stats
          if (!stats.byDepartment[report.department]) {
            stats.byDepartment[report.department] = {
              count: 0,
              avgResolution: 0
            };
          }
          stats.byDepartment[report.department].count++;

          // Calculate average resolution time
          if (report.status === 'Resolved' && report.resolution_time) {
            const resolutionTime = new Date(report.resolution_time).getTime() -
                                  new Date(report.created_at).getTime();
            stats.byDepartment[report.department].avgResolution += resolutionTime;
          }
        });

        // Calculate percentages
        Object.values(stats.byStatus).forEach(status => {
          status.percentage = (status.count / stats.total) * 100;
        });

        // Calculate average resolution times
        Object.values(stats.byDepartment).forEach(dept => {
          if (dept.count > 0) {
            dept.avgResolution = dept.avgResolution / dept.count;
          }
        });

        setStats(stats);
      } catch (error) {
        console.error('Error fetching reports:', error);
        toast.error('Failed to fetch reports');
      }
    };

    fetchReports();

    // Subscribe to real-time updates
    const channel = supabase
      .channel('reports-updates')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'reports',
      }, () => {
        fetchReports();
      })
      .subscribe();

    return () => {
      channel.unsubscribe();
    };
  }, []);

  // Report filtering
  const filteredReports = reports.filter((report: Report) => {
    const matchesSearch = report.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'All' || report.status === statusFilter;
    const matchesCategory = categoryFilter === 'All' || report.category === categoryFilter;
    return matchesSearch && matchesStatus && matchesCategory;
  });

  // Update report status
  const updateReportStatus = async (id: string, newStatus: ReportStatus) => {
    try {
      const { error } = await supabase
        .from('reports')
        .update({ status: newStatus })
        .eq('id', id);

      if (error) throw error;
      toast.success('Report status updated successfully!');
    } catch (error) {
      toast.error('Failed to update report status');
    }
  };

  return (
    <div className="container mx-auto p-4">
      {/* Header and Filters */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Admin Dashboard</h1>
        <div className="flex gap-4">
          <Select
            value={statusFilter}
            onValueChange={handleStatusChange}
          >
            <SelectTrigger>
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All">All</SelectItem>
              <SelectItem value="Pending">Pending</SelectItem>
              <SelectItem value="In Progress">In Progress</SelectItem>
              <SelectItem value="Resolved">Resolved</SelectItem>
              <SelectItem value="Rejected">Rejected</SelectItem>
            </SelectContent>
          </Select>
          <Select
            value={categoryFilter}
            onValueChange={handleCategoryChange}
          >
            <SelectTrigger>
              <SelectValue placeholder="Filter by category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All">All</SelectItem>
              {Object.values(ReportCategoryType).map((category: string) => (
                <SelectItem key={category} value={category}>
                  {category}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Input
            placeholder="Search reports..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <Card>
          <CardHeader>
            <CardTitle>Total Reports</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats.total}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Pending</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats.pending}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>In Progress</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats.inProgress}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Resolved</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats.resolved}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Rejected</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats.rejected}</div>
          </CardContent>
        </Card>
      </div>

      {/* Department Performance */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        {Object.entries(departmentStats).map(([dept, stats]) => (
          <Card key={dept}>
            <CardHeader>
              <CardTitle>{dept}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span>Total Reports</span>
                  <span>{stats.count}</span>
                </div>
                <div className="flex justify-between">
                  <span>Avg Resolution Time</span>
                  <span>{stats.avgResolution.toFixed(2)}ms</span>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Reports Table */}
      <div className="overflow-x-auto">
        <table className="min-w-full">
          <thead>
            <tr>
              <th className="px-6 py-3 border-b">Description</th>
              <th className="px-6 py-3 border-b">Category</th>
              <th className="px-6 py-3 border-b">Status</th>
              <th className="px-6 py-3 border-b">Created At</th>
              <th className="px-6 py-3 border-b">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredReports.map((report) => (
              <tr key={report.id} className="border-b">
                <td className="px-6 py-4">{report.description}</td>
                <td className="px-6 py-4">{report.category}</td>
                <td className="px-6 py-4">
                  <span className={`${statusColors[report.status]} px-2 py-1 rounded-full text-sm`}>
                    {report.status}
                  </span>
                </td>
                <td className="px-6 py-4">
                  {format(new Date(report.created_at), 'MMM dd, yyyy HH:mm')}
                </td>
                <td className="px-6 py-4">
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => router.push(`/report/${report.id}`)}
                    >
                      View
                    </Button>
                    <Select
                      value={report.status}
                      onValueChange={(newStatus) => updateReportStatus(report.id, newStatus as ReportStatus)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Change status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Pending">Pending</SelectItem>
                        <SelectItem value="In Progress">In Progress</SelectItem>
                        <SelectItem value="Resolved">Resolved</SelectItem>
                        <SelectItem value="Rejected">Rejected</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
