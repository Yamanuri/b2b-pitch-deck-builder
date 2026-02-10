import { Card, CardContent } from "@/components/ui/card";
import { AlertCircle } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gray-50">
      <Card className="w-full max-w-md mx-4 shadow-xl border-none">
        <CardContent className="pt-6 text-center space-y-6">
          <div className="flex justify-center">
            <AlertCircle className="h-12 w-12 text-destructive opacity-80" />
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl font-bold text-gray-900 font-display">Page Not Found</h1>
            <p className="text-sm text-gray-500">
              The slide you're looking for seems to have gone missing.
            </p>
          </div>
          
          <Link href="/">
            <Button className="w-full">
              Return to Dashboard
            </Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
