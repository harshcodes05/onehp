export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background px-4">
      <div className="w-full max-w-md space-y-8">
        {/* ONEHP Branding */}
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-black tracking-tighter text-zinc-100">
            ONE<span className="text-amber-500">HP</span>
          </h1>
          <p className="text-xs tracking-[0.3em] uppercase text-zinc-500">
            One Life. One HP. No Respawns.
          </p>
        </div>

        {children}
      </div>

      {/* Footer */}
      <p className="mt-12 text-xs text-zinc-600">
        Motivation is optional. Progress is earned.
      </p>
    </div>
  );
}
