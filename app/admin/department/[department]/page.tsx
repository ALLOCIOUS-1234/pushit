"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { supabase } from "@/lib/supabase"
import { Report, ReportStatus, ReportCategory } from "@/types/report"
import { Department, DepartmentStats } from "@/types/department"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { format } from "date-fns"
import { toast } from "sonner"
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet"
import "leaflet/dist/leaflet.css"

interface DepartmentDashboardProps {
  params: {
    department: Department
  }
}

export default function DepartmentDashboard({ params }: DepartmentDashboardProps) {
  const router = useRouter()
  const [reports, setReports] = useState<Report[]>([])
  const [statusFilter, setStatusFilter] = useState<ReportStatus | 'All'>('All')
  const [searchQuery, setSearchQuery] = useState('')
  const [departmentStats, setDepartmentStats] = useState<DepartmentStats>({
    totalReports: 0,
    pendingReports: 0,
    inProgressReports: 0,
    resolvedReports: 0,
    averageResolutionTime: 0,
  })

  useEffect(() => {
    // Check if user is authorized for this department
    const checkAuthorization = async () => {
      const { data: user } = await supabase.auth.getUser()
      if (!user?.user?.user_metadata?.department) {
        router.push('/admin/dashboard')
        return
      }

      if (user.user.user_metadata.department !== params.department) {
        router.push('/admin/dashboard')
        return
      }
    }

    checkAuthorization()
  }, [params.department, router])

  useEffect(() => {
    const fetchReports = async () => {
      try {
        const { data, error } = await supabase
          .from('reports')
          .select('*')
          .eq('department', params.department)
          .order('created_at', { ascending: false })

        if (error) throw error
        setReports(data || [])

        // Calculate department statistics
        const stats = data.reduce((acc, report) => {
          acc.totalReports++
          if (report.status === 'Pending') acc.pendingReports++
          if (report.status === 'In Progress') acc.inProgressReports++
          if (report.status === 'Resolved') {
            acc.resolvedReports++
            const resolutionTime = new Date(report.resolution_time).getTime() - new Date(report.created_at).getTime()
            acc.averageResolutionTime += resolutionTime
          }
          return acc
        }, {
          totalReports: 0,
          pendingReports: 0,
          inProgressReports: 0,
          resolvedReports: 0,
          averageResolutionTime: 0,
        })

        // Calculate average resolution time
        if (stats.resolvedReports > 0) {
          stats.averageResolutionTime = stats.averageResolutionTime / stats.resolvedReports
        }

        setDepartmentStats(stats)
      } catch (error) {
        toast.error('Failed to fetch reports')
      }
    }

    fetchReports()

    // Subscribe to real-time updates
    const channel = supabase
      .channel('reports-updates')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'reports',
      }, () => {
        fetchReports()
      })
      .subscribe()

    return () => {
      channel.unsubscribe()
    }
  }, [params.department])

  const filteredReports = reports.filter((report) => {
    const matchesSearch = report.description.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = statusFilter === 'All' || report.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const updateReportStatus = async (id: string, newStatus: ReportStatus) => {
    try {
      const { error } = await supabase
        .from('reports')
        .update({ status: newStatus })
        .eq('id', id)

      if (error) throw error
      toast.success('Report status updated successfully!')
    } catch (error) {
      toast.error('Failed to update report status')
    }
  }

  return (
    <div className="container mx-auto p-4">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">{params.department} Dashboard</h1>
        <Button onClick={() => router.push('/admin/dashboard')}>
          Back to Admin Dashboard
        </Button>
      </div>

      {/* Department Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <Card>
          <CardHeader>
            <CardTitle>Total Reports</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{departmentStats.totalReports}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Pending</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{departmentStats.pendingReports}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>In Progress</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{departmentStats.inProgressReports}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Resolved</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{departmentStats.resolvedReports}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Average Resolution Time</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {departmentStats.averageResolutionTime > 0
                ? `${(departmentStats.averageResolutionTime / 1000 / 60).toFixed(1)} minutes`
                : 'N/A'}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex gap-4 mb-6">
        <Select
          value={statusFilter}
          onValueChange={setStatusFilter}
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
        <Input
          placeholder="Search reports..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      {/* Map View */}
      <div className="h-[400px] mb-6">
        <MapContainer center={[-1.1000, 37.0100]} zoom={13}>
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          />
          {filteredReports.map((report) => (
            <Marker
              key={report.id}
              position={[report.latitude, report.longitude]}
            >
              <Popup>
                <div className="flex flex-col gap-2 p-4 bg-white rounded-lg shadow-lg">
                  <h3 className="font-semibold">{report.category}</h3>
                  <p className="text-gray-600">{report.description}</p>
                  {report.image_url && (
                    <img
                      src={report.image_url}
                      alt="Report"
                      className="w-full h-32 object-cover rounded-lg"
                    />
                  )}
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-500">
                      {format(new Date(report.created_at), 'MMM d, yyyy')}
                    </span>
                    <span className={`px-2 py-1 rounded-full text-xs ${statusColors[report.status]}`}>
                      {report.status}
                    </span>
                  </div>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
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
  )
}
