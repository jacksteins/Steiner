import React from 'react';
import { clsx } from 'clsx';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'blue' | 'green' | 'yellow' | 'red' | 'purple' | 'gray' | 'orange';
  size?: 'sm' | 'md';
}

export function Badge({ children, variant = 'blue', size = 'sm' }: BadgeProps) {
  const variants = {
    blue: 'bg-blue-100 text-blue-800',
    green: 'bg-green-100 text-green-800',
    yellow: 'bg-yellow-100 text-yellow-800',
    red: 'bg-red-100 text-red-800',
    purple: 'bg-purple-100 text-purple-800',
    gray: 'bg-gray-100 text-gray-700',
    orange: 'bg-orange-100 text-orange-800',
  };
  return (
    <span
      className={clsx(
        'inline-flex items-center font-medium rounded-full',
        variants[variant],
        size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-3 py-1 text-sm'
      )}
    >
      {children}
    </span>
  );
}

export function RoleBadge({ role }: { role: string }) {
  if (role === 'ADMIN') return <Badge variant="purple">Admin</Badge>;
  if (role === 'TEACHER') return <Badge variant="blue">Teacher</Badge>;
  return <Badge variant="green">Student</Badge>;
}

export function GradeBadge({ percent }: { percent: number }) {
  let variant: 'green' | 'blue' | 'yellow' | 'red' = 'red';
  if (percent >= 90) variant = 'green';
  else if (percent >= 75) variant = 'blue';
  else if (percent >= 60) variant = 'yellow';
  return <Badge variant={variant} size="md">{percent}%</Badge>;
}
