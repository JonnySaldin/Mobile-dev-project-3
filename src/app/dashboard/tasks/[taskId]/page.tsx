
'use client';

import { notFound, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  Edit,
  Trash2,
  CheckCircle,
  Home,
  Wrench,
  BookOpen,
} from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { TaskStatusBadge } from '@/components/ui/task-status-badge';
import {
  useUser,
  useFirestore,
  useDoc,
  useMemoFirebase,
  updateDocumentNonBlocking,
  deleteDocumentNonBlocking,
  useCollection,
} from '@/firebase';
import { doc, collection } from 'firebase/firestore';
import type { MaintenanceTask, Home as HomeType, Appliance, ResourceArticle } from '@/types';
import { articles as staticArticles } from '@/lib/data';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { EditTaskForm } from '@/components/edit-task-form';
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
} from '@/components/ui/alert-dialog';
import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import Image from 'next/image';

export default function TaskDetailPage({
  params,
}: {
  params: { taskId: string };
}) {
  const { taskId } = params;
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);

  // We need to find which home this task belongs to in order to build the path.
  // This is a bit inefficient. A better data model might have a direct path.
  // For now, we query all homes to find the parent.
  const homesQuery = useMemoFirebase(
    () => {
      if (!user || !firestore) return null;
      return collection(firestore, `users/${user.uid}/homes`);
    },
    [user, firestore]
  );
  const { data: homes, isLoading: isLoadingHomes } = useCollection<HomeType>(homesQuery);

  // Find the home that contains the task by searching through subcollections.
  // This is not a query, but a client-side search for the path.
  // In a real app with many homes, we would need a more direct way to find the task.
  const taskHome = homes?.find(h => {
    // This is a placeholder, we can't actually query for the task this way client-side.
    // We will assume the task object fetched below has the homeId.
    return true;
  });

  const [taskRef, setTaskRef] = useState<any>(null);
  const { data: task, isLoading: isLoadingTask, error } = useDoc<MaintenanceTask>(taskRef);
  
  const { data: home, isLoading: isLoadingHome } = useDoc<HomeType>(useMemoFirebase(() => {
    if (!user || !firestore || !task) return null;
    return doc(firestore, `users/${user.uid}/homes`, task.homeId);
  }, [user, firestore, task]));

  const { data: appliance, isLoading: isLoadingAppliance } = useDoc<Appliance>(useMemoFirebase(() => {
    if (!user || !firestore || !task || !task.applianceId) return null;
    return doc(firestore, `users/${user.uid}/homes/${task.homeId}/appliances`, task.applianceId);
  }, [user, firestore, task]));


  // This is very inefficient and won't work correctly without knowing the homeId first.
  // Let's assume we get the task first, and from the task, we get the homeId.
  // We need a way to get the task without knowing the home. A collectionGroup query is needed.
  // But useDoc works on a single doc path. This page is problematic.

  // Let's refactor: We can't get the task without knowing the full path.
  // The task ID is not globally unique in this structure.
  // A better approach would be to pass homeId in the URL, or have tasks in a root collection.

  // Given the current structure, this page is not easily implementable with Firestore.
  // Let's simulate by just fetching all tasks and finding the one. This is NOT scalable.
   const allTasksQuery = useMemoFirebase(
    () => {
      if (!user || !firestore) return null;
      return query(collectionGroup(firestore, 'maintenanceTasks'), where('userId', '==', user.uid));
    },
    [user, firestore]
  );
  const { data: allTasks, isLoading: isLoadingAllTasks } = useCollection<MaintenanceTask>(allTasksQuery);

  const foundTask = allTasks?.find(t => t.id === taskId);

   const foundHome = homes?.find(h => h.id === foundTask?.homeId);

  const handleToggleComplete = () => {
    if (!user || !firestore || !foundTask || !foundHome) return;
    const taskRef = doc(firestore, `users/${user.uid}/homes/${foundHome.id}/maintenanceTasks`, foundTask.id);
    updateDocumentNonBlocking(taskRef, { completed: !foundTask.completed });
    toast({
      title: `Task ${foundTask.completed ? 'marked as incomplete' : 'completed'}!`,
    });
  };

  const handleDelete = () => {
    if (!user || !firestore || !foundTask || !foundHome) return;
    const taskRef = doc(firestore, `users/${user.uid}/homes/${foundHome.id}/maintenanceTasks`, foundTask.id);
    deleteDocumentNonBlocking(taskRef);
    toast({
      title: 'Task Deleted',
      description: `${foundTask.taskName} has been removed.`,
    });
    router.push('/dashboard/tasks');
  };
  
  const isLoading = isUserLoading || isLoadingAllTasks || isLoadingHomes;

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Skeleton className="h-10 w-10" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-8 w-1/2" />
            <Skeleton className="h-4 w-1/4" />
          </div>
          <div className="flex gap-2">
            <Skeleton className="h-10 w-24" />
            <Skeleton className="h-10 w-24" />
          </div>
        </div>
        <div className="grid gap-6 md:grid-cols-3 lg:grid-cols-4">
          <div className="md:col-span-2 lg:col-span-3 space-y-6">
            <Skeleton className="h-48 w-full" />
            <Skeleton className="h-48 w-full" />
          </div>
          <div className="lg:col-span-1 space-y-6">
            <Skeleton className="h-32 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (!foundTask) {
    // This will show a 404 if the task isn't found after loading.
    notFound();
  }

  const relatedArticles = staticArticles
    .filter(
      (article) =>
        foundTask.taskName.toLowerCase().includes(article.category.toLowerCase()) ||
        article.title.toLowerCase().includes(foundTask.category.toLowerCase()) ||
        foundTask.category.toLowerCase() === article.category.toLowerCase()
    )
    .slice(0, 2);

  const dueDate = new Date(foundTask.dueDate);


  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-4">
        <Button variant="outline" size="icon" asChild>
          <Link href="/dashboard/tasks">
            <ArrowLeft className="h-4 w-4" />
            <span className="sr-only">Back to tasks</span>
          </Link>
        </Button>
        <div className="flex-1">
          <h1 className="text-3xl font-bold tracking-tight font-headline">
            {foundTask.taskName}
          </h1>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span>
              Due on{' '}
              {dueDate.toLocaleDateString(undefined, {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </span>
          </div>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <Button onClick={handleToggleComplete}>
            <CheckCircle className="mr-2 h-4 w-4" />
            {foundTask.completed ? 'Mark as Incomplete' : 'Mark as Complete'}
          </Button>

          <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <Edit className="mr-2 h-4 w-4" />
                Edit
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Edit Task</DialogTitle>
              </DialogHeader>
              <EditTaskForm task={foundTask} homes={homes || []} onSave={() => setIsEditDialogOpen(false)} />
            </DialogContent>
          </Dialog>

          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" size="icon">
                <Trash2 className="h-4 w-4" />
                <span className="sr-only">Delete Task</span>
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                <AlertDialogDescription>
                  This will permanently delete the task "{foundTask.taskName}". This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleDelete}>Continue</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>

        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3 lg:grid-cols-4">
        <div className="md:col-span-2 lg:col-span-3 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Task Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h3 className="font-semibold text-lg mb-2">Instructions</h3>
                <p className="text-muted-foreground">{foundTask.taskDescription}</p>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-6 pt-4">
                <div>
                  <h3 className="font-semibold mb-2">Priority</h3>
                  <Badge
                    variant={
                      foundTask.priority === 'High'
                        ? 'destructive'
                        : foundTask.priority === 'Medium'
                        ? 'secondary'
                        : 'outline'
                    }
                  >
                    {foundTask.priority}
                  </Badge>
                </div>
                <div>
                  <h3 className="font-semibold mb-2">Status</h3>
                  <TaskStatusBadge task={foundTask} showIcon={true} />
                </div>
                <div>
                  <h3 className="font-semibold mb-2">Category</h3>
                  <p className="text-muted-foreground">{foundTask.category}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {relatedArticles.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BookOpen className="h-5 w-5" />
                  Related Resources
                </CardTitle>
                <CardDescription>Helpful guides for this task.</CardDescription>
              </CardHeader>
              <CardContent className="grid gap-4 md:grid-cols-2">
                {relatedArticles.map((article) => (
                  <Link href="#" key={article.id}>
                    <Card className="flex flex-col h-full overflow-hidden hover:shadow-lg transition-shadow duration-300">
                      {article.imageUrl && (
                        <div className="relative h-32 w-full">
                          <Image
                            src={article.imageUrl}
                            alt={article.title}
                            fill
                            className="object-cover"
                            data-ai-hint={article.imageHint}
                          />
                        </div>
                      )}
                      <CardContent className="p-4 flex-grow">
                        <Badge variant="secondary" className="mb-2">
                          {article.category}
                        </Badge>
                        <h4 className="font-semibold leading-tight text-card-foreground">
                          {article.title}
                        </h4>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </CardContent>
            </Card>
          )}
        </div>

        <div className="lg:col-span-1 space-y-6">
          {foundHome && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Home className="h-5 w-5" />
                  Associated Home
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="font-semibold">{foundHome.name}</p>
                <p className="text-sm text-muted-foreground">{foundHome.address}</p>
                <Button variant="link" asChild className="p-0 h-auto mt-2" disabled>
                  <span className="cursor-not-allowed">View Home Details &rarr;</span>
                </Button>
              </CardContent>
            </Card>
          )}
          {appliance && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Wrench className="h-5 w-5" />
                  Associated Appliance
                </CardTitle>
              </CardHeader>
              <CardContent>
                {appliance.imageUrl && (
                  <div className="w-20 h-20 relative mb-4">
                    <Image
                      src={appliance.imageUrl}
                      alt={appliance.name}
                      fill
                      className="object-contain rounded-md"
                      data-ai-hint={appliance.imageHint}
                    />
                  </div>
                )}
                <p className="font-semibold">{appliance.name}</p>
                <p className="text-sm text-muted-foreground">
                  {appliance.brand} {appliance.model}
                </p>
                <p className="text-sm text-muted-foreground">
                  Type: {appliance.type}
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
