import Loader from "@/components/kokonutui/loader";

export default function Loading() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center px-4 py-10">
      <Loader title="Loading…" subtitle="" size="sm" />
    </div>
  );
}
