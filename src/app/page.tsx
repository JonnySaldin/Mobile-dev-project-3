import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ArrowRight, CheckCircle, Home as HomeIcon, Wrench } from 'lucide-react';
import { placeholderImages } from '@/lib/placeholder-images.json';

export default function Home() {
  const heroImage = placeholderImages.find(p => p.id === 'hero-1');

  return (
    <div className="flex flex-col min-h-screen">
      <header className="container mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <div className="bg-primary p-2 rounded-lg">
            <HomeIcon className="text-primary-foreground h-6 w-6" />
          </div>
          <span className="text-2xl font-bold font-headline text-primary">
            HomeHub
          </span>
        </Link>
        <nav className="flex items-center gap-4">
          <Button variant="ghost" asChild>
            <Link href="/dashboard">Log In</Link>
          </Button>
          <Button asChild>
            <Link href="/dashboard">
              Get Started <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </nav>
      </header>

      <main className="flex-grow">
        <section className="container mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-headline font-bold text-foreground tracking-tighter">
                Smarter Home Maintenance, Simplified.
              </h1>
              <p className="text-lg text-muted-foreground">
                HomeHub is your personal assistant for home care. Track appliances, get personalized maintenance tasks powered by AI, and keep your home in top shape, effortlessly.
              </p>
              <Button size="lg" asChild className="text-lg">
                <Link href="/dashboard">
                  Explore Your Dashboard
                </Link>
              </Button>
            </div>
            <div>
              <Card className="overflow-hidden shadow-2xl">
                <CardContent className="p-0">
                  {heroImage && (
                    <Image
                      src={heroImage.imageUrl}
                      alt={heroImage.description}
                      width={600}
                      height={400}
                      className="object-cover w-full h-auto"
                      data-ai-hint={heroImage.imageHint}
                      priority
                    />
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        <section className="bg-card py-16 md:py-24">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto mb-12">
              <h2 className="text-3xl md:text-4xl font-headline font-bold">Why HomeHub?</h2>
              <p className="mt-4 text-lg text-muted-foreground">
                Stop juggling spreadsheets and forgotten warranties. We bring everything into one simple, powerful platform.
              </p>
            </div>
            <div className="grid md:grid-cols-3 gap-8">
              <div className="text-center p-6">
                <div className="inline-block bg-primary text-primary-foreground p-4 rounded-full mb-4">
                  <Wrench className="h-8 w-8" />
                </div>
                <h3 className="text-xl font-headline font-semibold mb-2">Personalized Tasks</h3>
                <p className="text-muted-foreground">Our AI generates maintenance schedules tailored to your home and appliances, so you always know what to do, and when.</p>
              </div>
              <div className="text-center p-6">
                <div className="inline-block bg-primary text-primary-foreground p-4 rounded-full mb-4">
                  <HomeIcon className="h-8 w-8" />
                </div>
                <h3 className="text-xl font-headline font-semibold mb-2">Appliance Tracking</h3>
                <p className="text-muted-foreground">Keep all your appliance info—warranties, manuals, purchase dates—in one place. No more digging through drawers.</p>
              </div>
              <div className="text-center p-6">
                <div className="inline-block bg-primary text-primary-foreground p-4 rounded-full mb-4">
                  <CheckCircle className="h-8 w-8" />
                </div>
                <h3 className="text-xl font-headline font-semibold mb-2">Peace of Mind</h3>
                <p className="text-muted-foreground">Stay ahead of repairs and extend the life of your home's most valuable assets. Protect your investment with ease.</p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-muted py-8">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} HomeHub. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
