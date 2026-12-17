import Link from "next/link";
import { ButtonLink } from "@/components/ui/Button";
import { container } from "@/components/ui/Section";
import { Logo, LogoArt, LogoMark } from "@/components/ui/Logo";
import { company, navLinks, whatsappLink } from "@/lib/content";

/* Each link is padded to a size a thumb can hit, and the lists take that much less space between their rows. */
const link = "inline-block py-2 text-body text-white transition-colors duration-200 ease-out hover:text-highlight md:py-1.5";
const heading = "mb-3 text-caption font-medium text-white/55 md:mb-4";
const finePrint = "text-sub text-white/55";

/* Booking a review is the button over the running name, so it is not listed again here. */
const actions = [
  { href: "/#build", label: "Build your ERP" },
  { href: "/custom-erp#modules", label: "The modules" },
];

/**
 * The navy of the page running on past the last section, its foot rounded
 * where it lifts off a white band. On the band, the name set very large and
 * running right to left as an endless line, the band's own foot rounded onto
 * navy. The line is pinned to the bottom of the screen behind the navy, so the
 * navy uncovers it as it scrolls up.
 */
export function Footer() {
  return (
    <footer className="relative z-[1] bg-white">
      {/* Opaque, so nothing of the line shows beside the navy's rounded foot while it is covered. */}
      <div className="relative z-[2] bg-transparent">
        <div className={`${container} rounded-b-[var(--sheet-r)] bg-navy pb-6 md:pb-10`}>
          <div className="grid gap-10 border-t border-white/10 pt-12 md:pt-16 lg:grid-cols-12 lg:gap-8">
            <div className="lg:col-span-5">
              <div className="-my-3">
                <Logo />
              </div>
              <p className="mt-5 max-w-[16em] font-display text-h4 text-balance text-white">{company.tagline}.</p>
            </div>

            <div className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-[1fr_1fr_1.5fr] lg:col-span-7">
              <nav aria-labelledby="footer-pages">
                <h2 id="footer-pages" className={heading}>
                  Explore
                </h2>
                <ul>
                  {navLinks.map((l) => (
                    <li key={l.href}>
                      <Link href={l.href} className={link}>
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>

              <nav aria-labelledby="footer-start">
                <h2 id="footer-start" className={heading}>
                  Get started
                </h2>
                <ul>
                  {actions.map((l) => (
                    <li key={l.href}>
                      <Link href={l.href} className={link}>
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>

              <div className="col-span-2 sm:col-span-1">
                <h2 id="footer-contact" className={heading}>
                  Contact
                </h2>
                <ul aria-labelledby="footer-contact">
                  <li>
                    {/* An address may break anywhere on a narrow column. */}
                    <a href={`mailto:${company.email}`} className={`${link} break-all`}>
                      {company.email}
                    </a>
                  </li>
                  <li>
                    <a href={`tel:+${company.phoneE164}`} className={link}>
                      {company.phoneDisplay}
                    </a>
                  </li>
                  <li>
                    <a
                      href={whatsappLink("Hi Polaris, I'd like to discuss a custom ERP for my business.")}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={link}
                    >
                      Chat on WhatsApp
                    </a>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <div className="mt-12 border-t border-white/10 pt-6 md:mt-20">
            <p className={finePrint}>&copy; 2026 {company.name}. All rights reserved.</p>
          </div>
        </div>
      </div>

      <div className="sticky bottom-0 z-[1] overflow-hidden rounded-b-[var(--sheet-r)] bg-white pb-6">
        <div aria-hidden className="overflow-hidden">
          <div className="flex w-max animate-marquee">
            {[0, 1, 2, 3].map((i) => (
              <span
                key={i}
                className="flex shrink-0 items-center gap-[4vw] pr-[4vw] text-[26vw] leading-[1.15] whitespace-nowrap md:text-[13.5vw]"
              >
                <LogoArt variant="wordmark" tone="navy" className="h-[0.922em]" />
                <LogoMark className="size-[0.5em] text-blue" />
              </span>
            ))}
          </div>
        </div>
        {/* The pair of actions sits over the line, dead centre, while the name runs behind it. */}
        <div className="absolute left-1/2 top-1/2 z-[2] flex -translate-x-1/2 -translate-y-[calc(50%+12px)] items-center gap-2 md:gap-3">
          <ButtonLink href="/#contact" size="lg" className="shadow-float">
            Book a free process review
          </ButtonLink>
          {/* One action is all a phone has room for; the second joins from "sm". */}
          <div className="hidden sm:block">
            <ButtonLink
              href={whatsappLink("Hi Polaris, I'd like a free process review for my business.")}
              variant="outline"
              size="lg"
              external
              className="shadow-float"
            >
              Chat on WhatsApp
            </ButtonLink>
          </div>
        </div>
      </div>
    </footer>
  );
}
