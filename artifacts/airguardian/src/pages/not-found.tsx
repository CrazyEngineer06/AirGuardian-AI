import { AlertCircle } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

export default function NotFound() {
  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-page">
      <Card className="mx-4 w-full max-w-md">
        <CardContent className="py-6">
          <div className="mb-4 flex items-center gap-2">
            <AlertCircle className="size-6 text-[#B91C1C]" />
            <h1 className="text-xl font-semibold text-ink">404 — page not found</h1>
          </div>
          <p className="text-sm text-ink-2">That route is not registered in the router.</p>
        </CardContent>
      </Card>
    </div>
  );
}
