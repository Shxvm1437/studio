'use client';

import { useState } from 'react';
import { CreatePostForm } from '@/components/community/create-post-form';
import { PostCard } from '@/components/community/post-card';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, limit, where, QueryConstraint } from 'firebase/firestore';
import { Skeleton } from '@/components/ui/skeleton';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { TrendingUp, Users, MessageSquare } from 'lucide-react';

const categories = ["All", "Question", "Signing Tip", "Lesson Discussion", "General"];

export default function CommunityPage() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const [categoryFilter, setCategoryFilter] = useState('All');

  const postsQuery = useMemoFirebase(() => {
    if (!firestore || isUserLoading) return null;

    const postsCollection = collection(firestore, 'communityPosts');
    const constraints: QueryConstraint[] = [
        orderBy('createdAt', 'desc'),
        limit(30)
    ];

    if (categoryFilter !== 'All') {
        constraints.push(where('category', '==', categoryFilter));
    }

    return query(postsCollection, ...constraints);
  }, [firestore, isUserLoading, categoryFilter]);

  const { data: posts, isLoading: arePostsLoading } = useCollection(postsQuery);

  const isLoading = isUserLoading || arePostsLoading;

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b pb-4">
        <div>
          <h1 className="text-3xl font-bold font-headline tracking-tight">Community Feed</h1>
          <p className="text-muted-foreground">Connect, share, and learn with fellow signers.</p>
        </div>
        <div className="flex items-center gap-2">
           <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-[160px] h-9 bg-card">
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                {categories.map(cat => (
                  <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                ))}
              </SelectContent>
            </Select>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-6">
          <CreatePostForm />
          
          <div className="space-y-6">
            {isLoading ? (
              <div className="space-y-6">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="space-y-4">
                    <div className="flex items-center gap-3">
                      <Skeleton className="h-10 w-10 rounded-full" />
                      <div className="space-y-2">
                        <Skeleton className="h-4 w-24" />
                        <Skeleton className="h-3 w-16" />
                      </div>
                    </div>
                    <Skeleton className="h-[400px] w-full rounded-xl" />
                  </div>
                ))}
              </div>
            ) : posts && posts.length > 0 ? (
              posts.map(post => (
                <PostCard key={post.id} post={post} />
              ))
            ) : (
              <div className="text-center py-20 bg-card border rounded-xl shadow-sm">
                  <MessageSquare className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-20" />
                  <p className="text-lg font-medium">No posts yet in this category</p>
                  <p className="text-sm text-muted-foreground mt-1">Be the first to share something with the community!</p>
              </div>
            )}
          </div>
        </div>

        <div className="hidden lg:block lg:col-span-4 space-y-6">
          <div className="sticky top-4 space-y-6">
            <div className="p-6 border rounded-xl bg-card shadow-sm">
              <h3 className="font-bold text-lg flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-primary" />
                Community Trends
              </h3>
              <div className="mt-4 space-y-4">
                {["#ASLBasics", "#Fingerspelling", "#SigningTips", "#DeafCulture"].map((tag) => (
                  <div key={tag} className="flex justify-between items-center group cursor-pointer">
                    <span className="text-sm font-medium group-hover:text-primary transition-colors">{tag}</span>
                    <span className="text-xs text-muted-foreground">2.4k posts</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-6 border rounded-xl bg-card shadow-sm">
              <h3 className="font-bold text-lg flex items-center gap-2">
                <Users className="w-5 h-5 text-primary" />
                Suggested Signers
              </h3>
              <div className="mt-4 space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-accent animate-pulse" />
                      <div className="space-y-1">
                        <p className="text-xs font-bold">User_{i}42</p>
                        <p className="text-[10px] text-muted-foreground">Expert Signer</p>
                      </div>
                    </div>
                    <button className="text-xs font-bold text-primary hover:underline">Follow</button>
                  </div>
                ))}
              </div>
            </div>

            <div className="text-[10px] text-muted-foreground px-2 flex flex-wrap gap-x-3 gap-y-1">
              <span>About</span>
              <span>Help</span>
              <span>Privacy</span>
              <span>Terms</span>
              <span>&copy; 2024 SAMVEDNA FROM SOCIAL</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
