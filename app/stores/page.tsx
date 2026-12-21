import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Participating Stores | Offqira",
  description: "Find stores with active public listings on Offqira. New merchant onboarding is being prepared.",
};
export const dynamic = "force-dynamic";

type Store = { id: string; name: string; slug: string };

export default async function StoreDirectory() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("stores")
    .select("id, name, slug")
    .eq("is_active", true)
    .order("name", { ascending: true });

  if (error) throw new Error(error.message);
  const stores = (data || []) as Store[];

  return (
    <main className="min-h-screen bg-[#f6faf6] px-5 py-12 text-[#1d3d33] sm:py-20">
      <div className="mx-auto max-w-5xl">
        <Link href="/" className="text-sm font-semibold underline underline-offset-4">
          Back to Offqira
        </Link>
        <p className="mt-12 text-xs font-extrabold uppercase tracking-[0.2em] text-[#36856a]">
          Participating businesses
        </p>
        <h1 className="mt-4 text-4xl font-black tracking-tight sm:text-5xl">
          Browse stores
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-7 text-[#61756a]">
          Only active store listings appear here. Offqira is preparing verified
          merchant onboarding and real offers for a controlled pilot.
        </p>
        {stores.length === 0 ? (
          <section className="mt-12 rounded-3xl border border-[#d8e7db] bg-white p-8 sm:p-12">
            <h2 className="text-2xl font-extrabold">No stores are listed yet.</h2>
            <p className="mt-4 max-w-lg leading-7 text-[#61756a]">
              We have not published participating businesses. No demonstration
              merchants or offers are presented as real.
            </p>
            <Link href="/#offers" className="mt-7 inline-block font-bold text-[#247f65] underline underline-offset-4">
              Check offer availability
            </Link>
          </section>
        ) : (
          <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {stores.map((store) => (
              <li key={store.id} className="rounded-2xl border border-[#d8e7db] bg-white p-6">
                <Link href={"/store/" + encodeURIComponent(store.slug)}
                  className="block text-lg font-extrabold hover:text-[#168063] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4">
                  {store.name}
                </Link>
                <p className="mt-2 text-sm text-[#65786e]">View available offers</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  );
}
