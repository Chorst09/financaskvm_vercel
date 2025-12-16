'use client';

import { Menu } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface MobileHeaderProps {
  title: string;
  onMenuClick: () => void;
}

export function MobileHeader({ title, onMenuClick }: MobileHeaderProps) {
  return (
    <div className="md:hidden bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 p-3 flex items-center justify-between sticky top-0 z-30">
      <Button
        variant="ghost"
        size="sm"
        onClick={onMenuClick}
        className="p-2"
      >
        <Menu className="h-5 w-5" />
      </Button>
      <h1 className="text-lg font-semibold text-gray-900 dark:text-gray-100 truncate">
        {title}
      </h1>
      <div className="w-9" /> {/* Spacer para centralizar o título */}
    </div>
  );
}