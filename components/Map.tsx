"use client"

import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet"
import "leaflet/dist/leaflet.css"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Report } from "@/types/report"

interface MapProps {
  reports: Report[]
}

export function Map({ reports }: MapProps) {
  // Konza City coordinates
  const konzaCenter = [-1.6, 37.2]
  const defaultZoom = 13

  return (
    <Card className="h-[500px] w-full">
      <CardHeader>
        <CardTitle>Reported Issues Map</CardTitle>
      </CardHeader>
      <CardContent>
        <MapContainer 
          center={konzaCenter} 
          zoom={defaultZoom} 
          scrollWheelZoom={true}
          className="h-[400px] w-full"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          
          {reports.length > 0 ? (
            reports.map((report) => (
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
                        {new Date(report.created_at).toLocaleDateString()}
                      </span>
                      <span className={`px-2 py-1 rounded-full text-xs ${getStatusColor(report.status)}`}>
                        {report.status}
                      </span>
                    </div>
                  </div>
                </Popup>
              </Marker>
            ))
          ) : (
            <div className="absolute inset-0 flex items-center justify-center bg-white/90 rounded-lg">
              <p className="text-gray-500">No reports yet!</p>
            </div>
          )}
        </MapContainer>
      </CardContent>
    </Card>
  )
}

function getStatusColor(status: string): string {
  switch (status.toLowerCase()) {
    case 'pending':
      return 'bg-yellow-100 text-yellow-800'
    case 'in progress':
      return 'bg-blue-100 text-blue-800'
    case 'resolved':
      return 'bg-green-100 text-green-800'
    case 'rejected':
      return 'bg-red-100 text-red-800'
    default:
      return 'bg-gray-100 text-gray-800'
  }
}
