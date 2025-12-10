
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
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { MoreHorizontal } from 'lucide-react';
import type { MaintenanceTask, Home } from '@/types';
import { TaskStatusBadge } from './ui/task-status-badge';
import {
  useAuth,
  useFirestore,
  updateDocumentNonBlocking,
  deleteDocumentNonBlocking,
} from '@/firebase';
import { doc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from './ui/alert-dialog';

interface TaskListProps {
  tasks: MaintenanceTask[];
  homes: Home[];
}

export function TaskList({ tasks, homes }: TaskListProps) {
  const auth = useAuth();
  const firestore = useFirestore();
  const { toast } = useToast();

  const handleToggleComplete = (task: MaintenanceTask) => {
    if (!auth?.currentUser || !firestore) return;

    const taskRef = doc(
      firestore,
      `users/${auth.currentUser.uid}/homes/${task.homeId}/maintenanceTasks`,
      task.id
    );
    updateDocumentNonBlocking(taskRef, { completed: !task.completed });
    toast({
      title: `Task ${task.completed ? 'marked as incomplete' : 'completed'}!`,
    });
  };

  const handleDelete = (task: MaintenanceTask) => {
    if (!auth?.currentUser || !firestore) return;
    const taskRef = doc(
      firestore,
      `users/${auth.currentUser.uid}/homes/${task.homeId}/maintenanceTasks`,
      task.id
    );
    deleteDocumentNonBlocking(taskRef);
    toast({
      title: 'Task Deleted',
      description: `${task.taskName} has been removed.`,
    });
  };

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
                <AlertDialog>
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
                      <DropdownMenuItem
                        onClick={() => handleToggleComplete(task)}
                      >
                        {task.completed
                          ? 'Mark as incomplete'
                          : 'Mark as complete'}
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <AlertDialogTrigger asChild>
                        <DropdownMenuItem className="text-destructive">
                          Delete
                        </DropdownMenuItem>
                      </AlertDialogTrigger>
                    </DropdownMenuContent>
                  </DropdownMenu>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This will permanently delete the task "{task.taskName}". This action cannot be undone.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={() => handleDelete(task)}>Continue</AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
