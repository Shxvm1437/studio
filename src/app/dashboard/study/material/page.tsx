
'use client';

import { useState } from 'react';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Book, Video, FileText, Download } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

const materials = [
  {
    title: 'ASL E-Book for Beginners',
    type: 'E-Book',
    icon: Book,
    category: 'Beginner',
    description: 'A comprehensive guide covering the fundamentals of ASL.'
  },
  {
    title: 'Fingerspelling Video Tutorial',
    type: 'Video',
    icon: Video,
    category: 'Beginner',
    description: 'A high-definition video demonstrating each letter of the ASL alphabet.'
  },
  {
    title: 'Conversational Phrases Cheatsheet',
    type: 'Article',
    icon: FileText,
    category: 'Intermediate',
    description: 'A quick reference guide for common conversational phrases in ASL.'
  },
  {
    title: 'Advanced Classifiers Explained',
    type: 'E-Book',
    icon: Book,
    category: 'Advanced',
    description: 'An in-depth look at ASL classifiers and their usage.'
  },
  {
    title: 'ASL Storytelling Techniques',
    type: 'Video',
    icon: Video,
    category: 'Advanced',
    description: 'Learn how to tell engaging stories using expressive sign language.'
  },
  {
    title: 'Glossary of Medical Terms in ASL',
    type: 'Article',
    icon: FileText,
    category: 'Intermediate',
    description: 'An article listing important medical signs for healthcare communication.'
  }
];

export default function MaterialPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');

  const filteredMaterials = materials.filter(material => {
    const matchesSearch = material.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = typeFilter === 'All' || material.type === typeFilter;
    return matchesSearch && matchesType;
  });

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
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <Select onValueChange={setTypeFilter} defaultValue="All">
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
        {filteredMaterials.map((material, index) => (
          <Card key={index} className="flex flex-col">
            <CardHeader>
              <div className="flex justify-between items-start">
                  <div className="flex items-center gap-3">
                    <material.icon className="w-8 h-8 text-primary" />
                    <CardTitle className="font-headline text-lg">{material.title}</CardTitle>
                  </div>
                  <Badge variant="secondary">{material.category}</Badge>
              </div>
            </CardHeader>
            <CardContent className="flex-grow">
              <p className="text-sm text-muted-foreground">{material.description}</p>
            </CardContent>
            <CardFooter>
              <Button className="w-full">
                <Download className="mr-2 h-4 w-4" />
                Download {material.type}
              </Button>
            </CardFooter>
          </Card>
        ))}
         {filteredMaterials.length === 0 && (
            <div className="sm:col-span-2 lg:col-span-3 text-center text-muted-foreground py-16">
                <p>No materials found matching your criteria.</p>
            </div>
        )}
      </div>
    </div>
  );
}
