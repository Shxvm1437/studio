
'use client';

import { useUser, useFirestore, addDocumentNonBlocking } from '@/firebase';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { collection, serverTimestamp } from 'firebase/firestore';
import { useState, useRef } from 'react';
import { CircleDashed, Send, FileImage, Video, XCircle } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Label } from '../ui/label';
import Image from 'next/image';

const categories = ["Question", "Signing Tip", "Lesson Discussion", "General"];

function getInitials(name: string | null | undefined) {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
}

export function CreatePostForm() {
  const { user } = useUser();
  const firestore = useFirestore();
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    if (selectedFile) {
        if (selectedFile.size > 5 * 1024 * 1024) { // 5MB limit
            toast({ variant: 'destructive', title: 'File is too large', description: 'Please select a file smaller than 5MB.' });
            return;
        }
        setFile(selectedFile);
        const reader = new FileReader();
        reader.onloadend = () => {
            setFilePreview(reader.result as string);
        };
        reader.readAsDataURL(selectedFile);
    }
  };

  const triggerFileSelect = (accept: string) => {
    if (fileInputRef.current) {
        fileInputRef.current.accept = accept;
        fileInputRef.current.click();
    }
  };
  
  const removeFile = () => {
      setFile(null);
      setFilePreview(null);
      if (fileInputRef.current) {
          fileInputRef.current.value = '';
      }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !firestore) {
      toast({ variant: 'destructive', title: 'You must be logged in to post.' });
      return;
    }
    if (content.trim().length < 10) {
        toast({ variant: 'destructive', title: 'Post is too short.' });
        return;
    }
    if (!category) {
        toast({ variant: 'destructive', title: 'Please select a category.' });
        return;
    }
    
    setIsSubmitting(true);
    try {
      const postsCollection = collection(firestore, 'communityPosts');
      
      const postData: any = {
        authorId: user.uid,
        authorName: user.displayName,
        authorPhotoURL: user.photoURL,
        content: content.trim(),
        category: category,
        createdAt: serverTimestamp(),
      };

      if (file && filePreview) {
          if (file.type.startsWith('image/')) {
              postData.imageUrl = filePreview;
          } else if (file.type.startsWith('video/')) {
              postData.videoUrl = filePreview;
          }
      }

      addDocumentNonBlocking(postsCollection, postData);

      setContent('');
      setCategory('');
      removeFile();
      toast({ title: 'Post submitted!', description: 'Your post has been shared with the community.' });
    } catch (error) {
      console.error("Error creating post:", error);
      toast({ variant: 'destructive', title: 'Error submitting post.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!user) {
    return (
        <Card>
            <CardHeader>
                <CardTitle className="font-headline">Join the Conversation</CardTitle>
            </CardHeader>
            <CardContent>
                <p className="text-muted-foreground">Please log in to create a post.</p>
            </CardContent>
        </Card>
    );
  }

  return (
    <Card>
        <CardHeader>
            <CardTitle className="font-headline">Create a New Post</CardTitle>
            <CardDescription>Share a tip or ask for help from the community.</CardDescription>
        </CardHeader>
        <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
                 <div className="flex items-start space-x-4">
                    <Avatar className="h-10 w-10 border">
                        <AvatarImage src={user.photoURL || `https://picsum.photos/seed/${'user.uid'}/40/40`} alt={user.displayName || 'User'} />
                        <AvatarFallback>{getInitials(user.displayName)}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 space-y-4">
                        <Textarea
                            placeholder="What's on your mind? How can the community help?"
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                            className="min-h-[120px] text-base"
                            disabled={isSubmitting}
                        />
                         {filePreview && (
                            <div className="relative">
                                {file?.type.startsWith('image/') ? (
                                    <Image src={filePreview} alt="Preview" width={500} height={300} className="rounded-lg object-cover w-full aspect-video" />
                                ) : (
                                    <video src={filePreview} className="rounded-lg w-full aspect-video bg-black" controls />
                                )}
                                <Button variant="destructive" size="icon" className="absolute top-2 right-2 h-7 w-7" onClick={removeFile}>
                                    <XCircle className="h-4 w-4" />
                                    <span className="sr-only">Remove file</span>
                                </Button>
                            </div>
                        )}
                        <div>
                          <Label htmlFor='category-select'>Category</Label>
                          <Select onValueChange={setCategory} value={category} disabled={isSubmitting}>
                            <SelectTrigger id='category-select'>
                              <SelectValue placeholder="Select a category..." />
                            </SelectTrigger>
                            <SelectContent>
                              {categories.map(cat => (
                                <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                    </div>
                </div>
                <div className="flex justify-between items-center">
                    <div className="flex gap-2">
                         <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" />
                        <Button variant="ghost" size="icon" type="button" onClick={() => triggerFileSelect('image/*')} disabled={isSubmitting || !!file}>
                            <FileImage className="text-muted-foreground" />
                        </Button>
                         <Button variant="ghost" size="icon" type="button" onClick={() => triggerFileSelect('video/*')} disabled={isSubmitting || !!file}>
                            <Video className="text-muted-foreground" />
                        </Button>
                    </div>
                    <Button type="submit" disabled={isSubmitting || content.trim().length < 10 || !category}>
                        {isSubmitting ? (
                            <CircleDashed className="mr-2 animate-spin" />
                        ) : (
                            <Send className="mr-2" />
                        )}
                        {isSubmitting ? 'Posting...' : 'Post'}
                    </Button>
                </div>
            </form>
        </CardContent>
    </Card>
  );
}
