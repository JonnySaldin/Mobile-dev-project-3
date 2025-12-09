import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { homes } from "@/lib/data";
import { PlusCircle, Wrench } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { AddHomeForm } from "@/components/add-home-form";

export default function HomesPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight font-headline">My Homes</h1>
          <p className="text-muted-foreground">
            Manage your properties and their details.
          </p>
        </div>
        <Dialog>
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
            <AddHomeForm />
          </DialogContent>
        </Dialog>
      </div>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {homes.map((home) => (
          <Card key={home.id} className="flex flex-col">
            <CardHeader className="p-0">
              {home.imageUrl && (
                <Image
                  src={home.imageUrl}
                  alt={home.name}
                  width={400}
                  height={250}
                  className="object-cover w-full h-48 rounded-t-lg"
                  data-ai-hint={home.imageHint}
                />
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
