import React from 'react';
import * as Icons from 'lucide-react';

interface IconRendererProps {
  name: string;
  className?: string;
}

export const IconRenderer: React.FC<IconRendererProps> = ({ name, className = 'w-5 h-5' }) => {
  // Map or fallback
  const LucideIcon = (Icons as Record<string, any>)[name] || Icons.Cpu;
  return <LucideIcon className={className} />;
};
