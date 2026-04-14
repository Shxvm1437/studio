'use client';

import { useUser, useFirestore, addDocumentNonBlocking } from '@/firebase';
import { Card, CardContent } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { collection, serverTimestamp } from 'firebase/firestore';
import { useState, useRef } from 'react';
import { CircleDashed, Send, Image as ImageIcon, Video, X, MapPin, Smile } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import Image from 'next/image';
import { cn } from '@/lib/utils';

const categories = ["Question", "Signing Tip", "Lesson Discussion", "General"];

function getInitials(name: string | null | undefined) {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
}

export function CreatePostForm() {
  const { user } = useUser();
  const firestore = useFirestore();
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('General');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    if (selectedFile) {
        if (selectedFile.size > 10 * 1024 * 1024) { // 10MB limit
            toast({ variant: 'destructive', title: 'File is too large', description: 'Maximum file size is 10MB.' });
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
      toast({ variant: 'destructive', title: 'Action Denied', description: 'Please sign in to share a post.' });
      return;
    }
    if (!content.trim() && !file) {
        toast({ variant: 'destructive', title: 'Empty Post', description: 'Please add some text or media.' });
        return;
    }
    
    setIsSubmitting(true);
    const postsCollection = collection(firestore, 'communityPosts');
    
    const postData: any = {
      authorId: user.uid,
      authorName: user.displayName || 'Anonymous',
      authorPhotoURL: user.photoURL,
      content: content.trim(),
      category: category,
      createdAt: serverTimestamp(),
      imageUrl: null,
      videoUrl: null,
      likesCount: 0,
      commentCount: 0
    };

    // In a real app, you would upload to storage first. 
    // Here we use the data URI for immediate feedback.
    if (file && filePreview) {
        if (file.type.startsWith('image/')) {
            postData.imageUrl = filePreview;
        } else if (file.type.startsWith('video/')) {
            postData.videoUrl = filePreview;
        }
    }

    addDocumentNonBlocking(postsCollection, postData);

    setContent('');
    setCategory('General');
    removeFile();
    setIsSubmitting(false);
    toast({ title: 'Success!', description: 'Your post is now live in the community feed.' });
  };

  if (!user) return null;

  return (
    <Card className="shadow-sm overflow-hidden border-primary/10">
        <CardContent className="p-0">
            <form onSubmit={handleSubmit} className="divide-y">
                 <div className="p-4 flex gap-4">
                    <Avatar className="h-10 w-10 border shrink-0">
                        <AvatarImage src={user.photoURL || `https://picsum.photos/seed/${user.uid}/40/40`} />
                        <AvatarFallback>{getInitials(user.displayName)}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 space-y-4">
                        <Textarea
                            placeholder="What's happening in your signing journey?"
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                            className="min-h-[100px] text-lg border-none focus-visible:ring-0 p-0 resize-none placeholder:text-muted-foreground/60"
                            disabled={isSubmitting}
                        />
                         {filePreview && (
                            <div className="relative rounded-xl overflow-hidden border bg-black/5 group">
                                {file?.type.startsWith('image/') ? (
                                    <Image src={filePreview} alt="Preview" width={800} height={450} className="w-full h-auto object-contain max-h-[400px]" />
                                ) : (
                                    <video src={filePreview} className="w-full h-auto max-h-[400px]" controls />
                                )}
                                <Button 
                                    variant="destructive" 
                                    size="icon" 
                                    className="absolute top-2 right-2 h-8 w-8 rounded-full opacity-0 group-hover:opacity-100 transition-opacity" 
                                    onClick={removeFile} 
                                    disabled={isSubmitting}
                                    type="button"
                                >
                                    <X className="h-4 w-4" />
                                </Button>
                            </div>
                        )}
                    </div>
                </div>
                
                <div className="p-3 bg-muted/30 flex items-center justify-between">
                    <div className="flex items-center gap-1 sm:gap-2">
                         <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" />
                        <Button 
                            variant="ghost" 
                            size="icon" 
                            type="button" 
                            onClick={() => triggerFileSelect('image/*')} 
                            disabled={isSubmitting || !!file}
                            className="text-blue-500 hover:text-blue-600 hover:bg-blue-50"
                        >
                            <ImageIcon className="w-5 h-5" />
                        </Button>
                         <Button 
                            variant="ghost" 
                            size="icon" 
                            type="button" 
                            onClick={() => triggerFileSelect('video/*')} 
                            disabled={isSubmitting || !!file}
                            className="text-purple-500 hover:text-purple-600 hover:bg-purple-50"
                        >
                            <Video className="w-5 h-5" />
                        </Button>
                        <Button variant="ghost" size="icon" type="button" className="text-orange-500 hover:text-orange-600 hover:bg-orange-50">
                            <MapPin className="w-5 h-5" />
                        </Button>
                        <Button variant="ghost" size="icon" type="button" className="text-yellow-500 hover:text-yellow-600 hover:bg-yellow-50">
                            <Smile className="w-5 h-5" />
                        </Button>
                        <div className="h-6 w-[1px] bg-border mx-1 hidden sm:block" />
                        <Select onValueChange={setCategory} value={category} disabled={isSubmitting}>
                            <SelectTrigger className="h-8 border-none bg-transparent hover:bg-accent text-xs font-semibold text-muted-foreground w-[130px] focus:ring-0">
                              <SelectValue placeholder="Topic" />
                            </SelectTrigger>
                            <SelectContent>
                              {categories.map(cat => (
                                <SelectItem key={cat} value={cat} className="text-xs">{cat}</SelectItem>
                              ))}
                            </SelectContent>
                        </Select>
                    </div>
                    
                    <Button 
                        type="submit" 
                        size="sm"
                        disabled={isSubmitting || (!content.trim() && !file)}
                        className={cn("rounded-full px-6 transition-all", isSubmitting ? "bg-muted" : "bg-primary")}
                    >
                        {isSubmitting ? (
                            <CircleDashed className="h-4 w-4 animate-spin" />
                        ) : (
                            <span className="font-bold">Post</span>
                        )}
                    </Button>
                </div>
            </form>
        </CardContent>
    </Card>
  );
}