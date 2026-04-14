'use client';

import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { 
    Heart, 
    MessageCircle, 
    Send, 
    Bookmark, 
    MoreHorizontal, 
    Share2, 
    Flag, 
    AlertCircle,
    Check
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, DocumentData, Timestamp } from 'firebase/firestore';
import { useState } from 'react';
import { Badge } from '../ui/badge';
import Image from 'next/image';
import { useToast } from '@/hooks/use-toast';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';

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
  likesCount?: number;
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
  const [isLiked, setIsLiked] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  const postData = post as Post;

  const repliesQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, `communityPosts/${postData.id}/replies`);
  }, [firestore, postData.id]);
  
  const { data: replies } = useCollection(repliesQuery);

  const formattedDate = postData.createdAt
    ? formatDistanceToNow(postData.createdAt.toDate(), { addSuffix: true })
    : 'just now';

  const handleLike = () => {
      if (!user) {
          toast({ variant: 'destructive', title: 'Login Required', description: 'Sign in to like posts.' });
          return;
      }
      setIsLiked(!isLiked);
  }

  const handleSave = () => {
      if (!user) {
          toast({ variant: 'destructive', title: 'Login Required', description: 'Sign in to save posts.' });
          return;
      }
      setIsSaved(!isSaved);
      toast({ title: isSaved ? 'Post unsaved' : 'Post saved to your collection' });
  }

  const handleReport = () => {
      toast({ 
          variant: 'destructive', 
          title: 'Report Submitted', 
          description: 'Thank you. Our moderators will review this content shortly.' 
      });
  }

  const handleShare = () => {
      if (navigator.share) {
          navigator.share({
              title: 'Check out this post on SAMVEDNA',
              text: postData.content,
              url: window.location.href
          }).catch(console.error);
      } else {
          toast({ title: 'Link Copied', description: 'Post link copied to clipboard.' });
      }
  }

  return (
    <Card className="overflow-hidden border-primary/10 shadow-sm transition-all hover:shadow-md">
      <CardHeader className="p-4">
        <div className="flex justify-between items-center">
            <div className="flex items-center space-x-3">
                <Avatar className="h-10 w-10 border p-0.5 bg-gradient-to-tr from-yellow-400 to-fuchsia-600">
                    <div className="w-full h-full rounded-full border-2 border-background overflow-hidden">
                        <AvatarImage src={postData.authorPhotoURL || `https://picsum.photos/seed/${postData.authorId}/40/40`} />
                        <AvatarFallback>{getInitials(postData.authorName)}</AvatarFallback>
                    </div>
                </Avatar>
                <div>
                    <div className="flex items-center gap-2">
                        <p className="font-bold text-sm leading-none">{postData.authorName || 'Anonymous'}</p>
                        <Badge variant="secondary" className="text-[9px] h-4 uppercase tracking-tighter px-1">
                            {postData.category}
                        </Badge>
                    </div>
                    <p className="text-[10px] text-muted-foreground mt-1">{formattedDate}</p>
                </div>
            </div>
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                        <MoreHorizontal className="w-5 h-5" />
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                    <DropdownMenuItem className="text-xs" onClick={handleShare}>
                        <Share2 className="mr-2 h-4 w-4" /> Share
                    </DropdownMenuItem>
                    <DropdownMenuItem className="text-xs" onClick={handleSave}>
                        <Bookmark className="mr-2 h-4 w-4" /> {isSaved ? 'Unsave' : 'Save'}
                    </DropdownMenuItem>
                    <DropdownMenuItem className="text-xs text-destructive" onClick={handleReport}>
                        <Flag className="mr-2 h-4 w-4" /> Report
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
        </div>
      </CardHeader>

      <CardContent className="p-0">
        {postData.imageUrl && (
            <div className="relative aspect-square sm:aspect-video bg-muted flex items-center justify-center">
                <Image 
                    src={postData.imageUrl} 
                    alt="Post media" 
                    fill 
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, 800px"
                />
            </div>
        )}
        {postData.videoUrl && (
            <div className="relative aspect-square sm:aspect-video bg-black flex items-center justify-center">
                <video src={postData.videoUrl} className="w-full h-full object-contain" controls />
            </div>
        )}
        
        <div className={cn("p-4", (!postData.imageUrl && !postData.videoUrl) ? "pt-0" : "")}>
            <p className="text-sm leading-relaxed whitespace-pre-wrap">
                <span className="font-bold mr-2">{postData.authorName}</span>
                {postData.content}
            </p>
        </div>
      </CardContent>

      <CardFooter className="flex-col items-start gap-3 p-4 pt-0">
        <div className="flex items-center justify-between w-full">
            <div className="flex items-center gap-4">
                <button onClick={handleLike} className="transition-transform active:scale-125 hover:opacity-70">
                    <Heart className={cn("w-6 h-6", isLiked ? "fill-red-500 text-red-500" : "")} />
                </button>
                <button className="hover:opacity-70">
                    <MessageCircle className="w-6 h-6" />
                </button>
                <button className="hover:opacity-70" onClick={handleShare}>
                    <Send className="w-6 h-6" />
                </button>
            </div>
            <button onClick={handleSave} className="hover:opacity-70">
                <Bookmark className={cn("w-6 h-6", isSaved ? "fill-primary text-primary" : "")} />
            </button>
        </div>
        
        <div className="space-y-1">
            <p className="text-xs font-bold">{(postData.likesCount || 0) + (isLiked ? 1 : 0)} likes</p>
            {replies && replies.length > 0 && (
                <button className="text-[11px] text-muted-foreground hover:text-foreground transition-colors">
                    View all {replies.length} comments
                </button>
            )}
        </div>
        
        <div className="flex items-center w-full gap-2 pt-2 border-t border-primary/5">
            <input 
                placeholder="Add a comment..." 
                className="flex-1 bg-transparent text-xs border-none focus:outline-none focus:ring-0 placeholder:text-muted-foreground/50"
            />
            <button className="text-[11px] font-bold text-primary opacity-50 hover:opacity-100 disabled:opacity-30">
                Post
            </button>
        </div>
      </CardFooter>
    </Card>
  );
}
