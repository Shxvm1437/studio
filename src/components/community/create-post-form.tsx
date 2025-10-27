'use client';

import { useUser, useFirestore, addDocumentNonBlocking } from '@/firebase';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { collection, serverTimestamp } from 'firebase/firestore';
import { useState } from 'react';
import { CircleDashed, Send } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';

function getInitials(name: string | null | undefined) {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
}

export function CreatePostForm() {
  const { user } = useUser();
  const firestore = useFirestore();
  const [content, setContent] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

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
    
    setIsSubmitting(true);
    try {
      const postsCollection = collection(firestore, 'communityPosts');
      await addDocumentNonBlocking(postsCollection, {
        authorId: user.uid,
        authorName: user.displayName,
        authorPhotoURL: user.photoURL,
        content: content.trim(),
        createdAt: serverTimestamp(),
      });
      setContent('');
      toast({ title: 'Post submitted!', description: 'Your question has been shared with the community.' });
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
            <CardTitle className="font-headline">Ask a Question</CardTitle>
            <CardDescription>Share a tip or ask for help from the community.</CardDescription>
        </CardHeader>
        <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
                 <div className="flex items-start space-x-4">
                    <Avatar className="h-10 w-10 border">
                        <AvatarImage src={user.photoURL || `https://picsum.photos/seed/${user.uid}/40/40`} alt={user.displayName || 'User'} />
                        <AvatarFallback>{getInitials(user.displayName)}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                        <Textarea
                            placeholder="What's on your mind? How can the community help?"
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                            className="min-h-[120px] text-base"
                            disabled={isSubmitting}
                        />
                    </div>
                </div>
                <div className="flex justify-end">
                    <Button type="submit" disabled={isSubmitting || content.trim().length < 10}>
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
