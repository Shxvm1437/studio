
'use client';

import { useState } from 'react';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Book, Video, FileText, Download, CircleDashed } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import appData from '@/lib/app-data.json';
import { useUser, useFirestore, addDocumentNonBlocking } from '@/firebase';
import { collection, serverTimestamp } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';

const { materials } = appData;

const icons = {
  "E-Book": Book,
  "Video": Video,
  "Article": FileText
}

export default function MaterialPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();

  const filteredMaterials = materials.filter(material => {
    const matchesSearch = material.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = typeFilter === 'All' || material.type === typeFilter;
    return matchesSearch && matchesType;
  });

  const handleDownload = (material: typeof materials[0]) => {
    if (!user || !firestore) {
      toast({ variant: 'destructive', title: 'You must be logged in to download materials.' });
      return;
    }
    setDownloadingId(material.id);

    const downloadsCollection = collection(firestore, `users/${user.uid}/downloads`);
    
    // Simulate a download process before adding to Firestore
    setTimeout(() => {
        addDocumentNonBlocking(downloadsCollection, {
            materialId: material.id,
            name: material.title,
            type: material.type,
            size: `${(Math.random() * 20 + 1).toFixed(1)} MB`,
            downloadedAt: serverTimestamp(),
        });

        toast({
            title: 'Download Complete!',
            description: `${material.title} has been added to 'My Downloads'.`,
        });
        setDownloadingId(null);
    }, 1500); // Simulate 1.5 second download
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold font-headline">Study Materials</h1>
        <p className="text-muted-foreground">Find additional resources, e-books, and materials for your studies.</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <Input 
          placeholder="Search materials..." 
          className="flex-1"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <Select onValueChange={setTypeFilter} defaultValue={typeFilter}>
          <SelectTrigger className="w-full sm:w-[180px]">
            <SelectValue placeholder="Filter by type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="All">All Types</SelectItem>
            <SelectItem value="E-Book">E-Books</SelectItem>
            <SelectItem value="Video">Videos</SelectItem>
            <SelectItem value="Article">Articles</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {filteredMaterials.map((material) => {
          const Icon = icons[material.type as keyof typeof icons] || FileText;
          const isDownloading = downloadingId === material.id;
          return (
            <Card key={material.id} className="flex flex-col">
              <CardHeader>
                <div className="flex justify-between items-start">
                    <div className="flex items-center gap-3">
                      <Icon className="w-8 h-8 text-primary" />
                      <CardTitle className="font-headline text-lg">{material.title}</CardTitle>
                    </div>
                    <Badge variant="secondary">{material.category}</Badge>
                </div>
              </CardHeader>
              <CardContent className="flex-grow">
                <p className="text-sm text-muted-foreground">{material.description}</p>
              </CardContent>
              <CardFooter>
                <Button className="w-full" onClick={() => handleDownload(material)} disabled={isDownloading}>
                  {isDownloading ? (
                    <CircleDashed className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Download className="mr-2 h-4 w-4" />
                  )}
                  {isDownloading ? 'Downloading...' : `Download ${material.type}`}
                </Button>
              </CardFooter>
            </Card>
          );
        })}
         {filteredMaterials.length === 0 && (
            <div className="sm:col-span-2 lg:col-span-3 text-center text-muted-foreground py-16">
                <p>No materials found matching your criteria.</p>
            </div>
        )}
      </div>
    </div>
  );
}
