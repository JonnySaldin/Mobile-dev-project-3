
'use client';

import { useState } from 'react';
import {
  Card,
  CardContent,
} from "@/components/ui/card";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PlusCircle } from "lucide-react";
import { isBefore, parseISO } from "date-fns";
import type { MaintenanceTask, Home } from "@/types";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { AddTaskForm } from "@/components/add-task-form";
import { TaskList } from "@/components/task-list";
import { useUser, useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { collection, collectionGroup, query, where } from "firebase/firestore";
import { Skeleton } from '@/components/ui/skeleton';
import { ScrollArea } from '@/components/ui/scroll-area';

export default function TasksPage() {
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const { user, isUserLoading } = useUser();
    const firestore = useFirestore();

    const allTasksQuery = useMemoFirebase(
      () => {
        if (!user || !firestore) return null;
        // This query requires a composite index on the 'maintenanceTasks' collection group
        return query(collectionGroup(firestore, 'maintenanceTasks'), where('userId', '==', user.uid));
      },
      [user, firestore]
    );
    const { data: allTasks, isLoading: isLoadingTasks } = useCollection<MaintenanceTask>(allTasksQuery);

    const homesQuery = useMemoFirebase(
      () => {
        if (!user || !firestore) return null;
        return collection(firestore, `users/${user.uid}/homes`);
      },
      [user, firestore]
    );
    const { data: homes, isLoading: isLoadingHomes } = useCollection<Home>(homesQuery);
    
    const now = new Date();
    
    const filteredTasks = {
      all: allTasks || [],
      upcoming: allTasks?.filter(t => !t.completed && !isBefore(parseISO(t.dueDate), now)) || [],
      overdue: allTasks?.filter(t => !t.completed && isBefore(parseISO(t.dueDate), now)) || [],
      done: allTasks?.filter(t => t.completed) || [],
    }

    const isLoading = isLoadingTasks || isLoadingHomes || isUserLoading;

  return (
    <div className="flex flex-col h-full space-y-4">
       <div className="flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight font-headline">Tasks</h1>
            <p className="text-muted-foreground">
              Manage all your home maintenance tasks.
            </p>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button size="sm" className="h-8 gap-1">
                  <PlusCircle className="h-3.5 w-3.5" />
                  <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                    Add Task
                  </span>
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                  <DialogTitle>Add New Task</DialogTitle>
                  <DialogDescription>
                    Fill in the details for the new maintenance task.
                  </DialogDescription>
                </DialogHeader>
                <AddTaskForm onSave={() => setIsDialogOpen(false)} />
              </DialogContent>
            </Dialog>
          </div>
       </div>

      <Tabs defaultValue="all" className="flex-grow flex flex-col">
        <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4">
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="upcoming">Upcoming</TabsTrigger>
          <TabsTrigger value="overdue">Overdue {filteredTasks.overdue.length > 0 && <Badge variant="destructive" className="ml-2">{filteredTasks.overdue.length}</Badge>}</TabsTrigger>
          <TabsTrigger value="done">Done</TabsTrigger>
        </TabsList>
        
        <div className="flex-grow mt-4">
        {isLoading ? (
          <Card><CardContent className="pt-6"><Skeleton className="h-64 w-full" /></CardContent></Card>
        ) : (
        <>
          <TabsContent value="all" className="h-full">
            <Card className="h-full">
              <CardContent className="pt-6 h-full">
                <ScrollArea className="h-full pr-6 -mr-6">
                  <TaskList tasks={filteredTasks.all} homes={homes || []} />
                </ScrollArea>
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="upcoming" className="h-full">
            <Card className="h-full">
              <CardContent className="pt-6 h-full">
                <ScrollArea className="h-full pr-6 -mr-6">
                  <TaskList tasks={filteredTasks.upcoming} homes={homes || []} />
                </ScrollArea>
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="overdue" className="h-full">
            <Card className="h-full">
              <CardContent className="pt-6 h-full">
                <ScrollArea className="h-full pr-6 -mr-6">
                 <TaskList tasks={filteredTasks.overdue} homes={homes || []} />
                </ScrollArea>
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="done" className="h-full">
            <Card className="h-full">
              <CardContent className="pt-6 h-full">
                <ScrollArea className="h-full pr-6 -mr-6">
                  <TaskList tasks={filteredTasks.done} homes={homes || []} />
                </ScrollArea>
              </CardContent>
            </Card>
          </TabsContent>
        </>
        )}
        </div>
      </Tabs>
    </div>
  );
}
