# Images, video and fonts

Stock media was carried over from the earlier Angular site. None of it shows the real salon.
Replace it with the salon's own photos in the admin when possible.

| Asset | Where it is listed | Source | Terms |
| --- | --- | --- | --- |
| Stock photos | `src/lib/seed-content.ts` (each URL is `images.unsplash.com/photo-<id>`) | Unsplash | [Unsplash License](https://unsplash.com/license): free for commercial use, no credit required. Does not grant model or trademark releases |
| Hero clips 357, 373, 40587 | `src/components/site/HeroMedia.tsx` | Mixkit | [Mixkit licences](https://mixkit.co/license/) |
| Hero clips 7754865, 4855927 | same file | Pexels | [Pexels License](https://www.pexels.com/license/) |
| Offer poster `public/christmas-offers.jpg` | seed content | The salon's own flyer (its artwork was made by the salon or its printer) | Confirm the printer allows web use |
| Favicon `public/favicon.svg` | layout | Earlier project | Project owned |
| Fraunces, Hanken Grotesk | `src/app/layout.tsx` | Google Fonts, self hosted at build | SIL Open Font License |

Not verified: the photographer and licence of each individual file. The URLs were inherited
from the earlier project and were not traced back to their photo pages. Check them, or replace
them, before launch.

Stock media is loaded from the providers' servers. If a clip fails, the cover photo stays on
screen. The videos can be switched off in Admin, Hero.
