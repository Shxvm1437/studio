
'use client';

import { useState } from 'react';
import { CreatePostForm } from '@/components/community/create-post-form';
import { PostCard } from '@/components/community/post-card';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, limit, where, QueryConstraint } from 'firebase/firestore';
import { Skeleton } from '@/components/ui/skeleton';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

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
        limit(20)
    ];

    if (categoryFilter !== 'All') {
        constraints.push(where('category', '==', categoryFilter));
    }

    return query(postsCollection, ...constraints);
  }, [firestore, isUserLoading, categoryFilter]);

  const { data: posts, isLoading: arePostsLoading } = useCollection(postsQuery);

  const isLoading = isUserLoading || arePostsLoading;

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-3xl font-bold font-headline">Community Forum</h1>
        <p className="text-muted-foreground">
          A calm, distraction-free space to ask questions and share knowledge.
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-8 items-start">
        <div className="lg:col-span-1 space-y-6">
            <CreatePostForm />
            <div className="p-6 border rounded-lg bg-accent/50">
              <h3 className="font-bold text-lg text-accent-foreground">Welcome to the Community</h3>
              <p className="text-sm text-accent-foreground/80 mt-2">
                This is a safe space for learning. Ask questions, share tips, and collaborate with others. Remember to be kind and respectful.
              </p>
            </div>
        </div>

        <div className="lg:col-span-2 space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold font-headline">Recent Posts</h2>
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Filter by category" />
              </SelectTrigger>
              <SelectContent>
                {categories.map(cat => (
                  <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {isLoading ? (
            <div className="space-y-4">
              <Skeleton className="h-32 w-full rounded-lg" />
              <Skeleton className="h-32 w-full rounded-lg" />
              <Skeleton className="h-32 w-full rounded-lg" />
            </div>
          ) : posts && posts.length > 0 ? (
            posts.map(post => (
              <PostCard key={post.id} post={post} />
            ))
          ) : (
            <div className="text-center py-16 text-muted-foreground border-2 border-dashed rounded-lg">
                <p>No posts found for this category.</p>
                <p className="text-sm">Be the first to start a conversation!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
