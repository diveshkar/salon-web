import type { SiteContent } from '@/lib/schema';
import { discountLabel } from '@/lib/pricing';
import { BookButton } from './BookButton';
import { BookingForm } from './BookingForm';
import { Carousel } from './Carousel';
import { GalleryGrid } from './GalleryGrid';
import { Header } from './Header';
import { HeroMedia } from './HeroMedia';
import { CheckIcon } from './icons';
import { OfferPopup } from './OfferPopup';
import { Reveal } from './Reveal';
import { ServicesSection } from './ServicesSection';
import { sized, whatsappUrl } from './util';

/** The whole public page. `content` must already be filtered with toPublic(). */
export function Landing({ content, today, preview = false }: { content: SiteContent; today: string; preview?: boolean }) {
  const { salon, hero, about, categories, offers, groom, gallery } = content;
  const chat = salon.whatsapp ? whatsappUrl(salon.whatsapp, `Hello ${salon.name}, I would like to know more about your services.`) : '';
  const services = categories.flatMap((c) => c.services);
  const socials = [['Facebook', salon.facebook], ['Instagram', salon.instagram], ['TikTok', salon.tiktok]].filter(([, url]) => url) as [string, string][];
  const links = [
    { id: 'services', label: 'Services', show: categories.length > 0 },
    { id: 'offers', label: 'Offers', show: offers.length > 0 },
    { id: 'about', label: 'About', show: true },
    { id: 'gallery', label: 'Gallery', show: gallery.length > 0 },
    { id: 'visit', label: 'Visit', show: true },
  ].filter((l) => l.show);
  const poster = offers.find((o) => o.poster.url)?.poster;

  return (
    <>
      <Reveal />
      <OfferPopup offers={offers} currency={salon} preview={preview} />
      <Header name={salon.name} descriptor={salon.descriptor} links={links} />

      <main id="top">
        <section className="hero relative isolate flex min-h-[82svh] items-center overflow-hidden pb-14 pt-28">
          <HeroMedia cover={hero.cover} useVideo={hero.useVideo} />
          <div className="wrap hero-copy grid items-center gap-10 lg:grid-cols-[1.5fr_1fr]">
            <div className="hero-rise max-w-3xl">
              <p className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <span className="hero-unisex">Unisex Salon</span>
                <span className="text-xs uppercase tracking-[0.25em] text-cream/80 sm:text-sm">Hair · Beauty · Grooming · Tattoo</span>
              </p>
              <h1 className="mt-6 font-display text-[2.6rem] leading-[1.05] tracking-tight text-cream sm:text-6xl xl:text-7xl">
                {hero.headline} <em className="text-gold">{hero.accent}</em>
              </h1>
              <p className="mt-5 max-w-lg text-lg leading-relaxed text-cream/90">{hero.subhead}</p>
              <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:gap-4">
                <a href="#book" className="btn-gold">{hero.ctaLabel}</a>
                {chat && <a href={chat} target="_blank" rel="noopener" className="btn-line bg-ink/40 backdrop-blur">WhatsApp us</a>}
              </div>
            </div>
            <div className="layer-card hidden justify-self-end lg:block" aria-hidden="true">
              <div className="relative w-72">
                <span className="absolute inset-0 translate-x-6 translate-y-6 rounded-xl border border-gold/30" />
                <span className="absolute inset-0 translate-x-3 translate-y-3 rounded-xl bg-forest/80" />
                <div className="relative rounded-xl border border-gold/60 bg-ink/90 px-8 py-12 text-center">
                  <p className="font-display text-5xl font-bold text-gold">LUSH</p>
                  <span className="mx-auto my-5 block h-px w-16 bg-gold/60" />
                  <p className="font-display text-xl italic text-gold-soft">{salon.slogan}</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {about.highlights.length > 0 && (
          <ul className="wrap flex flex-col gap-2 py-5 text-sm text-gold-soft sm:flex-row sm:justify-center sm:gap-10">
            {about.highlights.map((point) => <li key={point} className="flex items-center gap-2"><CheckIcon className="size-4 text-gold" />{point}</li>)}
          </ul>
        )}

        <ServicesSection categories={categories} offers={offers} today={today} salon={salon} />

        {offers.length > 0 && (
          <section id="offers" className="py-12 lg:py-16">
            <div className="wrap">
              <div data-reveal>
                <p className="eyebrow">Limited time</p>
                <h2 className="h2 mt-3">Current offers</h2>
              </div>
              <div className="mt-8 grid gap-4 md:grid-cols-3">
                {offers.map((offer) => {
                  const eligible = services.filter((s) => offer.serviceIds.includes(s.id));
                  return (
                    <article key={offer.id} data-reveal className="offer flex flex-col rounded-lg border border-gold/20 p-6">
                      <p className="font-display text-4xl text-gold">{discountLabel(offer, salon)}</p>
                      <h3 className="mt-3 font-display text-2xl">{offer.title}</h3>
                      <p className="mt-2 text-cream/70">{offer.description}</p>
                      <p className="mt-2 flex-1 text-sm text-cream/55">
                        {eligible.map((s) => s.name).join(', ')}
                        {offer.endDate && `. Until ${offer.endDate}.`}
                      </p>
                      <BookButton service={eligible[0]?.name} className="btn-line mt-6 self-start">Book this offer</BookButton>
                    </article>
                  );
                })}
              </div>
              {poster && <p className="mt-5 text-sm"><a href={poster.url} target="_blank" rel="noopener" className="text-gold underline">View the offer poster</a></p>}
            </div>
          </section>
        )}

        <section id="about" className="bg-cream py-12 text-ink lg:py-16">
          <div className="wrap grid items-center gap-8 lg:grid-cols-2 lg:gap-14">
            {about.image.url && (
              <div data-reveal className="zoom aspect-[4/3] rounded-2xl bg-forest/20">
                <img src={sized(about.image.url, 900)} alt={about.image.alt} loading="lazy" className="h-full w-full object-cover" />
              </div>
            )}
            <div data-reveal>
              <p className="eyebrow !text-gold-deep">About us</p>
              <h2 className="h2 mt-3">{about.title}</h2>
              {about.body.split(/\n{2,}/).map((paragraph) => <p key={paragraph} className="mt-4 leading-relaxed text-ink/75">{paragraph}</p>)}
              {about.stylistName && (
                <div className="mt-7 border-l-2 border-gold pl-5">
                  <p className="font-display text-2xl">{about.stylistName}</p>
                  <p className="text-sm font-semibold text-gold-deep">{about.stylistRole}</p>
                  <ul className="mt-2 text-sm text-ink/65">{about.stylistDetails.map((d) => <li key={d}>{d}</li>)}</ul>
                </div>
              )}
            </div>
          </div>
        </section>

        {groom.photos.length > 0 && (
          <section id="grooms" className="bg-forest py-12 lg:py-16">
            <div className="wrap">
              <div data-reveal className="md:text-center">
                <p className="eyebrow md:justify-center">For the big day</p>
                <h2 className="h2 mt-4">{groom.title}</h2>
                <p className="mt-4 max-w-2xl text-cream/75 md:mx-auto">{groom.intro}</p>
              </div>
              <div data-reveal className="mx-auto mt-8 max-w-4xl">
                <Carousel slides={groom.photos} label="Groom photos" stageClass="aspect-[4/5] sm:aspect-[16/9]" />
              </div>
            </div>
          </section>
        )}

        {gallery.length > 0 && (
          <section id="gallery" className="py-12 lg:py-16">
            <div className="wrap">
              <div data-reveal className="flex flex-wrap items-end justify-between gap-6">
                <div>
                  <p className="eyebrow">Gallery</p>
                  <h2 className="h2 mt-3">The salon and our craft</h2>
                </div>
                {salon.instagram && <a href={salon.instagram} target="_blank" rel="noopener" className="btn-line">Follow on Instagram</a>}
              </div>
              <GalleryGrid images={gallery} />
            </div>
          </section>
        )}

        <section id="book" className="hero py-12 lg:py-16">
          <div className="wrap grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-12">
            <div data-reveal>
              <p className="eyebrow">Reservations</p>
              <h2 className="h2 mt-3">Book your visit</h2>
              <p className="mt-6 max-w-md text-lg text-cream/70">Tell us what you would like and when. Your request opens in WhatsApp, ready to send.</p>
              {salon.phoneE164 && <a href={`tel:${salon.phoneE164}`} className="mt-6 block font-display text-4xl text-gold-soft hover:text-gold sm:text-5xl">{salon.phoneDisplay}</a>}
            </div>
            <BookingForm categories={categories} salon={salon} />
          </div>
        </section>

        <section id="visit" className="border-t border-gold/15 py-12">
          <div className="wrap grid gap-4 md:grid-cols-3">
            <div className="card">
              <h3 className="card-title">Find us</h3>
              <p className="mt-4 text-cream/75">{salon.address}</p>
              {salon.mapsUrl && <a href={salon.mapsUrl} target="_blank" rel="noopener" className="btn-line mt-6">Get directions</a>}
            </div>
            <div className="card">
              <h3 className="card-title">Opening hours</h3>
              {salon.demoNotice && <p className="mt-2 text-sm text-gold">{salon.demoNotice}</p>}
              {salon.hours.length > 0 ? (
                <dl className="mt-4 space-y-3">
                  {salon.hours.map((row) => (
                    <div key={row.id} className="flex justify-between gap-4 border-b border-cream/10 pb-3">
                      <dt className="text-cream/65">{row.day}</dt>
                      <dd className="text-right">{row.time}</dd>
                    </div>
                  ))}
                </dl>
              ) : (
                <p className="mt-4 text-cream/75">Please call or message us for today&apos;s opening hours.</p>
              )}
            </div>
            <div className="card">
              <h3 className="card-title">Stay in touch</h3>
              {salon.phoneE164 && <p className="mt-4"><a className="text-gold underline" href={`tel:${salon.phoneE164}`}>{salon.phoneDisplay}</a></p>}
              <div className="mt-5 flex flex-wrap gap-3">
                {socials.map(([label, url]) => <a key={label} href={url} target="_blank" rel="noopener" className="btn-line !px-4">{label}</a>)}
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-gold/15 pb-24 pt-8 sm:pb-8">
        <div className="wrap sm:text-center">
          <p className="font-display text-4xl text-cream">{salon.name}</p>
          <p className="mt-2 font-display text-xl italic text-gold-soft">{salon.slogan}</p>
          <p className="mt-5 text-sm text-cream/45">© {today.slice(0, 4)} {salon.name}, {salon.city}</p>
        </div>
      </footer>

      {chat && (
        <a href={chat} target="_blank" rel="noopener" aria-label="Chat with us on WhatsApp" className="fixed bottom-4 right-4 z-40 grid size-12 place-items-center rounded-full bg-[#25d366] text-white shadow-xl shadow-black/40 transition hover:scale-110 sm:size-14">
          <svg viewBox="0 0 24 24" className="size-6 sm:size-7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M3 21l1.6-4.8A8.5 8.5 0 1 1 8 19.5L3 21Z" />
            <path d="M9 8.5c0 3.5 3 6.5 6.5 6.5l1-1.5-2.5-1.2-.8 1c-1.4-.5-2.5-1.6-3-3l1-.8L10 7l-1 1.500Z" />
          </svg>
        </a>
      )}
    </>
  );
}
