import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { isBefore, parseISO } from "date-fns";
import {
  ArrowLeft,
  Edit,
  Trash2,
  CheckCircle,
  Home,
  Wrench,
  BookOpen,
  AlertTriangle,
  Clock,
} from "lucide-react";

import { tasks, homes, appliances, articles } from "@/lib/data";
import type { MaintenanceTask } from "@/types";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export default function TaskDetailPage({
  params,
}: {
  params: { taskId: string };
}) {
  const task = tasks.find((t) => t.id === params.taskId);

  if (!task) {
    notFound();
  }

  const home = homes.find((h) => h.id === task.homeId);
  const appliance = appliances.find((a) => a.id === task.applianceId);

  const relatedArticles = articles
    .filter(
      (article) =>
        task.taskName.toLowerCase().includes(article.category.toLowerCase()) ||
        article.title.toLowerCase().includes(task.category.toLowerCase()) ||
        task.category.toLowerCase() === article.category.toLowerCase()
    )
    .slice(0, 2);

  const now = new Date();
  const getStatus = (task: MaintenanceTask) => {
    if (task.completed)
      return {
        text: "Done",
        variant: "default" as const,
        icon: <CheckCircle className="mr-2 h-4 w-4" />,
      };
    if (isBefore(parseISO(task.dueDate), now))
      return {
        text: "Overdue",
        variant: "destructive" as const,
        icon: <AlertTriangle className="mr-2 h-4 w-4" />,
      };
    return {
      text: "Upcoming",
      variant: "outline" as const,
      icon: <Clock className="mr-2 h-4 w-4" />,
    };
  };

  const status = getStatus(task);
  const dueDate = new Date(task.dueDate);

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
            {task.taskName}
          </h1>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span>
              Due on{" "}
              {dueDate.toLocaleDateString(undefined, {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </span>
          </div>
        </div>
        <div className="ml-auto flex items-center gap-2">
          {!task.completed && (
            <Button>
              <CheckCircle className="mr-2 h-4 w-4" />
              Mark as Complete
            </Button>
          )}
          <Button variant="outline">
            <Edit className="mr-2 h-4 w-4" />
            Edit
          </Button>
          <Button variant="destructive" size="icon">
            <Trash2 className="h-4 w-4" />
            <span className="sr-only">Delete Task</span>
          </Button>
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
                <p className="text-muted-foreground">{task.taskDescription}</p>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-6 pt-4">
                <div>
                  <h3 className="font-semibold mb-2">Priority</h3>
                  <Badge
                    variant={
                      task.priority === "High"
                        ? "destructive"
                        : task.priority === "Medium"
                        ? "secondary"
                        : "outline"
                    }
                  >
                    {task.priority}
                  </Badge>
                </div>
                <div>
                  <h3 className="font-semibold mb-2">Status</h3>
                  <Badge variant={status.variant} className="flex items-center w-fit">
                    {status.icon}
                    {status.text}
                  </Badge>
                </div>
                <div>
                  <h3 className="font-semibold mb-2">Category</h3>
                  <p className="text-muted-foreground">{task.category}</p>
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
          {home && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Home className="h-5 w-5" />
                  Associated Home
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="font-semibold">{home.name}</p>
                <p className="text-sm text-muted-foreground">{home.address}</p>
                <Button variant="link" asChild className="p-0 h-auto mt-2">
                  <Link href={`/dashboard/homes/${home.id}`}>
                    View Home Details &rarr;
                  </Link>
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
