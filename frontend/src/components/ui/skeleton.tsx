import { cn } from "@/lib/utils";

interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'circular' | 'text' | 'button';
  count?: number;
}

/**
 * Skeleton loader component - creates perceived performance improvements
 * Used in Myntra, Nykaa, and modern ecommerce platforms
 */
function Skeleton({ className, variant = 'default', count = 1, ...props }: SkeletonProps) {
  const variants = {
    default: 'h-12 w-full rounded-md',
    circular: 'h-10 w-10 rounded-full',
    text: 'h-4 w-full rounded-md',
    button: 'h-10 w-32 rounded-lg',
  };

  const skeletons = Array.from({ length: count }).map((_, i) => (
    <div
      key={i}
      className={cn(
        'animate-pulse bg-gradient-to-r from-muted via-muted to-muted-foreground/20 rounded-md',
        variants[variant],
        className
      )}
      {...props}
    />
  ));

  return <>{skeletons}</>;
}

/**
 * Product card skeleton for loading state
 */
export const ProductCardSkeleton = () => (
  <div className="space-y-2">
    {/* Image */}
    <div className="relative aspect-[3/4] overflow-hidden rounded-lg bg-muted animate-pulse" />
    {/* Content */}
    <Skeleton variant="text" className="w-3/4" />
    <Skeleton variant="text" className="w-1/2" />
    <div className="flex gap-2">
      <Skeleton variant="text" className="w-1/3" />
      <Skeleton variant="text" className="w-1/4" />
    </div>
  </div>
);

/**
 * Grid skeleton for product listings
 */
export const ProductGridSkeleton = ({ count = 12 }: { count?: number }) => (
  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-3 lg:gap-4">
    {Array.from({ length: count }).map((_, i) => (
      <ProductCardSkeleton key={i} />
    ))}
  </div>
);

/**
 * Header skeleton
 */
export const HeaderSkeleton = () => (
  <div className="space-y-3 py-4">
    <Skeleton className="h-6 w-1/3" />
    <Skeleton className="h-4 w-2/3" />
  </div>
);

export { Skeleton };
