'use client';

import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { ThumbsUp, Lightbulb, MessageSquare, Check, User } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, DocumentData, Timestamp } from 'firebase/firestore';

type Post = {
  id: string;
  authorId: string;
  authorName: string;
  authorPhotoURL: string;
  content: string;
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

  const postData = post as Post;

  const repliesQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, `communityPosts/${postData.id}/replies`);
  }, [firestore, postData.id]);
  
  const { data: replies } = useCollection(repliesQuery);

  const formattedDate = postData.createdAt 
    ? formatDistanceToNow(postData.createdAt.toDate(), { addSuffix: true })
    : 'just now';

  return (
    <Card className="hover:bg-card/95 transition-colors">
      <CardHeader>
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
      </CardHeader>
      <CardContent>
        <p className="text-base whitespace-pre-wrap">{postData.content}</p>
      </CardContent>
      <CardFooter className="flex justify-between items-center">
        <div className="flex items-center gap-4 text-muted-foreground">
           <Button variant="ghost" size="sm" className="gap-2">
            <Check size={16} /> <span className="hidden sm:inline">Thank You</span>
          </Button>
           <Button variant="ghost" size="sm" className="gap-2">
            <ThumbsUp size={16} /> <span className="hidden sm:inline">Good Sign</span>
          </Button>
           <Button variant="ghost" size="sm" className="gap-2">
            <Lightbulb size={16} /> <span className="hidden sm:inline">Helpful</span>
          </Button>
        </div>
         <Button variant="outline" size="sm" className="gap-2">
          <MessageSquare size={16} />
          <span>{replies?.length || 0} Replies</span>
        </Button>
      </CardFooter>
    </Card>
  );
}
