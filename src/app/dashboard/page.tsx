
"use client";

import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Wand2,
} from "lucide-react";
import Link from "next/link";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

import { isAfter, isBefore, parseISO } from "date-fns";
import { GenerateTasksForm } from "@/components/generate-tasks-form";
import { useUser, useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { collectionGroup, query, where } from "firebase/firestore";
import type { MaintenanceTask } from "@/types";
import { Skeleton } from "@/components/ui/skeleton";

export default function Dashboard() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();

  const allTasksQuery = useMemoFirebase(
    () => {
      if (!user || !firestore) return null;
      return query(collectionGroup(firestore, 'maintenanceTasks'), where('userId', '==', user.uid));
    },
    [user, firestore]
  );
  const { data: allTasks, isLoading: isLoadingTasks } = useCollection<MaintenanceTask>(allTasksQuery);

  const now = new Date();

  const upcomingTasks = allTasks
    ?.filter(
      (task) => !task.completed && isAfter(parseISO(task.dueDate), now)
    )
    .slice(0, 5) || [];

  const overdueTasks = allTasks?.filter(
    (task) => !task.completed && isBefore(parseISO(task.dueDate), now)
  ) || [];
  
  const totalTasks = allTasks?.length || 0;
  const completedTasks = allTasks?.filter(task => task.completed).length || 0;
  
  const isLoading = isLoadingTasks || isUserLoading;


  return (
    <>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight font-headline">
            Welcome back, {user?.displayName?.split(" ")[0] || 'User'}!
          </h1>
          <p className="text-muted-foreground">
            Here&apos;s a quick look at your home&apos;s health.
          </p>
        </div>
        <div>
          <Dialog>
            <DialogTrigger asChild>
              <Button>
                <Wand2 className="mr-2 h-4 w-4" />
                Get AI Recommendations
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[625px]">
              <DialogHeader>
                <DialogTitle>Personalized Maintenance Tasks</DialogTitle>
                <DialogDescription>
                  Provide some details, and our AI will generate a custom task
                  list for you.
                </DialogDescription>
              </DialogHeader>
              <GenerateTasksForm />
            </DialogContent>
          </Dialog>
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Overdue Tasks
            </CardTitle>
            <AlertTriangle className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            {isLoading ? <Skeleton className="h-7 w-10"/> : <div className="text-2xl font-bold text-destructive">{overdueTasks.length}</div>}
            <p className="text-xs text-muted-foreground">
              Require immediate attention
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Upcoming Tasks
            </CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoading ? <Skeleton className="h-7 w-10"/> : <div className="text-2xl font-bold">{upcomingTasks.length}</div> }
            <p className="text-xs text-muted-foreground">
              Due in the next 30 days
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Task Completion</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            {isLoading ? <Skeleton className="h-7 w-16"/> : <div className="text-2xl font-bold">{totalTasks > 0 ? `+${((completedTasks / totalTasks) * 100).toFixed(0)}%` : 'N/A'}</div> }
            <p className="text-xs text-muted-foreground">
              {completedTasks} of {totalTasks} tasks completed
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Recent Activity
            </CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">+5</div>
            <p className="text-xs text-muted-foreground">
              New tasks added this month
            </p>
          </CardContent>
        </Card>
      </div>
      <div className="grid gap-4 md:gap-8 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center">
            <div className="grid gap-2">
              <CardTitle>Upcoming Tasks</CardTitle>
              <CardDescription>
                Stay on top of your home maintenance.
              </CardDescription>
            </div>
            <Button asChild size="sm" className="ml-auto gap-1">
              <Link href="/dashboard/tasks">
                View All
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            {isLoading ? (
                <div>
                    <Skeleton className="h-8 w-full mb-2" />
                    <Skeleton className="h-8 w-full mb-2" />
                    <Skeleton className="h-8 w-full" />
                </div>
            ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Task</TableHead>
                  <TableHead className="hidden sm:table-cell">Priority</TableHead>
                  <TableHead className="text-right">Due Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {upcomingTasks.map((task) => (
                  <TableRow key={task.id}>
                    <TableCell>
                      <div className="font-medium">
                        <Link href={`/dashboard/tasks/${task.id}`} className="hover:underline">
                          {task.taskName}
                        </Link>
                      </div>
                      <div className="hidden text-sm text-muted-foreground md:inline">
                        {task.category}
                      </div>
                    </TableCell>
                    <TableCell className="hidden sm:table-cell">
                      <Badge
                        className="text-xs"
                        variant={
                          task.priority === "High" ? "destructive" : "outline"
                        }
                      >
                        {task.priority}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      {new Date(task.dueDate).toLocaleDateString()}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            )}
          </CardContent>
        </Card>
        
        <Card>
            <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
                <CardDescription>
                    Logs of completed tasks and updates.
                </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4">
            <div className=" flex items-center gap-4">
              <Avatar className="hidden h-9 w-9 sm:flex">
                <AvatarImage src={user?.photoURL || undefined} alt="Avatar" />
                <AvatarFallback>{user?.displayName?.charAt(0) || 'U'}</AvatarFallback>
              </Avatar>
              <div className="grid gap-1">
                <p className="text-sm font-medium leading-none">
                  You completed "Test Smoke Detectors".
                </p>
                <p className="text-sm text-muted-foreground">
                    For Downtown Condo
                </p>
              </div>
              <div className="ml-auto text-sm text-muted-foreground">
                {new Date().toLocaleDateString()}
              </div>
            </div>
            <div className=" flex items-center gap-4">
              <Avatar className="hidden h-9 w-9 sm:flex">
                <AvatarImage src="/avatars/02.png" alt="Avatar" />
                <AvatarFallback>AI</AvatarFallback>
              </Avatar>
              <div className="grid gap-1">
                <p className="text-sm font-medium leading-none">
                  AI generated 3 new tasks for Fall.
                </p>
                 <p className="text-sm text-muted-foreground">
                    For Primary Residence
                </p>
              </div>
              <div className="ml-auto text-sm text-muted-foreground">
                2 days ago
              </div>
            </div>
            </CardContent>
        </Card>
      </div>
    </>
  );
}

    