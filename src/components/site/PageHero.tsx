import Image from "next/image";
export function PageHero({ eyebrow, title, text, image = "/images/fotos/moradia-moderna.jpg", children }: { eyebrow: string; title: string; text?: string; image?: string; children?: React.ReactNode }) {
  return (
    <section className="relative isolate flex min-h-[520px] items-end overflow-hidden bg-ink pb-20 pt-40 text-white">
      <Image src={image} alt="" fill priority sizes="100vw" unoptimized={image.endsWith(".svg")} className="-z-10 object-cover opacity-80" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/75 via-black/35 to-black/30" />
      <div className="container-x">
        <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-blush">{eyebrow}</p>
        <h1 className="mt-4 max-w-3xl text-4xl font-bold uppercase leading-[1.05] md:text-6xl">{title}</h1>
        {text && <p className="mt-5 max-w-xl text-base text-white/80 md:text-lg">{text}</p>}
        {children}
      </div>
    </section>
  );
}
export function SectionHead({ eyebrow, title, text, center }: { eyebrow: string; title: string; text?: string; center?: boolean }) {
  return (
    <div className={center ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      <p className="eyebrow">{eyebrow}</p>
      <h2 className="mt-3 text-3xl font-bold leading-tight md:text-[42px]">{title}</h2>
      {text && <p className="mt-4 text-muted">{text}</p>}
    </div>
  );
}
