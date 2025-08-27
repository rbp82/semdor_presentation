"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { Link } from "@heroui/link";
import { Card, CardBody } from "@heroui/card";
import { Icon } from "@iconify/react";

import { useAuth } from "@/contexts/auth-context";
import Component from "@/components/sidebar";
import BasicNavbar from "@/components/basic-navbar";

const publicRoutes = ["/login", "/register", "/signup", "/"];

export default function AuthWrapper({ children }: { children: React.ReactNode }) {
  const { user, loading, signOut } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    // Redirect logic
    if (!loading) {
      const isPublicRoute = publicRoutes.includes(pathname);
      
      if (!user && !isPublicRoute) {
        router.push('/login');
      } else if (user && (pathname === '/login' || pathname === '/register')) {
        router.push('/dashboard');
      }
    }
  }, [user, loading, pathname, router]);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          <p className="text-sm text-default-500">Carregando...</p>
        </div>
      </div>
    );
  }

  // User authenticated
  if (user) {
    return (
      <div className="flex h-screen">
        <Component>
          {children}
          <footer className="mt-auto w-full flex items-center justify-center py-3">
            <Link
              className="flex items-center gap-1 text-current"
              href="https://heroui.com?utm_source=next-app-template"
              isExternal
              title="heroui.com homepage"
            >
              <span className="text-default-600">Powered by</span>
              <p className="text-primary">HeroUI</p>
            </Link>
          </footer>
        </Component>
      </div>
    );
  }

  // Public routes or unauthenticated users
  return (
    <div className="min-h-screen">
      <BasicNavbar />
      <main className="pt-[60px] min-h-[calc(100vh-60px)] flex flex-col items-center justify-center">
        {children}
      </main>
    </div>
  );
}
