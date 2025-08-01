"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { format } from "date-fns"
import { toast } from "sonner"
import { supabase } from "@/lib/supabase"
import { Report, ReportStatus } from "@/types/report"

export default function MyReportsPage() {
  const router = useRouter()
  const [reports, setReports] = useState<Report[]>([])
  const [statusFilter, setStatusFilter] = useState<ReportStatus | 'All'>('All')
  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    const fetchReports = async () => {
      try {
        const { data, error } = await supabase
          .from('reports')
          .select('*')
          .order('created_at', { ascending: false })
          .eq('user_id', supabase.auth.getUser().data.user?.id)

        if (error) throw error
        setReports(data || [])
      } catch (error) {
        toast.error('Failed to fetch your reports')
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
  }, [])

  const filteredReports = reports.filter((report) => {
    const matchesSearch = report.description.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = statusFilter === 'All' || report.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const handleStatusChange = (value: ReportStatus | 'All') => {
    setStatusFilter(value)
  }

  return (
    <div className="container mx-auto p-4">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">My Reports</h1>
        <Button onClick={() => router.push('/report')}>
          <span className="ml-2">Report New Issue</span>
        </Button>
      </div>

      {/* Filters */}
      <div className="flex gap-4 mb-6">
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
        <Input
          placeholder="Search reports..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      {/* Reports Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredReports.map((report) => (
          <Card key={report.id}>
            <CardHeader>
              <CardTitle>{report.category}</CardTitle>
              <CardDescription>
                {format(new Date(report.created_at), 'MMM d, yyyy')}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <p className="text-gray-600">{report.description}</p>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-500">
                    Status: {report.status}
                  </span>
                  {report.image_url && (
                    <img
                      src={report.image_url}
                      alt="Report"
                      className="w-full h-32 object-cover rounded-lg"
                    />
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
