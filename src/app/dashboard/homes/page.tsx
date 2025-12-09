
'use client';

import Image from "next/image";
import Link from "next/link";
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
import { PlusCircle, Wrench, Loader2, Home as HomeIcon } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { AddHomeForm } from "@/components/add-home-form";
import { useAuth, useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { collection } from "firebase/firestore";
import type { Home } from "@/types";
import { Skeleton } from "@/components/ui/skeleton";

export default function HomesPage() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { user } = useAuth();
  const firestore = useFirestore();

  const homesQuery = useMemoFirebase(
    () => {
      if (!user || !firestore) return null;
      return collection(firestore, `users/${user.uid}/homes`);
    },
    [user, firestore]
  );
  const { data: homes, isLoading } = useCollection<Home>(homesQuery);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight font-headline">My Homes</h1>
          <p className="text-muted-foreground">
            Manage your properties and their details.
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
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
            <AddHomeForm onSave={() => setIsDialogOpen(false)} />
          </DialogContent>
        </Dialog>
      </div>
      {isLoading && (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[...Array(3)].map((_, i) => (
                <Card key={i}>
                    <Skeleton className="h-48 w-full" />
                    <CardContent className="p-6 space-y-4">
                        <Skeleton className="h-6 w-3/4" />
                        <Skeleton className="h-4 w-full" />
                        <div className="space-y-2">
                          <Skeleton className="h-4 w-1/2" />
                          <Skeleton className="h-4 w-1/2" />
                        </div>
                    </CardContent>
                    <CardFooter>
                        <Skeleton className="h-10 w-full" />
                    </CardFooter>
                </Card>
            ))}
        </div>
      )}
      {!isLoading && homes && homes.length === 0 && (
        <Card className="text-center py-12">
            <CardContent>
                <h3 className="text-xl font-semibold">No Homes Yet</h3>
                <p className="text-muted-foreground mt-2 mb-4">Get started by adding your first home.</p>
                 <Button onClick={() => setIsDialogOpen(true)}>
                    <PlusCircle className="mr-2 h-4 w-4" /> Add Home
                </Button>
            </CardContent>
        </Card>
      )}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {homes?.map((home) => (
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
            <CardFooter>
              <Button asChild className="w-full">
                <Link href={`/dashboard/homes/${home.id}`}>
                  <Wrench className="mr-2 h-4 w-4" /> Manage Home
                </Link>
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
