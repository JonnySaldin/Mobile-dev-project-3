'use client';

import Link from 'next/link';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { MoreHorizontal } from 'lucide-react';
import type { MaintenanceTask, Home } from '@/types';
import { TaskStatusBadge, getTaskStatus } from './ui/task-status-badge';

interface TaskListProps {
  tasks: MaintenanceTask[];
  homes: Home[];
}

export function TaskList({ tasks, homes }: TaskListProps) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Task</TableHead>
          <TableHead className="hidden md:table-cell">Home</TableHead>
          <TableHead className="hidden md:table-cell">Priority</TableHead>
          <TableHead className="hidden sm:table-cell">Status</TableHead>
          <TableHead className="text-right">Due Date</TableHead>
          <TableHead>
            <span className="sr-only">Actions</span>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {tasks.map((task) => {
          const home = homes.find((h) => h.id === task.homeId);
          return (
            <TableRow key={task.id}>
              <TableCell className="font-medium">
                <Link
                  href={`/dashboard/tasks/${task.id}`}
                  className="hover:underline"
                >
                  {task.taskName}
                </Link>
              </TableCell>
              <TableCell className="hidden md:table-cell">
                {home?.name}
              </TableCell>
              <TableCell className="hidden md:table-cell">
                <Badge
                  variant={
                    task.priority === 'High'
                      ? 'destructive'
                      : task.priority === 'Medium'
                      ? 'secondary'
                      : 'outline'
                  }
                >
                  {task.priority}
                </Badge>
              </TableCell>
              <TableCell className="hidden sm:table-cell">
                <TaskStatusBadge task={task} />
              </TableCell>
              <TableCell className="text-right">
                {new Date(task.dueDate).toLocaleDateString()}
              </TableCell>
              <TableCell>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button aria-haspopup="true" size="icon" variant="ghost">
                      <MoreHorizontal className="h-4 w-4" />
                      <span className="sr-only">Toggle menu</span>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuLabel>Actions</DropdownMenuLabel>
                    <DropdownMenuItem asChild>
                      <Link href={`/dashboard/tasks/${task.id}`}>
                        View Details
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem>Mark as complete</DropdownMenuItem>
                    <DropdownMenuItem>Edit</DropdownMenuItem>
                    <DropdownMenuItem>Delete</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
