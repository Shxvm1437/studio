import Image from 'next/image';
import { cn } from '@/lib/utils';

export function Logo({ className }: { className?: string }) {
  return (
    <Image
      src="https://res.cloudinary.com/dccckximg/image/upload/v1761579950/logo_2_aep6ce.png"
      alt="SAMVEDNA Logo"
      width={100}
      height={100}
      className={cn('w-6 h-6', className)}
    />
  );
}
