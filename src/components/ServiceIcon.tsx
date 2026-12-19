import React from 'react';
import {
  Globe,
  Video,
  Database,
  Zap,
  Code,
  Server,
  Shield,
  Cpu,
  Settings,
  Layers,
  Briefcase,
  BarChart3,
  Wrench,
  Smartphone,
  type LucideIcon,
} from 'lucide-react';

export const SERVICE_ICON_OPTIONS = [
  'Globe',
  'Video',
  'Database',
  'Zap',
  'Code',
  'Server',
  'Shield',
  'Cpu',
  'Settings',
  'Layers',
  'Briefcase',
  'BarChart3',
  'Wrench',
  'Smartphone',
] as const;

export type ServiceIconName = (typeof SERVICE_ICON_OPTIONS)[number];

const ICON_MAP: Record<string, LucideIcon> = {
  Globe,
  Video,
  Database,
  Zap,
  Code,
  Server,
  Shield,
  Cpu,
  Settings,
  Layers,
  Briefcase,
  BarChart3,
  Wrench,
  Smartphone,
};

export const ServiceIcon: React.FC<{
  name?: string;
  size?: number;
  className?: string;
}> = ({ name, size = 24, className = '' }) => {
  const Icon = (name && ICON_MAP[name]) || Zap;
  return <Icon size={size} className={className} />;
};
