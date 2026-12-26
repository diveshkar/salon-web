// Starting content, used until the owner first publishes from the admin.
//
// Verified from the salon's card and flyers (details-salon/): name, slogan, promise, address,
// phone, social handles, the stylist's qualification and the three Christmas discounts.
// NOT verified, so left empty: prices, durations, opening hours and booking policies.
// Photos are Unsplash stock carried over from the earlier site. See ASSETS.md.
import type { Category, Service, SiteContent } from './schema';

const unsplash = (photo: string, width = 1200) =>
  `https://images.unsplash.com/photo-${photo}?auto=format&fit=crop&w=${width}&q=75`;
const slug = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
const shots = (prefix: string, list: [string, string][]) =>
  list.map(([photo, alt], i) => ({ id: `${prefix}-${i + 1}`, url: unsplash(photo), alt }));

type Entry = [name: string, note: string, summary: string, photos: [string, string][], featured?: boolean];

const services = (entries: Entry[]): Service[] =>
  entries.map(([name, note, summary, photos, featured]) => ({
    id: slug(name),
    name,
    note,
    summary,
    priceMinor: null,
    duration: '',
    includes: [],
    beforeVisit: '',
    photos: shots(slug(name).slice(0, 50), photos),
    featured: featured ?? false,
    hidden: false,
  }));

const category = (id: string, label: string, title: string, blurb: string, cover: [string, string], entries: Entry[]): Category => ({
  id,
  label,
  title,
  blurb,
  hidden: false,
  photo: { url: unsplash(cover[0]), alt: cover[1] },
  services: services(entries),
});

const wash: [string, string] = ['1634449571010-02389ed0f9b0', 'Relaxing hair wash'];
const brush: [string, string] = ['1580618672591-eb180b1a973f', 'Blow-dry with a round brush'];
const curls: [string, string] = ['1560869713-7d0a29430803', 'Glossy curls with a curling wand'];
const updo: [string, string] = ['1774660810725-fb04e002003d', 'Stylist creating an updo'];
const mensCut: [string, string] = ['1605497788044-5a32c7078486', "Men's cut and blow-dry"];
const strands: [string, string] = ['1602549179763-ce6c9df961b7', 'Smooth, straight strands'];
const mask: [string, string] = ['1570172619644-dfd03ed5d881', 'Facial mask treatment'];
const cleanse: [string, string] = ['1616394584738-fc6e612e71b9', 'Deep cleansing facial'];
const manicure: [string, string] = ['1632345031435-8727f6897d53', 'Manicure in progress'];
const footSoak: [string, string] = ['1519419451778-14599a49ec41', 'Pedicure foot soak'];
const footFlowers: [string, string] = ['1519415510236-718bdfcd89c8', 'Floral foot bath'];
const barber: [string, string] = ['1503951914875-452162b0f3f1', 'Precision scissor work'];
const groomReady: [string, string] = ['1606216769783-a7dbe227a17f', 'Groom ready in a dark suit'];
const inking: [string, string] = ['1565058379802-bbe93b2f703a', 'Artist inking an arm'];
const forearm: [string, string] = ['1568515045052-f9a854d70bfd', 'Detail work on a forearm'];

export const seedContent: SiteContent = {
  salon: {
    name: 'Salon LUSH',
    descriptor: 'Unisex salon · Matara',
    city: 'Matara',
    slogan: 'Look Good. Feel Good.',
    promise: 'Professional hair & beauty service you can trust',
    phoneDisplay: '076 268 0200',
    phoneE164: '+94762680200',
    whatsapp: '94762680200',
    address: 'No. 123, 3rd Floor, Issadeen Town, Akuressa Road, Matara',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Salon+LUSH+Isadeen+Town+Akuressa+Road+Matara',
    facebook: 'https://www.facebook.com/salonlush',
    instagram: 'https://www.instagram.com/salonlush/',
    tiktok: 'https://www.tiktok.com/@salonlushlk',
    currencyCode: 'LKR',
    currencySymbol: 'Rs.',
    timezone: 'Asia/Colombo',
    hours: [],
    policies: [],
    demoNotice: '',
  },
  hero: {
    headline: 'Where Matara comes to feel',
    accent: 'lush.',
    subhead: 'Professional hair and beauty service you can trust, for ladies and gents.',
    ctaLabel: 'Book appointment',
    cover: { url: unsplash('1600948836101-f9ffda59d250', 1800), alt: 'Salon styling chairs and mirrors' },
    useVideo: true,
  },
  about: {
    title: 'A unisex salon in the heart of Matara',
    body: 'Salon LUSH looks after hair, beauty, grooming and tattoo work for ladies and gents.\n\nYou will find us on the 3rd floor at Issadeen Town, Akuressa Road.',
    image: { url: unsplash('1633681926022-84c23e8cb2d6'), alt: 'Bright salon styling floor' },
    highlights: ['Premium products', 'Professional, experienced team', 'Hygienic and safe environment'],
    stylistName: 'Chamindu Priyanath',
    stylistRole: 'Professional hairdresser, NVQ Level 4 qualified',
    stylistDetails: ['Advanced Level Salon', 'Experienced salon expert'],
  },
  categories: [
    category('hair', 'Hair', 'Hair care and styling', 'Cuts and styling for ladies and gents, colouring, treatments and head massage.', brush, [
      ['Keratin Treatment', 'Restores moisture and tames frizz', 'A smoothing treatment that restores moisture and tames frizz, leaving hair soft, glossy and easier to manage.', [strands, wash, brush], true],
      ['Hair Colouring', 'Bold tones to subtle dimension', 'Shades blended for your skin tone and style, from bold berry tones to soft dimension.', [curls, brush]],
      ['Hair Straightening', 'Sleek, smooth finish', 'A sleek, smooth finish that stays manageable day to day.', [strands, brush]],
      ["Ladies' Hair Cutting & Styling", 'Layers, shaping and blow-dry', 'Face-framing layers that add movement and shape, finished with a blow-dry.', [brush, updo]],
      ["Men's Hair Cutting & Styling", 'Clean lines and sharp fades', 'Clean lines and a sharp fade, styled to finish.', [mensCut, barber]],
      ['Botox Hair Treatment', 'Repairs and smooths damaged hair', 'A deep conditioning treatment that helps repair damaged hair and leaves it smoother.', [strands, wash]],
      ['Hair Spa Treatment', 'Nourishes hair and scalp', 'A relaxing treatment that nourishes the hair and scalp.', [wash, brush]],
      ['Oil Treatment', 'Warm oil care for dry hair', 'Warm oil worked through the hair and scalp to soften dry hair.', [wash, curls]],
      ['Head Massage & Relaxation Care', 'Unwind and de-stress', 'A calming head massage to help you unwind.', [wash, mask]],
    ]),
    category('skin', 'Skin & Beauty', 'Facials and skin care', 'Facials and hydra facials, skincare treatments and body waxing.', mask, [
      ['Hydra Facial', 'Deep cleanse and hydration', 'A deep cleanse with hydration that leaves skin fresh and bright.', [cleanse, mask], true],
      ['Deep Skincare Treatment', 'Matched to your skin', 'A facial treatment matched to your skin type and concerns.', [mask, cleanse]],
      ['Body Waxing', 'Arms, legs or face', 'Smooth skin with warm wax.', [['1696192410531-dc179772a0e8', 'Warm wax']]],
    ]),
    category('nails', 'Nails & Pedicure', 'Hands and feet', 'Manicures, gel polish and pedicures, on your own or side by side.', footSoak, [
      ['Classic Manicure', 'Shape, cuticle care and polish', 'Neat hands with shaped nails and your choice of polish.', [manicure]],
      ['Gel Polish', 'Glossy colour that lasts', 'Glossy, chip-resistant colour cured under a lamp.', [['1772322586785-3a34772cbc61', 'Marbled nail art'], manicure]],
      ['Signature Pedicure', 'Soak, scrub and massage', 'A relaxing soak, scrub and massage for tired feet.', [footSoak, footFlowers], true],
      ['Couple Pedicure', 'Two guests, side by side', 'Two pedicures at the same time, seated side by side.', [footFlowers, footSoak]],
    ]),
    category('groom', 'Grooming & Events', 'Grooming and event looks', 'Everyday grooming, groom packages, event makeup and party hair setting.', groomReady, [
      ['Groom Classic', 'Haircut and hair setting', 'A sharp haircut and hair setting for your big day.', [barber, groomReady]],
      ['Groom Signature', 'Cut, setting and natural makeup', 'Cut, setting and subtle makeup so you look natural in person and in photos.', [groomReady, mensCut], true],
      ['Groom Royal', 'Facial, cut, setting, makeup and manicure', 'The full groom experience, from facial to final touches.', [['1745270019379-ddd8da719f55', 'Final touches to the suit']]],
      ['Grooming Services', 'Beard shaping and tidy-up', 'Beard shaping and finishing touches to keep you looking sharp.', [barber, mensCut]],
      ['Event Makeup', 'Subtle, natural finish', 'A natural finish that lasts through functions and photography.', [['1487412947147-5cebf100ffc2', 'Natural event makeup']]],
      ['Party Hair Setting', 'Hold that lasts all night', 'Curls, waves or an updo with lasting hold.', [updo, curls]],
    ]),
    category('tattoo', 'Tattoo Art', 'Tattoo studio', 'Mini pieces, custom designs and cover-ups. Ask us about size and detail.', inking, [
      ['Mini Tattoo', 'Small, simple linework', 'A small, simple linework design.', [forearm, inking]],
      ['Medium Piece', 'Shaded designs', 'A mid-sized design with shading and detail.', [['1598371839696-5c5bb00bdc28', 'Floral arm tattoo'], inking]],
      ['Large Custom Design', 'Planned with you', 'Original artwork planned with you and completed over one or more sessions.', [['1611501275019-9b5cda994e8d', 'Large back and shoulder piece'], inking], true],
      ['Cover-up Consultation', 'Rework an older tattoo', 'Talk with our artist about reworking or covering an older tattoo.', [['1769485016772-c5a4234a6be3', 'Wall of design sketches']]],
    ]),
  ],
  offers: (
    [
      ['christmas-couple-pedicure', 'Christmas couple pedicure', 'Unwind side by side this season.', 20, ['couple-pedicure']],
      ['christmas-keratin', 'Christmas keratin offer', 'Smooth, frizz-free hair for the holidays.', 15, ['keratin-treatment']],
      ['christmas-facials', 'Christmas facial offer', 'Fresh skin before your December events.', 10, ['hydra-facial', 'deep-skincare-treatment']],
    ] as const
  ).map(([offerId, title, description, value, serviceIds]) => ({
    id: offerId,
    title,
    description,
    poster: {
      url: '/christmas-offers.jpg',
      alt: 'Salon LUSH Christmas offers: couple pedicure 20% off, keratin treatments 15% off, facial treatments 10% off. Call 076 268 0200.',
    },
    discountType: 'percent' as const,
    value,
    serviceIds: [...serviceIds],
    startDate: '',
    endDate: '',
    active: true,
    showPopup: true,
  })),
  groom: {
    title: "The groom's suite",
    intro: 'Groom haircuts, hair setting and natural event makeup, led by stylist Chamindu Priyanath.',
    photos: shots('groom', [
      ['1635273051937-a0ddef9573b6', 'Stylist shaping a groom’s hair during a trial'],
      ['1745270008562-318fb7dbfe1a', 'Adjusting the bow tie'],
      ['1745270024275-bbf701b171ab', 'Fastening a cufflink'],
      ['1745270019379-ddd8da719f55', 'Final touches to the suit'],
      ['1445117627052-274425469152', 'Pinning on a boutonniere'],
      ['1606216769783-a7dbe227a17f', 'Groom ready in a dark suit'],
      ['1638432249748-829a35c334cf', 'Groom in a blue three-piece suit'],
      ['1762709313999-f0197c1c2700', 'Groom in gold traditional attire'],
      ['1606216769898-c88daccaa479', 'A quiet moment before the ceremony'],
    ]),
  },
  gallery: (
    [
      ['The space', [['1521590832167-7bcbfaa6381f', 'Salon interior'], ['1633681926022-84c23e8cb2d6', 'Bright styling floor'], ['1600948836101-f9ffda59d250', 'Styling chairs and mirrors'], ['1672642150048-fbfa1634804f', 'A quiet corner chair'], ['1551723454-7565a1f5b161', 'Lit vanity mirror']]],
      ['Styling', [['1595476108010-b4d1f102b1b1', 'Hair styling in progress'], brush, curls, updo, ['1522337360788-8b13dee7a37e', 'Long layered waves'], mensCut]],
      ['Colour', [['1617391654484-2894196c2cc9', 'Colour being applied'], ['1605980625982-b128a7e7fde2', 'Highlights in foils'], ['1586266195531-76cfa365cb43', 'Copper red bob'], ['1554519515-242161756769', 'Vivid purple blend']]],
      ['Nails', [['1604654894610-df63bc536371', 'Finished manicure'], manicure, ['1610992015762-45dca7fa3a85', 'Soft pink manicure'], footFlowers]],
      ['Makeup', [['1487412947147-5cebf100ffc2', 'Natural event makeup'], ['1610173827043-9db50e0d8ef9', 'Bridal look in red and gold'], ['1774814305111-8298b8cde459', 'Finishing the lashes']]],
      ['Ink', [['1598371839696-5c5bb00bdc28', 'Floral arm tattoo'], forearm, inking, ['1775135981378-4e7c1767436d', 'Inside the tattoo studio']]],
    ] as [string, [string, string][]][]
  ).flatMap(([album, list]) =>
    list.map(([photo, caption], i) => ({ id: `${slug(album)}-${i + 1}`, url: unsplash(photo, 1400), caption, album })),
  ),
};
