export default function HeroSection() {
  return (
    <section className="relative overflow-hidden px-6 pt-20 pb-12 sm:pt-28 sm:pb-16">
      {/* Subtle background gradient */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-accent-50/60 to-transparent" />

      <div className="mx-auto max-w-3xl text-center">
        {/* Badge */}
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-accent-200 bg-accent-50 px-4 py-1.5 text-sm font-medium text-accent-700">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent-400 opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-accent-500" />
          </span>
          Powered by OpenAI
        </div>

        {/* Headline */}
        <h1 className="text-4xl font-bold tracking-tight text-foreground text-balance sm:text-5xl lg:text-6xl">
          Ist dein Unternehmen in{" "}
          <span className="text-accent-600">ChatGPT</span>{" "}
          sichtbar?
        </h1>

        {/* Subheadline */}
        <p className="mt-6 text-lg leading-8 text-muted text-balance sm:text-xl">
          Finde in 30 Sekunden heraus, ob KI-Assistenten dein Unternehmen kennen
          und empfehlen — <strong className="text-foreground font-medium">kostenlos</strong>.
        </p>
      </div>
    </section>
  );
}
