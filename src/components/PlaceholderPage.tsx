export function PlaceholderPage({ title, description }: { title: string; description: string }) {
  return (
    <section className="flex flex-col gap-4">
      <h1 className="text-2xl font-semibold">{title}</h1>
      <p className="card bg-tint text-sm">{description}</p>
    </section>
  );
}
