import Link from "next/link";
import { Container } from "@/components/ui/container";
import { CurrentYear } from "@/components/layout/current-year";

function FacebookIcon() {
  return (
    <svg aria-hidden="true" fill="currentColor" height="19" viewBox="0 0 24 24" width="19">
      <path d="M13.5 21v-8.2h2.8l.4-3.2h-3.2V7.5c0-.9.3-1.6 1.6-1.6h1.7V3.1c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.4H7.3v3.2h2.8V21h3.4Z" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg aria-hidden="true" fill="none" height="19" viewBox="0 0 24 24" width="19">
      <rect height="18" rx="5" stroke="currentColor" strokeWidth="1.8" width="18" x="3" y="3" />
      <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="17.8" cy="6.3" fill="currentColor" r="1.1" />
    </svg>
  );
}

function XIcon() {
  return (
    <svg aria-hidden="true" fill="currentColor" height="17" viewBox="0 0 24 24" width="17">
      <path d="M18.9 2H22l-6.77 7.74L23.2 22h-6.24l-4.89-6.39L6.48 22H3.36l7.25-8.29L2.82 2h6.4l4.42 5.84L18.9 2Zm-1.1 17.84h1.72L7.94 4.05H6.1l11.7 15.79Z" />
    </svg>
  );
}

export function SiteFooter() {
  return (
    <footer className="bg-brand-dark py-12 text-white dark:bg-[#102018] sm:py-14">
      <Container>
        <div className="grid gap-9 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          <div className="max-w-sm">
            <Link
              className="inline-flex items-center gap-3 text-xl font-semibold tracking-[-0.04em]"
              href="/"
            >
              <span
                aria-hidden="true"
                className="grid h-10 w-10 place-items-center rounded-2xl bg-white/10"
              >
                <svg fill="none" height="22" viewBox="0 0 24 24" width="22">
                  <path
                    d="M4.5 5.5c2.8-.9 5.3-.5 7.5 1.2v12c-2.2-1.7-4.7-2.1-7.5-1.2v-12Zm15 0c-2.8-.9-5.3-.5-7.5 1.2v12c2.2-1.7 4.7-2.1 7.5-1.2v-12Z"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.6"
                  />
                </svg>
              </span>
              BookNook
            </Link>
            <p className="mt-4 text-sm leading-6 text-white/75">
              A welcoming corner for curious readers to discover, share, and
              enjoy their next favorite book.
            </p>
          </div>

          <nav aria-label="Footer navigation">
            <h2 className="text-sm font-semibold">Explore</h2>
            <ul className="mt-4 space-y-3 text-sm text-white/75">
              <li>
                <Link className="transition hover:text-white" href="/#discover">
                  New arrivals
                </Link>
              </li>
              <li>
                <Link className="transition hover:text-white" href="/#about">
                  About BookNook
                </Link>
              </li>
              <li>
                <a
                  className="transition hover:text-white"
                  href="https://github.com/saifulsagor2/booknook-client"
                  rel="noreferrer"
                  target="_blank"
                >
                  GitHub
                </a>
              </li>
              <li>
                <a
                  className="transition hover:text-white"
                  href="https://github.com/saifulsagor2/booknook-server"
                  rel="noreferrer"
                  target="_blank"
                >
                  Server repository
                </a>
              </li>
            </ul>
          </nav>

          <section aria-labelledby="footer-contact-heading">
            <h2 className="text-sm font-semibold" id="footer-contact-heading">
              Contact
            </h2>
            <a
              className="mt-4 inline-block text-sm text-white/75 transition hover:text-white"
              href="tel:01309014468"
            >
              01309014468
            </a>
          </section>

          <section aria-labelledby="footer-social-heading">
            <h2 className="text-sm font-semibold" id="footer-social-heading">
              Social
            </h2>
            <div
              aria-label="Social network icons; profile links were not provided"
              className="mt-4 flex items-center gap-3 text-white/70"
              role="group"
            >
              <span aria-label="Facebook" className="grid h-10 w-10 place-items-center rounded-full border border-white/20" role="img">
                <FacebookIcon />
              </span>
              <span aria-label="Instagram" className="grid h-10 w-10 place-items-center rounded-full border border-white/20" role="img">
                <InstagramIcon />
              </span>
              <span aria-label="X" className="grid h-10 w-10 place-items-center rounded-full border border-white/20" role="img">
                <XIcon />
              </span>
            </div>
            <p className="mt-3 text-xs text-white/65">Profiles not linked</p>
          </section>
        </div>

        <div className="mt-10 border-t border-white/15 pt-5 text-xs text-white/65">
          © <CurrentYear /> BookNook. Made for the love of reading.
        </div>
      </Container>
    </footer>
  );
}
