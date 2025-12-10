
"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import { cn } from "@/lib/utils";
import { CalendarIcon } from "lucide-react";
import { Calendar } from "./ui/calendar";
import { format, parseISO } from "date-fns";
import { useAuth, useFirestore, updateDocumentNonBlocking } from "@/firebase";
import { doc } from "firebase/firestore";
import type { Home, MaintenanceTask } from "@/types";

const formSchema = z.object({
  taskName: z.string().min(3, "Task name is too short."),
  taskDescription: z.string().optional(),
  homeId: z.string({ required_error: "Please select a home." }),
  priority: z.enum(["Low", "Medium", "High"]),
  dueDate: z.date(),
  category: z.string().min(2, "Category is required."),
});

interface EditTaskFormProps {
    task: MaintenanceTask;
    homes: Home[];
    onSave?: () => void;
}

export function EditTaskForm({ task, homes, onSave }: EditTaskFormProps) {
  const { toast } = useToast();
  const auth = useAuth();
  const firestore = useFirestore();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
        taskName: task.taskName,
        taskDescription: task.taskDescription,
        homeId: task.homeId,
        priority: task.priority,
        dueDate: parseISO(task.dueDate),
        category: task.category,
    },
  });

  function onSubmit(values: z.infer<typeof formSchema>) {
     const currentUser = auth?.currentUser;
     if (!currentUser || !firestore) {
       toast({
        variant: "destructive",
        title: "Error",
        description: "You must be logged in to edit a task.",
      });
      return;
    }
    
    // If the home has changed, we would need to delete the old task and create a new one.
    // For simplicity, we'll assume homeId doesn't change or disable the field.
    if (values.homeId !== task.homeId) {
        toast({
            variant: 'destructive',
            title: 'Error',
            description: "Changing the home for a task is not supported yet. Please create a new task instead."
        });
        return;
    }

    const taskRef = doc(firestore, `users/${currentUser.uid}/homes/${task.homeId}/maintenanceTasks`, task.id);

    updateDocumentNonBlocking(taskRef, {
      ...values,
      dueDate: format(values.dueDate, 'yyyy-MM-dd'),
    });

    toast({
      title: "Task Updated",
      description: "The task has been successfully updated.",
    });

    onSave?.();
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
        <FormField
          control={form.control}
          name="taskName"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Task Name</FormLabel>
              <FormControl>
                <Input placeholder="e.g., Clean gutters" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="taskDescription"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description</FormLabel>
              <FormControl>
                <Textarea placeholder="Describe the task..." {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
         <FormField
          control={form.control}
          name="homeId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Home</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value} disabled>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a home" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {homes?.map(home => (
                    <SelectItem key={home.id} value={home.id}>{home.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="grid grid-cols-2 gap-4">
           <FormField
            control={form.control}
            name="priority"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Priority</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select priority" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="Low">Low</SelectItem>
                    <SelectItem value="Medium">Medium</SelectItem>
                    <SelectItem value="High">High</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
           <FormField
            control={form.control}
            name="category"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Category</FormLabel>
                <FormControl>
                    <Input placeholder="e.g., Plumbing" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
         <FormField
            control={form.control}
            name="dueDate"
            render={({ field }) => (
              <FormItem className="flex flex-col">
                <FormLabel>Due Date</FormLabel>
                <Popover>
                  <PopoverTrigger asChild>
                    <FormControl>
                      <Button
                        variant={"outline"}
                        className={cn(
                          "w-full pl-3 text-left font-normal",
                          !field.value && "text-muted-foreground"
                        )}
                      >
                        {field.value ? (
                          format(field.value, "PPP")
                        ) : (
                          <span>Pick a date</span>
                        )}
                        <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                      </Button>
                    </FormControl>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={field.value}
                      onSelect={field.onChange}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
                <FormMessage />
              </FormItem>
            )}
        />
        <Button type="submit" className="w-full">Save Changes</Button>
      </form>
    </Form>
  );
}
