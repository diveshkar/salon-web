import { z } from 'zod';

const text = (max: number) => z.string().trim().max(max);
const required = (max: number) => text(max).min(1, 'Required');
const id = z.string().regex(/^[a-z0-9-]{1,60}$/, 'Invalid id');

/** Uploaded media, a file in /public, or an https address. Nothing else. */
const imageUrl = text(600).refine(
  (v) => v === '' || /^https:\/\/[^\s"'<>]+$/.test(v) || /^\/(?!\/)[A-Za-z0-9._\-/]+$/.test(v),
  'Use an uploaded image or an https address',
);
const link = text(400).refine((v) => v === '' || /^https:\/\/[^\s"'<>]+$/.test(v), 'Must start with https://');
const day = z.union([z.literal(''), z.iso.date()]);

const image = z.object({ url: imageUrl, alt: text(200) });
const photo = z.object({ id, url: imageUrl.min(1, 'Add an image'), alt: text(200) });

export const serviceSchema = z.object({
  id,
  name: required(90),
  note: text(160),
  summary: text(600),
  /** Minor units (cents). null shows "Price on request". */
  priceMinor: z.number().int().min(0).max(100_000_000).nullable(),
  duration: text(40),
  includes: z.array(required(160)).max(20),
  beforeVisit: text(400),
  photos: z.array(photo).max(8),
  featured: z.boolean(),
  hidden: z.boolean(),
});

export const categorySchema = z.object({
  id,
  label: required(40),
  title: required(80),
  blurb: text(300),
  hidden: z.boolean(),
  photo: image,
  services: z.array(serviceSchema).max(60),
});

export const offerSchema = z
  .object({
    id,
    title: required(90),
    description: text(300),
    poster: image,
    discountType: z.enum(['percent', 'fixed']),
    /** Percent: 1 to 100. Fixed: minor units. */
    value: z.number().int().positive('Enter a discount above zero'),
    serviceIds: z.array(id).min(1, 'Choose at least one service'),
    startDate: day,
    endDate: day,
    active: z.boolean(),
    showPopup: z.boolean(),
  })
  .superRefine((o, ctx) => {
    if (o.discountType === 'percent' && o.value > 100) {
      ctx.addIssue({ code: 'custom', path: ['value'], message: 'A percentage cannot be above 100' });
    }
    if (o.startDate && o.endDate && o.endDate < o.startDate) {
      ctx.addIssue({ code: 'custom', path: ['endDate'], message: 'End date is before the start date' });
    }
  });

export const contentSchema = z
  .object({
    salon: z.object({
      name: required(60),
      descriptor: text(80),
      city: text(60),
      slogan: text(120),
      promise: text(200),
      phoneDisplay: text(30),
      phoneE164: z.string().regex(/^(\+\d{8,15})?$/, 'Use the form +94771234567'),
      whatsapp: z.string().regex(/^(\d{8,15})?$/, 'Digits only, with country code'),
      address: text(200),
      mapsUrl: link,
      facebook: link,
      instagram: link,
      tiktok: link,
      currencyCode: z.string().regex(/^[A-Z]{3}$/, 'Three letter code, such as LKR'),
      currencySymbol: required(6),
      timezone: z.enum(['Asia/Colombo', 'Asia/Kolkata', 'Asia/Dubai', 'Europe/London']),
      hours: z.array(z.object({ id, day: required(40), time: required(60) })).max(10),
      policies: z.array(required(240)).max(20),
      /** While filled in, the site shows this note and asks search engines not to list it. */
      demoNotice: text(200).default(''),
    }),
    hero: z.object({
      headline: required(90),
      accent: text(40),
      subhead: text(240),
      ctaLabel: required(30),
      cover: image,
      useVideo: z.boolean(),
    }),
    about: z.object({
      title: required(90),
      body: text(2000),
      image,
      highlights: z.array(required(80)).max(8),
      stylistName: text(60),
      stylistRole: text(120),
      stylistDetails: z.array(required(120)).max(8),
    }),
    categories: z.array(categorySchema).max(20),
    offers: z.array(offerSchema).max(30),
    groom: z.object({ title: required(80), intro: text(400), photos: z.array(photo).max(30) }),
    gallery: z
      .array(z.object({ id, url: imageUrl.min(1, 'Add an image'), caption: text(160), album: required(40) }))
      .max(120),
  })
  .superRefine((content, ctx) => {
    const seen = new Set<string>();
    const ids = [
      ...content.categories.map((c) => c.id),
      ...content.categories.flatMap((c) => c.services.map((s) => s.id)),
      ...content.offers.map((o) => o.id),
    ];
    for (const value of ids) {
      if (seen.has(value)) ctx.addIssue({ code: 'custom', path: [], message: `Duplicate id: ${value}` });
      seen.add(value);
    }
  });

export type SiteContent = z.infer<typeof contentSchema>;
export type Category = z.infer<typeof categorySchema>;
export type Service = z.infer<typeof serviceSchema>;
export type Offer = z.infer<typeof offerSchema>;
