import Image from "next/image";
import { loginAction } from "@/app/actions";
import { inputClass } from "@/components/ui";

export default async function LoginPage({
  searchParams
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;

  return (
    <main className="relative grid min-h-screen place-items-center overflow-hidden px-4">
      <div className="cosmo-grid pointer-events-none absolute inset-0" />
      <form
        action={loginAction}
        className="relative w-full max-w-md rounded-lg border border-sky-300/20 bg-slate-950/75 p-7 shadow-glow backdrop-blur-2xl"
      >
        <Image src="/spectra.png" alt="Spectra" width={96} height={96} className="mb-5 rounded-md" />
        <p className="text-xs uppercase tracking-[0.28em] text-sky-300">Acces prive</p>
        <h1 className="mt-2 text-3xl font-semibold text-white">Cosmo Horizon</h1>
        <p className="mt-2 text-sm text-slate-300">L’observatoire IA du futur.</p>
        <input
          name="token"
          type="password"
          placeholder="APP_AUTH_TOKEN"
          className={`${inputClass} mt-6 w-full`}
        />
        {params.error ? <p className="mt-3 text-sm text-amber-300">Token invalide.</p> : null}
        <button className="mt-5 min-h-11 w-full rounded-md bg-sky-300 px-4 text-sm font-semibold text-slate-950 hover:bg-cyan-200">
          Entrer dans l’observatoire
        </button>
      </form>
    </main>
  );
}
