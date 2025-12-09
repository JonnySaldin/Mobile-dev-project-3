'use client';

import { isBefore, parseISO } from 'date-fns';
import { CheckCircle, AlertTriangle, Clock } from 'lucide-react';
import type { MaintenanceTask } from '@/types';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

export type TaskStatus = 'Done' | 'Overdue' | 'Upcoming';

export const getTaskStatus = (
  task: Pick<MaintenanceTask, 'completed' | 'dueDate'>
): TaskStatus => {
  if (task.completed) return 'Done';
  if (isBefore(parseISO(task.dueDate), new Date())) return 'Overdue';
  return 'Upcoming';
};

const statusConfig = {
  Done: {
    text: 'Done',
    variant: 'default' as const,
    icon: <CheckCircle className="mr-2 h-4 w-4" />,
  },
  Overdue: {
    text: 'Overdue',
    variant: 'destructive' as const,
    icon: <AlertTriangle className="mr-2 h-4 w-4" />,
  },
  Upcoming: {
    text: 'Upcoming',
    variant: 'outline' as const,
    icon: <Clock className="mr-2 h-4 w-4" />,
  },
};

interface TaskStatusBadgeProps {
  task: Pick<MaintenanceTask, 'completed' | 'dueDate'>;
  className?: string;
  showIcon?: boolean;
}

export function TaskStatusBadge({
  task,
  className,
  showIcon = false,
}: TaskStatusBadgeProps) {
  const status = getTaskStatus(task);
  const { text, variant, icon } = statusConfig[status];

  return (
    <Badge variant={variant} className={cn('items-center', className)}>
      {showIcon && icon}
      {text}
    </Badge>
  );
}
