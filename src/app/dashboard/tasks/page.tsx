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
import { tasks as allTasks, homes } from "@/lib/data";
import { isBefore, parseISO } from "date-fns";
import type { MaintenanceTask } from "@/types";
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

export default function TasksPage() {
    const now = new Date();
    
    const filteredTasks = {
      all: allTasks,
      upcoming: allTasks.filter(t => !t.completed && !isBefore(parseISO(t.dueDate), now)),
      overdue: allTasks.filter(t => !t.completed && isBefore(parseISO(t.dueDate), now)),
      done: allTasks.filter(t => t.completed),
    }

  return (
    <div className="space-y-4">
       <div className="flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight font-headline">Tasks</h1>
            <p className="text-muted-foreground">
              Manage all your home maintenance tasks.
            </p>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <Dialog>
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
                <AddTaskForm />
              </DialogContent>
            </Dialog>
          </div>
       </div>

      <Tabs defaultValue="all">
        <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4">
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="upcoming">Upcoming</TabsTrigger>
          <TabsTrigger value="overdue">Overdue {filteredTasks.overdue.length > 0 && <Badge variant="destructive" className="ml-2">{filteredTasks.overdue.length}</Badge>}</TabsTrigger>
          <TabsTrigger value="done">Done</TabsTrigger>
        </TabsList>
        <TabsContent value="all">
          <Card>
            <CardContent className="pt-6">
              <TaskList tasks={filteredTasks.all} homes={homes} />
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="upcoming">
          <Card>
            <CardContent className="pt-6">
              <TaskList tasks={filteredTasks.upcoming} homes={homes} />
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="overdue">
          <Card>
            <CardContent className="pt-6">
              <TaskList tasks={filteredTasks.overdue} homes={homes} />
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="done">
          <Card>
            <CardContent className="pt-6">
              <TaskList tasks={filteredTasks.done} homes={homes} />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
