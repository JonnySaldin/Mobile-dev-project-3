import {
  Card,
  CardContent,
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
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { MoreHorizontal, PlusCircle } from "lucide-react";
import { tasks as allTasks, homes } from "@/lib/data";
import { isBefore, parseISO } from "date-fns";
import Link from "next/link";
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

export default function TasksPage() {
    const now = new Date();
    const getStatus = (task: MaintenanceTask) => {
        if (task.completed) return "Done";
        if (isBefore(parseISO(task.dueDate), now)) return "Overdue";
        return "Upcoming";
    };

    const filteredTasks = {
      all: allTasks,
      upcoming: allTasks.filter(t => !t.completed && !isBefore(parseISO(t.dueDate), now)),
      overdue: allTasks.filter(t => !t.completed && isBefore(parseISO(t.dueDate), now)),
      done: allTasks.filter(t => t.completed),
    }

    const renderTable = (tasks: MaintenanceTask[]) => (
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
            const home = homes.find(h => h.id === task.homeId);
            const status = getStatus(task);
            return (
              <TableRow key={task.id}>
                <TableCell className="font-medium">
                  <Link href={`/dashboard/tasks/${task.id}`} className="hover:underline">
                    {task.taskName}
                  </Link>
                </TableCell>
                <TableCell className="hidden md:table-cell">{home?.name}</TableCell>
                <TableCell className="hidden md:table-cell">
                  <Badge variant={task.priority === "High" ? "destructive" : task.priority === "Medium" ? "secondary" : "outline"}>
                    {task.priority}
                  </Badge>
                </TableCell>
                  <TableCell className="hidden sm:table-cell">
                  <Badge variant={status === 'Done' ? 'default' : status === 'Overdue' ? 'destructive' : 'outline'}>
                      {status}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">{new Date(task.dueDate).toLocaleDateString()}</TableCell>
                  <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        aria-haspopup="true"
                        size="icon"
                        variant="ghost"
                      >
                        <MoreHorizontal className="h-4 w-4" />
                        <span className="sr-only">Toggle menu</span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuLabel>Actions</DropdownMenuLabel>
                       <DropdownMenuItem asChild>
                        <Link href={`/dashboard/tasks/${task.id}`}>View Details</Link>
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
              {renderTable(filteredTasks.all)}
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="upcoming">
          <Card>
            <CardContent className="pt-6">
              {renderTable(filteredTasks.upcoming)}
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="overdue">
          <Card>
            <CardContent className="pt-6">
              {renderTable(filteredTasks.overdue)}
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="done">
          <Card>
            <CardContent className="pt-6">
              {renderTable(filteredTasks.done)}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
