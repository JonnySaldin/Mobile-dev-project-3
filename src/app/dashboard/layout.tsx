'use client';

import Link from "next/link";
import {
  Home,
  Loader2,
} from "lucide-react";
import { useRouter } from "next/navigation";
import {
  DashboardNav,
  SettingsNav,
} from "@/components/dashboard-nav";

import { useUser, useAuth } from "@/firebase";
import { useEffect, useState } from "react";
import { DashboardHeader } from "@/components/dashboard-header";


export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (isClient && !isUserLoading && !user) {
      router.push('/login');
    }
  }, [user, isUserLoading, router, isClient]);

  if (isUserLoading || !user) {
     return (
        <div className="flex h-screen w-full items-center justify-center">
            <Loader2 className="h-10 w-10 animate-spin text-primary" />
        </div>
     )
  }

  return (
    <div className="grid min-h-screen w-full md:grid-cols-[220px_1fr] lg:grid-cols-[280px_1fr]">
      <div className="hidden border-r bg-card md:block">
        <div className="flex h-full max-h-screen flex-col gap-2">
          <div className="flex h-14 items-center border-b px-4 lg:h-[60px] lg:px-6">
            <Link href="/" className="flex items-center gap-2 font-semibold">
              <Home className="h-6 w-6 text-primary" />
              <span className="font-headline">HomeHub</span>
            </Link>
          </div>
          <div className="flex-1">
            <nav className="grid items-start px-2 text-sm font-medium lg:px-4">
              <DashboardNav />
            </nav>
          </div>
          <div className="mt-auto p-4">
            <nav>
                <SettingsNav />
            </nav>
          </div>
        </div>
      </div>
      <div className="flex flex-col">
        {isClient ? <DashboardHeader /> : <div className="flex h-14 items-center gap-4 border-b bg-card px-4 lg:h-[60px] lg:px-6"></div>}
        <main className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6 bg-background">
          {children}
        </main>
      </div>
    </div>
  );
}
