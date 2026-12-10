import { HeroFilm } from "@/components/hero/HeroFilm";
import { ButtonLink } from "@/components/ui/Button";
import { Reveal } from "@/components/motion/Reveal";
import { SplitText } from "@/components/motion/SplitText";
import { process } from "@/lib/content";

/**
 * The homepage opening. The ribbon picture fills the screen; the headline
 * sits at its foot on the left, and the supporting line and the two actions
 * sit level with it on the right. Holding the pointer
 * down on the picture plays its film, which names the three steps of the
 * process on the way to the star.
 */
export function Hero() {
  return (
    <HeroFilm words={process.map((step) => step.title)}>
      {/* The ribbons run behind the text, so the foot of the picture is darkened a little under it. */}
      <span
        aria-hidden
        className="absolute inset-x-0 -top-32 -bottom-[var(--sheet-r)] bg-linear-to-t from-night/70 via-night/25 to-transparent"
      />
      <div className="relative grid items-end gap-x-16 gap-y-8 px-page pt-[calc(var(--header-h)+2rem)] pb-10 lg:grid-cols-[minmax(0,1fr)_27rem] lg:pb-14">
        <div>
          <h1 className="max-w-[13em] text-h1 text-balance">
            <SplitText
              text={"Custom ERP built\naround the way\nyou already work."}
              accent="already work."
              accentClass="text-highlight"
            />
          </h1>
        </div>

        <Reveal delay={0.09} className="flex max-w-[27rem] flex-col gap-6">
          <p className="text-md text-pretty text-white/90">
            We map how your teams work, fix the process, then build only the modules you need. Live in about
            3&nbsp;months.
          </p>
          <div className="flex flex-col gap-2 sm:flex-row">
            <ButtonLink href="/#contact">Book a free process review</ButtonLink>
            <ButtonLink href="/custom-erp" variant="ghost">
              Explore Custom ERP
            </ButtonLink>
          </div>
        </Reveal>
      </div>
    </HeroFilm>
  );
}
