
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
import { Download, FileText, Video, Book } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import appData from '@/lib/app-data.json';

type DownloadItem = {
  name: string;
  type: 'PDF' | 'Video' | 'E-Book';
  size: string;
  date: string;
};

const { downloads } = appData;

const fileTypeIcons: Record<DownloadItem['type'], LucideIcon> = {
  PDF: FileText,
  Video: Video,
  'E-Book': Book,
};

export default function MyDownloadPage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold font-headline">My Downloads</h1>
        <p className="text-muted-foreground">Access all your downloaded materials.</p>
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
            {downloads.map((item, index) => {
                const Icon = fileTypeIcons[item.type];
                return (
                    <TableRow key={index}>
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
                        <TableCell>{item.date}</TableCell>
                        <TableCell className="text-right">
                            <Button variant="ghost" size="icon">
                                <Download className="h-4 w-4" />
                                <span className="sr-only">Download</span>
                            </Button>
                        </TableCell>
                    </TableRow>
                )
            })}
             {downloads.length === 0 && (
                <TableRow>
                    <TableCell colSpan={5} className="h-24 text-center">
                    No downloaded files yet.
                    </TableCell>
                </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

  