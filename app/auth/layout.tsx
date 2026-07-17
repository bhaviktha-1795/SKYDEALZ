import { Navbar } from '@/components/navbar';
import { Footer } from '@/components/footer';

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <Navbar />
      <main className="min-h-[calc(100vh-8rem)] flex items-center justify-center py-12">
        <div className="w-full px-4">
          {children}
        </div>
      </main>
      <Footer />
    </>
  );
}
