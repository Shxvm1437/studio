
'use client';

import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { ThumbsUp, Lightbulb, MessageSquare, Check, Send } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, DocumentData, Timestamp } from 'firebase/firestore';
import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '../ui/badge';
import Image from 'next/image';

type Post = {
  id: string;
  authorId: string;
  authorName: string;
  authorPhotoURL: string;
  content: string;
  category: string;
  imageUrl?: string;
  videoUrl?: string;
  createdAt: Timestamp;
};

function getInitials(name: string | null | undefined): string {
    if (!name) return 'U';
    const names = name.split(' ');
    if (names.length > 1) {
        return `${names[0][0]}${names[names.length - 1][0]}`.toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
}


export function PostCard({ post }: { post: DocumentData | Post }) {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [activeReaction, setActiveReaction] = useState<string | null>(null);

  const postData = post as Post;

  const repliesQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, `communityPosts/${postData.id}/replies`);
  }, [firestore, postData.id]);
  
  const { data: replies } = useCollection(repliesQuery);

  const formattedDate = postData.createdAt 
    ? formatDistanceToNow(postData.createdAt.toDate(), { addSuffix: true })
    : 'just now';

  const handleReaction = (reaction: string) => {
      if (!user) {
          toast({ variant: 'destructive', title: 'Please log in to react.' });
          return;
      }
      setActiveReaction(activeReaction === reaction ? null : reaction);
      // In a real app, you might save this reaction to Firestore
  }

  const handleMessage = () => {
    toast({ title: 'Coming Soon!', description: 'Direct messaging will be available in a future update.' });
  }

  return (
    <Card className="hover:bg-card/95 transition-colors">
      <CardHeader>
        <div className="flex justify-between items-start">
            <div className="flex items-center space-x-3">
            <Avatar className="h-10 w-10 border">
                <AvatarImage src={postData.authorPhotoURL || `https://picsum.photos/seed/${postData.authorId}/40/40`} alt={postData.authorName || 'User'} />
                <AvatarFallback>{getInitials(postData.authorName)}</AvatarFallback>
            </Avatar>
            <div>
                <p className="font-semibold">{postData.authorName || 'Anonymous'}</p>
                <p className="text-xs text-muted-foreground">{formattedDate}</p>
            </div>
            </div>
            <Badge variant="secondary">{postData.category}</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-base whitespace-pre-wrap">{postData.content}</p>
        {postData.imageUrl && (
            <div className="relative aspect-video rounded-lg overflow-hidden border">
                <Image src={postData.imageUrl} alt="Post image" fill className="object-cover" />
            </div>
        )}
        {postData.videoUrl && (
            <div className="relative aspect-video rounded-lg overflow-hidden border bg-black">
                <video src={postData.videoUrl} className="w-full h-full" controls />
            </div>
        )}
      </CardContent>
      <CardFooter className="flex-wrap justify-between items-center gap-2">
        <div className="flex items-center gap-2 text-muted-foreground">
           <Button variant={activeReaction === 'thank' ? 'secondary' : 'ghost'} size="sm" className="gap-2" onClick={() => handleReaction('thank')}>
            <Check size={16} /> <span className="hidden sm:inline">Thank You</span>
          </Button>
           <Button variant={activeReaction === 'good' ? 'secondary' : 'ghost'} size="sm" className="gap-2" onClick={() => handleReaction('good')}>
            <ThumbsUp size={16} /> <span className="hidden sm:inline">Good Sign</span>
          </Button>
           <Button variant={activeReaction === 'helpful' ? 'secondary' : 'ghost'} size="sm" className="gap-2" onClick={() => handleReaction('helpful')}>
            <Lightbulb size={16} /> <span className="hidden sm:inline">Helpful</span>
          </Button>
        </div>
        <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" className="gap-2" onClick={handleMessage}>
                <Send size={16} />
                <span className="hidden sm:inline">Message</span>
            </Button>
            <Button variant="outline" size="sm" className="gap-2">
            <MessageSquare size={16} />
            <span>{replies?.length || 0} Replies</span>
            </Button>
        </div>
      </CardFooter>
    </Card>
  );
}
