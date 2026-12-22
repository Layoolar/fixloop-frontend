import Link from "next/link";
import { DOCS } from "@/content/docs";

export default function DocsIndex() {
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-semibold">Documentation</h1>
      <ul className="grid gap-3 sm:grid-cols-2">
        {DOCS.map((d) => (
          <li key={d.slug}>
            <Link href={`/docs/${d.slug}`} className="block h-full rounded-lg border border-zinc-200 bg-white p-4 hover:border-zinc-400">
              <p className="font-medium">{d.title}</p>
              <p className="mt-1 text-sm text-zinc-500">{d.summary}</p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
