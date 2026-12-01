import Loader from "@/components/kokonutui/loader";

export default function Loading() {
  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <Loader title="Loading…" subtitle="" size="sm" />
    </main>
  );
}
