import Image from "next/image";
import { notFound } from "next/navigation";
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
import { homes, appliances as allAppliances } from "@/lib/data";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PlusCircle } from "lucide-react";
import { isAfter, parseISO } from "date-fns";

export default function HomeDetailPage({
  params,
}: {
  params: { homeId: string };
}) {
  const home = homes.find((h) => h.id === params.homeId);
  const appliances = allAppliances.filter((a) => a.homeId === params.homeId);

  if (!home) {
    notFound();
  }

  const now = new Date();

  return (
    <Tabs defaultValue="appliances" className="space-y-4">
       <div className="flex items-center">
        <h1 className="text-3xl font-bold tracking-tight font-headline">{home.name}</h1>
        <div className="ml-auto flex items-center gap-2">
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
                {appliances.map((appliance) => {
                  const warrantyActive = isAfter(parseISO(appliance.warrantyExpiryDate), now);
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
                        {warrantyActive ? (
                            <Badge variant="secondary">Active until {new Date(appliance.warrantyExpiryDate).toLocaleDateString()}</Badge>
                        ) : (
                            <Badge variant="destructive">Expired</Badge>
                        )}
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  );
}
