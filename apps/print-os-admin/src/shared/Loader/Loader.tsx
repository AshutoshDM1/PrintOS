import { Loader as EasyLoader, type LoaderProps } from '@/components/easy-ui/loader';
import { cn } from '@/lib/utils';

export type SharedLoaderProps = LoaderProps;

export function Loader({ variant = 'arc', size = 36, className, ...props }: SharedLoaderProps) {
  return (
    <EasyLoader
      variant={variant}
      size={size}
      className={cn('text-primary', className)}
      {...props}
    />
  );
}

export interface PageLoaderProps {
  label?: string;
  size?: number;
  className?: string;
}

export function PageLoader({ label = 'Loading...', size = 36, className }: PageLoaderProps) {
  return (
    <div className={cn('flex min-h-[240px] w-full items-center justify-center', className)}>
      <Loader variant="arc" size={size} label={label} />
    </div>
  );
}
