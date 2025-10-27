
'use client';

import { CreatePostForm } from '@/components/community/create-post-form';
import { PostCard } from '@/components/community/post-card';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, limit } from 'firebase/firestore';
import { Skeleton } from '@/components/ui/skeleton';

export default function CommunityPage() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();

  const postsQuery = useMemoFirebase(() => {
    // Only create the query if the user is logged in and firestore is available.
    // The `isUserLoading` check is crucial to prevent this from running before auth is confirmed.
    if (!firestore || isUserLoading || !user) return null;
    return query(collection(firestore, 'communityPosts'), orderBy('createdAt', 'desc'), limit(20));
  }, [firestore, user, isUserLoading]);

  const { data: posts, isLoading: arePostsLoading } = useCollection(postsQuery);

  // The overall loading state depends on both user auth and post fetching.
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
              <button className="text-sm mt-4 font-semibold text-primary hover:underline">
                Back to Learning
              </button>
            </div>
        </div>

        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-2xl font-bold font-headline">Recent Posts</h2>
          {isLoading ? (
            <div className="space-y-4">
              <Skeleton className="h-24 w-full rounded-lg" />
              <Skeleton className="h-24 w-full rounded-lg" />
              <Skeleton className="h-24 w-full rounded-lg" />
            </div>
          ) : posts && posts.length > 0 ? (
            posts.map(post => (
              <PostCard key={post.id} post={post} />
            ))
          ) : (
            <div className="text-center py-16 text-muted-foreground border-2 border-dashed rounded-lg">
                <p>No posts yet. Be the first to start a conversation!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
