import Image from "next/image";
import Link from "next/link";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { articles } from "@/lib/data";

export default function ResourcesPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight font-headline">Resource Library</h1>
        <p className="text-muted-foreground">
          Guides and articles to help you with home maintenance.
        </p>
      </div>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {articles.map((article) => (
          <Link href="#" key={article.id}>
            <Card className="flex flex-col h-full overflow-hidden hover:shadow-lg transition-shadow">
              <CardHeader className="p-0">
                {article.imageUrl && (
                  <Image
                    src={article.imageUrl}
                    alt={article.title}
                    width={300}
                    height={200}
                    className="object-cover w-full h-40"
                    data-ai-hint={article.imageHint}
                  />
                )}
              </CardHeader>
              <CardContent className="p-4 flex-grow">
                <Badge variant="secondary" className="mb-2">{article.category}</Badge>
                <CardTitle className="text-lg font-headline mb-2">{article.title}</CardTitle>
                <CardDescription className="text-sm">{article.summary}</CardDescription>
              </CardContent>
              <CardFooter className="p-4 pt-0">
                <p className="text-sm font-semibold text-primary">Read More &rarr;</p>
              </CardFooter>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
