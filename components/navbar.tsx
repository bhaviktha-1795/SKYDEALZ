'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { Button } from '@/components/ui/button';
import { Plane, LogOut, User } from 'lucide-react';

export function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const router = useRouter();

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  return (
    <nav className="border-b border-border bg-background sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-10 h-10 bg-gradient-to-br from-primary to-accent rounded-lg flex items-center justify-center group-hover:shadow-lg transition-shadow">
              <Plane className="text-primary-foreground w-6 h-6" />
            </div>
            <span className="text-xl font-bold text-foreground hidden sm:inline">Skyway</span>
          </Link>

          <div className="flex items-center gap-4">
            {isAuthenticated && user && (
              <>
                <Link href="/search">
                  <Button variant="ghost" size="sm">
                    Search Flights
                  </Button>
                </Link>
                <Link href="/my-bookings">
                  <Button variant="ghost" size="sm">
                    My Bookings
                  </Button>
                </Link>
                <Link href="/price-predictor">
                  <Button variant="ghost" size="sm">
                    Price insights
                  </Button>
                </Link>
                <div className="flex items-center gap-2">
                  <Link href="/profile">
                    <Button variant="outline" size="sm" className="gap-2">
                      <User className="w-4 h-4" />
                      <span className="hidden sm:inline">{user.firstName}</span>
                    </Button>
                  </Link>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleLogout}
                    className="gap-2"
                  >
                    <LogOut className="w-4 h-4" />
                    <span className="hidden sm:inline">Logout</span>
                  </Button>
                </div>
              </>
            )}
            {!isAuthenticated && (
              <>
                <Link href="/auth/login">
                  <Button variant="ghost" size="sm">
                    Login
                  </Button>
                </Link>
                <Link href="/auth/signup">
                  <Button size="sm">Sign Up</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
