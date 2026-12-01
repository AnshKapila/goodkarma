/** Narrow centred layout shared by the sign-in, sign-up and password pages. */
export function AuthShell({ title, intro, children }: { title: string; intro?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="flex flex-col w-full pb-32">
      <section className="px-6 pt-16 md:pt-24 max-w-[480px] mx-auto w-full">
        <h1 className="text-h1 font-editorial italic text-ink mb-4">{title}</h1>
        {intro && <p className="text-p1 text-muted-foreground mb-10">{intro}</p>}
        {children}
      </section>
    </div>
  );
}
