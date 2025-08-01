'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { MapPin, Clock } from 'lucide-react';
import { ReportInteractions } from './report-interactions';

interface ReportCardProps {
  report: {
    id: string;
    title: string;
    description: string;
    image_url: string | null;
    location: string;
    status: string;
    category: string;
    created_at: string;
    likes_count: number;
    comments_count: number;
    user_has_liked: boolean;
    user: {
      name: string;
      avatar_url: string | null;
    };
  };
  user: {
    id: string;
    name: string;
    avatar_url: string | null;
  } | null;
  onLikeUpdate?: (reportId: string, newLikeCount: number, isLiked: boolean) => void;
  onCommentAdd?: (reportId: string) => void;
}

export function ReportCard({ report, user, onLikeUpdate, onCommentAdd }: ReportCardProps) {
  const [showComments, setShowComments] = useState(false);
  
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Resolved':
        return 'bg-green-500';
      case 'In Progress':
        return 'bg-blue-500';
      case 'Open':
        return 'bg-yellow-500';
      case 'Closed':
        return 'bg-gray-500';
      default:
        return 'bg-gray-300';
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  };

  return (
    <Card className="overflow-hidden mb-6">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Avatar className="h-8 w-8">
              {report.user.avatar_url ? (
                <AvatarImage src={report.user.avatar_url} alt={report.user.name} />
              ) : (
                <AvatarFallback>{report.user.name?.charAt(0).toUpperCase()}</AvatarFallback>
              )}
            </Avatar>
            <div>
              <p className="text-sm font-medium">{report.user.name}</p>
              <p className="text-xs text-gray-500">{report.category}</p>
            </div>
          </div>
          <Badge className={`${getStatusColor(report.status)} text-white`}>
            {report.status}
          </Badge>
        </div>
      </CardHeader>
      
      <CardContent className="pb-2">
        <Link href={`/reports/${report.id}`}>
          <h3 className="font-semibold text-lg mb-2 hover:underline">{report.title}</h3>
        </Link>
        <p className="text-gray-700 mb-4">{report.description}</p>
        
        {report.image_url && (
          <div className="relative h-64 w-full rounded-lg overflow-hidden mb-4">
            <Image
              src={report.image_url}
              alt={report.title}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 50vw"
            />
          </div>
        )}
        
        <div className="flex items-center text-sm text-gray-500 space-x-4">
          <div className="flex items-center">
            <MapPin className="h-4 w-4 mr-1" />
            <span>{report.location}</span>
          </div>
          <div className="flex items-center">
            <Clock className="h-4 w-4 mr-1" />
            <span>{formatDate(report.created_at)}</span>
          </div>
        </div>
      </CardContent>
      
      <div className="px-6 pb-4">
        <ReportInteractions
          reportId={report.id}
          initialLikes={report.likes_count}
          initialComments={[]} // We'll load comments when expanded
          user={user}
        />
      </div>
    </Card>
  );
}
