import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

export function NotFoundPage() {
  return (
    <div className="container py-24 text-center">
      <p className="text-6xl font-extrabold text-primary">404</p>
      <h1 className="mt-3 text-xl font-semibold">This page fell out of the distribution.</h1>
      <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
        The path does not match any section of the curriculum. Try the books, the tutorial series,
        or search with ⌘K / Ctrl+K.
      </p>
      <div className="mt-6 flex justify-center gap-3">
        <Button asChild>
          <Link to="/">Back to home</Link>
        </Button>
        <Button asChild variant="outline">
          <Link to="/books">Browse books</Link>
        </Button>
      </div>
    </div>
  );
}
