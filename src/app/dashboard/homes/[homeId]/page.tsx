
'use client';

import Image from "next/image";
import { notFound, useRouter } from "next/navigation";
import { useState, use } from "react";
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
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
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
} from "@/components/ui/alert-dialog"

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PlusCircle, Edit, Trash2 } from "lucide-react";
import { isAfter, parseISO } from "date-fns";
import { useUser, useFirestore, useDoc, useCollection, useMemoFirebase, deleteDocumentNonBlocking } from "@/firebase";
import { doc, collection } from "firebase/firestore";
import type { Home, Appliance } from "@/types";
import { Skeleton } from "@/components/ui/skeleton";
import { EditHomeForm } from "@/components/edit-home-form";
import { useToast } from "@/hooks/use-toast";


export default function HomeDetailPage({
  params,
}: {
  params: { homeId: string };
}) {
  // Correctly unwrap params using React.use() to resolve the Next.js warning and ensure homeId is available
  const resolvedParams = use(params);
  const homeId = resolvedParams.homeId;

  const { user } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);

  const homeRef = useMemoFirebase(
    () => {
      if (!user?.uid || !firestore) return null;
      return doc(firestore, `users/${user.uid}/homes`, homeId);
    },
    [user?.uid, firestore, homeId]
  );
  const { data: home, isLoading: isLoadingHome } = useDoc<Home>(homeRef);

  const appliancesQuery = useMemoFirebase(
    () => {
      if (!user?.uid || !firestore) return null;
      return collection(firestore, `users/${user.uid}/homes/${homeId}/appliances`);
    },
    [user?.uid, firestore, homeId]
  );
  const { data: appliances, isLoading: isLoadingAppliances } = useCollection<Appliance>(appliancesQuery);
  
  const handleDeleteHome = () => {
    if (!homeRef) return;
    deleteDocumentNonBlocking(homeRef);
    toast({
        title: "Home Deleted",
        description: `${home?.name} has been removed.`,
    });
    router.push("/dashboard/homes");
  }

  if (isLoadingHome) {
    return (
        <div className="space-y-4">
            <Skeleton className="h-10 w-1/2" />
            <Skeleton className="h-8 w-1/4" />
            <Card>
                <CardHeader><Skeleton className="h-6 w-1/3" /></CardHeader>
                <CardContent><Skeleton className="h-64 w-full" /></CardContent>
            </Card>
        </div>
    );
  }

  if (!home) {
    return notFound();
  }

  const now = new Date();

  return (
    <Tabs defaultValue="appliances" className="space-y-4">
       <div className="flex items-center">
        <h1 className="text-3xl font-bold tracking-tight font-headline">{home.name}</h1>
        <div className="ml-auto flex items-center gap-2">
            <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
                <DialogTrigger asChild>
                    <Button variant="outline"><Edit className="mr-2 h-4 w-4"/>Edit</Button>
                </DialogTrigger>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Edit Home</DialogTitle>
                        <DialogDescription>Update the details for your property.</DialogDescription>
                    </DialogHeader>
                    <EditHomeForm home={home} onSave={() => setIsEditDialogOpen(false)} />
                </DialogContent>
            </Dialog>
             <AlertDialog>
                <AlertDialogTrigger asChild>
                    <Button variant="destructive"><Trash2 className="mr-2 h-4 w-4"/>Delete</Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                    <AlertDialogHeader>
                    <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                    <AlertDialogDescription>
                        This action cannot be undone. This will permanently delete this home and all of its associated data, including appliances and tasks.
                    </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleDeleteHome}>Continue</AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
            <TabsList>
                <TabsTrigger value="details">Details</TabsTrigger>
                <TabsTrigger value="appliances">Appliances</TabsTrigger>
            </TabsList>
        </div>
      </div>
      
      <TabsContent value="details">
         <Card>
            <CardHeader>
                <CardTitle>Home Details</CardTitle>
                <CardDescription>{home.address}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                 {home.imageUrl && (
                    <Image
                        src={home.imageUrl}
                        alt={home.name}
                        width={600}
                        height={400}
                        className="object-cover w-full rounded-lg"
                        data-ai-hint={home.imageHint}
                    />
                )}
                <div className="grid md:grid-cols-2 gap-4">
                    <div><span className="font-semibold">Year Built:</span> {home.yearBuilt}</div>
                    <div><span className="font-semibold">Square Footage:</span> {home.squareFootage.toLocaleString()} sq ft</div>
                </div>
            </CardContent>
        </Card>
      </TabsContent>
      <TabsContent value="appliances">
        <Card>
          <CardHeader className="flex flex-row items-center">
            <div className="grid gap-2">
                <CardTitle>Appliances</CardTitle>
                <CardDescription>
                Track and manage all appliances in this home.
                </CardDescription>
            </div>
            <Button size="sm" className="ml-auto gap-1">
                <PlusCircle className="h-3.5 w-3.5"/>
                Add Appliance
            </Button>
          </CardHeader>
          <CardContent>
            {isLoadingAppliances ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="hidden w-[100px] sm:table-cell">Image</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead className="hidden md:table-cell">Brand</TableHead>
                    <TableHead className="hidden md:table-cell">Warranty</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {[...Array(3)].map((_, i) => (
                    <TableRow key={i}>
                      <TableCell className="hidden sm:table-cell"><Skeleton className="h-16 w-16 rounded-md" /></TableCell>
                      <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                      <TableCell><Skeleton className="h-5 w-20" /></TableCell>
                      <TableCell className="hidden md:table-cell"><Skeleton className="h-5 w-24" /></TableCell>
                      <TableCell className="hidden md:table-cell"><Skeleton className="h-5 w-28" /></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="hidden w-[100px] sm:table-cell">
                    <span className="sr-only">Image</span>
                  </TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead className="hidden md:table-cell">Brand</TableHead>
                  <TableHead className="hidden md:table-cell">Warranty</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {appliances?.map((appliance) => {
                  const warrantyActive = appliance.warrantyExpiryDate && isAfter(parseISO(appliance.warrantyExpiryDate), now);
                  return (
                    <TableRow key={appliance.id}>
                      <TableCell className="hidden sm:table-cell">
                        {appliance.imageUrl && (
                          <Image
                            alt={appliance.name}
                            className="aspect-square rounded-md object-cover"
                            height="64"
                            src={appliance.imageUrl}
                            width="64"
                            data-ai-hint={appliance.imageHint}
                          />
                        )}
                      </TableCell>
                      <TableCell className="font-medium">{appliance.name}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{appliance.type}</Badge>
                      </TableCell>
                      <TableCell className="hidden md:table-cell">{appliance.brand}</TableCell>
                      <TableCell className="hidden md:table-cell">
                        {appliance.warrantyExpiryDate ? (
                            warrantyActive ? (
                                <Badge variant="secondary">Active until {new Date(appliance.warrantyExpiryDate).toLocaleDateString()}</Badge>
                            ) : (
                                <Badge variant="destructive">Expired</Badge>
                            )
                        ) : (
                           <Badge variant="outline">N/A</Badge>
                        )}
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
            )}
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  );
}

    