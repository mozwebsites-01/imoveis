import { CardSkeleton } from "@/components/property/PropertyCard";
export default function Loading() {
  return (
    <div className="container-x pb-24 pt-28">
      <div className="skeleton h-10 w-72" />
      <div className="mt-10 grid gap-10 lg:grid-cols-[280px_1fr]">
        <div className="hidden space-y-4 lg:block">{Array.from({ length: 8 }).map((_, i) => <div key={i} className="skeleton h-11" />)}</div>
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">{Array.from({ length: 6 }).map((_, i) => <CardSkeleton key={i} />)}</div>
      </div>
    </div>
  );
}
