
'use client';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Download, FileText, Video, Book, Loader2 } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, orderBy, query, Timestamp } from 'firebase/firestore';
import { Skeleton } from '@/components/ui/skeleton';
import { formatDistanceToNow } from 'date-fns';

type DownloadItem = {
  id: string;
  name: string;
  type: 'PDF' | 'Video' | 'E-Book' | 'Article';
  size: string;
  downloadedAt: Timestamp;
};

const fileTypeIcons: Record<DownloadItem['type'], LucideIcon> = {
  PDF: FileText,
  Video: Video,
  'E-Book': Book,
  'Article': FileText,
};

export default function MyDownloadPage() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();

  const downloadsQuery = useMemoFirebase(() => {
    if (!user) return null;
    return query(collection(firestore, `users/${user.uid}/downloads`), orderBy('downloadedAt', 'desc'));
  }, [user, firestore]);

  const { data: downloads, isLoading: areDownloadsLoading } = useCollection(downloadsQuery);
  const isLoading = isUserLoading || areDownloadsLoading;

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold font-headline">My Downloads</h1>
        <p className="text-muted-foreground">Access all your downloaded materials in real-time.</p>
      </div>
      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className='w-[60%]'>File Name</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Size</TableHead>
              <TableHead>Date</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              [...Array(3)].map((_, index) => (
                <TableRow key={index}>
                  <TableCell><Skeleton className="h-5 w-3/4" /></TableCell>
                  <TableCell><Skeleton className="h-5 w-16" /></TableCell>
                  <TableCell><Skeleton className="h-5 w-12" /></TableCell>
                  <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                  <TableCell className="text-right"><Skeleton className="h-8 w-8 rounded-full ml-auto" /></TableCell>
                </TableRow>
              ))
            ) : downloads && downloads.length > 0 ? (
                downloads.map((item) => {
                    const Icon = fileTypeIcons[item.type as keyof typeof fileTypeIcons] || FileText;
                    const formattedDate = item.downloadedAt
                        ? formatDistanceToNow(item.downloadedAt.toDate(), { addSuffix: true })
                        : 'a moment ago';

                    return (
                        <TableRow key={item.id}>
                            <TableCell className="font-medium">
                                <div className='flex items-center gap-3'>
                                    <Icon className="w-5 h-5 text-muted-foreground" />
                                    <span>{item.name}</span>
                                </div>
                            </TableCell>
                            <TableCell>
                                <Badge variant="outline">{item.type}</Badge>
                            </TableCell>
                            <TableCell>{item.size}</TableCell>
                            <TableCell>{formattedDate}</TableCell>
                            <TableCell className="text-right">
                                <Button variant="ghost" size="icon">
                                    <Download className="h-4 w-4" />
                                    <span className="sr-only">Download</span>
                                </Button>
                            </TableCell>
                        </TableRow>
                    )
                })
            ) : (
                <TableRow>
                    <TableCell colSpan={5} className="h-24 text-center">
                    You haven't downloaded any materials yet.
                    </TableCell>
                </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
