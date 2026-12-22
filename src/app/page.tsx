import { PRODUCT } from "@/lib/product";

export default function Home() {
  return (
    <main className="mx-auto flex max-w-2xl flex-1 flex-col justify-center gap-4 p-8">
      <h1 className="text-3xl font-semibold">{PRODUCT.name}</h1>
      <p className="text-zinc-600">{PRODUCT.tagline}</p>
    </main>
  );
}
