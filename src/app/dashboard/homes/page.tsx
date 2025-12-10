
'use client';

import Image from "next/image";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { PlusCircle, Wrench, Home as HomeIcon, Trash2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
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
} from "@/components/ui/alert-dialog";
import { AddHomeForm } from "@/components/add-home-form";
import { EditHomeForm } from "@/components/edit-home-form";
import { useUser, useFirestore, useCollection, useMemoFirebase, deleteDocumentNonBlocking } from "@/firebase";
import { collection, doc } from "firebase/firestore";
import type { Home } from "@/types";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";
import { ScrollArea } from "@/components/ui/scroll-area";

export default function HomesPage() {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingHome, setEditingHome] = useState<Home | null>(null);
  const [deletingHome, setDeletingHome] = useState<Home | null>(null);
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const router = useRouter();
  
  const homesQuery = useMemoFirebase(
    () => {
      if (!user || !firestore) return null;
      return collection(firestore, `users/${user.uid}/homes`);
    },
    [user, firestore]
  );
  const { data: homes, isLoading } = useCollection<Home>(homesQuery);
  
  const showLoadingState = isLoading || isUserLoading;

  const handleDeleteHome = () => {
    if (!user || !firestore || !deletingHome) return;
    const homeRef = doc(firestore, `users/${user.uid}/homes`, deletingHome.id);
    deleteDocumentNonBlocking(homeRef);
    toast({
      title: "Home Deleted",
      description: `${deletingHome.name} has been removed.`,
    });
    setDeletingHome(null);
  };

  return (
    <div className="flex flex-col h-full space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight font-headline">My Homes</h1>
          <p className="text-muted-foreground">
            Manage your properties and their details.
          </p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <PlusCircle className="mr-2 h-4 w-4" /> Add New Home
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Add New Home</DialogTitle>
              <DialogDescription>
                Fill in the details for your new property. Click save when you're done.
              </DialogDescription>
            </DialogHeader>
            <AddHomeForm onSave={() => setIsAddDialogOpen(false)} />
          </DialogContent>
        </Dialog>
      </div>
      <ScrollArea className="flex-grow overflow-y-auto pr-6 -mr-6">
      {showLoadingState && (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[...Array(3)].map((_, i) => (
                <Card key={i}>
                    <CardHeader className="p-0">
                        <Skeleton className="h-48 w-full rounded-t-lg" />
                    </CardHeader>
                    <CardContent className="p-6 space-y-2">
                        <Skeleton className="h-6 w-3/4" />
                        <Skeleton className="h-4 w-1/2" />
                         <div className="pt-2 space-y-1">
                          <Skeleton className="h-4 w-1/3" />
                          <Skeleton className="h-4 w-1/3" />
                        </div>
                    </CardContent>
                    <CardFooter>
                        <Skeleton className="h-10 w-full" />
                    </CardFooter>
                </Card>
            ))}
        </div>
      )}
      {!showLoadingState && homes && homes.length === 0 && (
        <Card className="text-center py-12">
            <CardContent>
                <h3 className="text-xl font-semibold">No Homes Yet</h3>
                <p className="text-muted-foreground mt-2 mb-4">Get started by adding your first home.</p>
                 <Button onClick={() => setIsAddDialogOpen(true)}>
                    <PlusCircle className="mr-2 h-4 w-4" /> Add Home
                </Button>
            </CardContent>
        </Card>
      )}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {!showLoadingState && homes?.map((home) => (
          <Card key={home.id} className="flex flex-col">
            <CardHeader className="p-0">
              {home.imageUrl ? (
                <Image
                  src={home.imageUrl}
                  alt={home.name}
                  width={400}
                  height={250}
                  className="object-cover w-full h-48 rounded-t-lg"
                  data-ai-hint={home.imageHint}
                />
              ) : (
                <div className="w-full h-48 bg-secondary rounded-t-lg flex items-center justify-center">
                    <HomeIcon className="w-12 h-12 text-muted-foreground" />
                </div>
              )}
            </CardHeader>
            <CardContent className="flex-grow p-6">
                <CardTitle className="font-headline">{home.name}</CardTitle>
                <CardDescription>{home.address}</CardDescription>
                <div className="mt-4 text-sm text-muted-foreground space-y-1">
                    <p>Built: {home.yearBuilt}</p>
                    <p>Size: {home.squareFootage.toLocaleString()} sq ft</p>
                </div>
            </CardContent>
            <CardFooter className="flex gap-2">
                <Dialog open={editingHome?.id === home.id} onOpenChange={(isOpen) => !isOpen && setEditingHome(null)}>
                    <DialogTrigger asChild>
                        <Button className="w-full" onClick={() => setEditingHome(home)}>
                            <Wrench className="mr-2 h-4 w-4" /> Edit
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Edit Home</DialogTitle>
                            <DialogDescription>Update the details for {home.name}.</DialogDescription>
                        </DialogHeader>
                        {editingHome && <EditHomeForm home={editingHome} onSave={() => setEditingHome(null)} />}
                    </DialogContent>
                </Dialog>
                
                <AlertDialog open={deletingHome?.id === home.id} onOpenChange={(isOpen) => !isOpen && setDeletingHome(null)}>
                    <AlertDialogTrigger asChild>
                        <Button variant="destructive" className="w-full" onClick={() => setDeletingHome(home)}>
                            <Trash2 className="mr-2 h-4 w-4"/> Delete
                        </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                        <AlertDialogHeader>
                            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                            <AlertDialogDescription>
                                This action cannot be undone. This will permanently delete {deletingHome?.name} and all associated data.
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={handleDeleteHome}>Continue</AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
            </CardFooter>
          </Card>
        ))}
      </div>
      </ScrollArea>
    </div>
  );
}
