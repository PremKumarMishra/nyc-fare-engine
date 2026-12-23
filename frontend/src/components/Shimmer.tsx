interface ShimmerProps {
  className?: string;
}

export function Shimmer({ className = "h-4 w-full rounded" }: ShimmerProps) 
{
    return (
        <div className={`relative overflow-hidden bg-slate-200 dark:bg-slate-700 ${className}`}>
            <div className="absolute inset-0 -translate-x-full animate-shimmer bg-gradient-to-r from-transparent dark:via-white/10 via-white/60 to-transparent" />
        </div>
    );
}
