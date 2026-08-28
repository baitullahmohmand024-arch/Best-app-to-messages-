import React, { useState } from 'react';

interface AvatarProps {
  src?: string | null;
  name?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  online?: boolean;
  className?: string;
  onClick?: () => void;
}

const sizeClasses = {
  xs: 'w-7 h-7 text-xs',
  sm: 'w-9 h-9 text-sm',
  md: 'w-11 h-11 text-base',
  lg: 'w-14 h-14 text-lg',
  xl: 'w-20 h-20 text-2xl',
  '2xl': 'w-28 h-28 text-3xl',
};

const badgeSizeClasses = {
  xs: 'w-2 h-2 bottom-0 right-0 border',
  sm: 'w-2.5 h-2.5 bottom-0 right-0 border',
  md: 'w-3 h-3 bottom-0 right-0 border-2',
  lg: 'w-3.5 h-3.5 bottom-0.5 right-0.5 border-2',
  xl: 'w-4 h-4 bottom-1 right-1 border-2',
  '2xl': 'w-5 h-5 bottom-1.5 right-1.5 border-2',
};

export const Avatar: React.FC<AvatarProps> = ({
  src,
  name = 'User',
  size = 'md',
  online,
  className = '',
  onClick,
}) => {
  const [imageError, setImageError] = useState(false);

  const getInitials = (n: string) => {
    if (!n) return 'U';
    const parts = n.trim().split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return n.slice(0, 2).toUpperCase();
  };

  // Generate deterministic subtle background color based on name
  const getGradientForName = (n: string) => {
    let hash = 0;
    for (let i = 0; i < n.length; i++) {
      hash = n.charCodeAt(i) + ((hash << 5) - hash);
    }
    const gradients = [
      'from-zinc-800 to-zinc-950 text-zinc-200',
      'from-neutral-800 to-stone-900 text-stone-200',
      'from-slate-800 to-slate-950 text-slate-200',
      'from-zinc-700 to-zinc-900 text-zinc-100',
      'from-stone-800 to-neutral-900 text-stone-100',
    ];
    const index = Math.abs(hash) % gradients.length;
    return gradients[index];
  };

  const showImage = src && !imageError;

  return (
    <div
      id={`avatar-${name.toLowerCase().replace(/\s+/g, '-')}`}
      onClick={onClick}
      className={`relative inline-flex flex-shrink-0 items-center justify-center rounded-full overflow-hidden select-none ${
        sizeClasses[size]
      } ${onClick ? 'cursor-pointer transition-transform hover:scale-105 active:scale-95' : ''} ${className}`}
    >
      {showImage ? (
        <img
          src={src}
          alt={name}
          referrerPolicy="no-referrer"
          onError={() => setImageError(true)}
          className="w-full h-full object-cover rounded-full"
        />
      ) : (
        <div
          className={`w-full h-full flex items-center justify-center font-medium bg-gradient-to-br ${getGradientForName(
            name
          )} border border-white/10`}
        >
          <span>{getInitials(name)}</span>
        </div>
      )}

      {online !== undefined && (
        <span
          className={`absolute rounded-full ${badgeSizeClasses[size]} ${
            online ? 'bg-emerald-500 border-zinc-900 dark:border-zinc-950' : 'bg-zinc-500 border-zinc-900'
          }`}
        />
      )}
    </div>
  );
};
