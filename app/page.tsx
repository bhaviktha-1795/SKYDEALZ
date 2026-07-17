import { Navbar } from '@/components/navbar';
import { Footer } from '@/components/footer';
import { SearchForm } from '@/components/search-form';
import { Card } from '@/components/ui/card';
import { Globe, Zap, Shield, Award } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function Home() {
  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-gradient-to-b from-background to-background">
        {/* Hero Section */}
        <section className="relative overflow-hidden pt-12 pb-24 md:pt-20 md:pb-32">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5 pointer-events-none" />
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="text-center mb-12">
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-balance text-foreground mb-6">
                Your journey <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">starts here</span>
              </h1>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto text-balance mb-12">
                Discover the world with our unbeatable flight deals. Compare prices, find the perfect flight, and travel with confidence.
              </p>
            </div>

            {/* Search Form */}
            <div className="max-w-6xl mx-auto">
              <SearchForm />
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-16 md:py-24 bg-background border-y border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
                Why choose Skyway?
              </h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                We make flight booking simple, safe, and secure with the best prices guaranteed.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card className="p-6 text-center hover:border-primary transition-colors">
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <Zap className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-semibold text-foreground mb-2">Fast Booking</h3>
                <p className="text-sm text-muted-foreground">
                  Book your flight in just a few clicks with our streamlined process.
                </p>
              </Card>

              <Card className="p-6 text-center hover:border-primary transition-colors">
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <Globe className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-semibold text-foreground mb-2">Global Coverage</h3>
                <p className="text-sm text-muted-foreground">
                  Access flights to over 500 destinations worldwide.
                </p>
              </Card>

              <Card className="p-6 text-center hover:border-primary transition-colors">
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <Shield className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-semibold text-foreground mb-2">Secure Payment</h3>
                <p className="text-sm text-muted-foreground">
                  Your payment information is protected with enterprise-grade security.
                </p>
              </Card>

              <Card className="p-6 text-center hover:border-primary transition-colors">
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <Award className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-semibold text-foreground mb-2">Best Price</h3>
                <p className="text-sm text-muted-foreground">
                  We guarantee the lowest prices on flights worldwide.
                </p>
              </Card>
            </div>
          </div>
        </section>

        {/* Popular Destinations */}
        <section className="py-16 md:py-24">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
                Popular Destinations
              </h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Explore our most booked destinations and find your next adventure.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                { name: 'London', code: 'LHR' },
                { name: 'Paris', code: 'CDG' },
                { name: 'Tokyo', code: 'HND' },
                { name: 'Sydney', code: 'SYD' },
              ].map((dest) => (
                <Card key={dest.code} className="overflow-hidden hover:shadow-lg transition-shadow cursor-pointer group">
                  <div className="h-40 bg-gradient-to-br from-primary/20 to-accent/20 group-hover:from-primary/30 group-hover:to-accent/30 transition-colors flex items-center justify-center">
                    <div className="text-center">
                      <div className="text-4xl font-bold text-primary mb-2">{dest.code}</div>
                      <p className="text-foreground font-medium">{dest.name}</p>
                    </div>
                  </div>
                  <div className="p-4">
                    <Button variant="outline" size="sm" className="w-full">
                      Explore Flights
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-16 md:py-24 bg-gradient-to-r from-primary/10 to-accent/10 border-y border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-6">
              Ready to take off?
            </h2>
            <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
              Join millions of travelers who have booked their flights with Skyway. Get exclusive deals and start your journey today.
            </p>
            <Link href="/search">
              <Button size="lg" className="bg-primary hover:bg-primary/90">
                Search Flights Now
              </Button>
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
