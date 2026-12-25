# Design आणि images

**थोडक्यात:** Templates मधून post, stock photos, thumbnails आणि logo. Canva सारखा पूर्ण editor स्वतः बनवायचा नाही; 90% रोजच्या कामासाठी templates पुरतात, उरलेल्यासाठी Canva जोडायचे.

**Page:** `/tools/content/images`: Templates, Create with AI, Stock, My files.

## 1. Template designs (build)

- A template is data: size, layers, places for picture, title, price, logo. The brand kit fills colors and fonts.
- The server draws HTML to PNG or PDF with the same engine for preview and result, so nothing moves.
- Start with 30 templates: offer, festival, review, quote, before and after, team, hiring, carousel, story, thumbnail.
- One click makes all sizes. The person can move text and picture for each size.
- Bulk: a table with 50 products gives 50 posts.
- Fonts must have Marathi and Hindi letters. Test joined letters such as क्ष, त्र, श्री.

## 2. Canva (connect)

[Connect API](https://www.canva.dev/docs/connect/): open a design, come back, export into our library. A public app must pass Canva's review, and preview features are not allowed in it. For filling brand templates Canva's own pages disagree on the needed plan (Pro or Enterprise): ask before building.

## 3. Photopea (embed, after a check)

Photopea can run in a frame and [receive files](https://www.photopea.com/api/). Its page calls the API free, but we found no clear sentence about a paid product. Write to them first. Then: open the picture from our library, save back as a new version, allow only `https://www.photopea.com` in `frame-src` and check the sender of each message.

## 4. Stock pictures (connect)

| Source | Rule to follow |
|-|-|
| [Unsplash](https://help.unsplash.com/api-guidelines) | Show their image address directly, name the photographer and Unsplash, report a "download" when a picture is used |
| [Pixabay](https://pixabay.com/api/docs/) | 100 requests in 60 seconds, save search results for 24 hours, show the source |
| Pexels | Read its current API page; it blocked our reader |

One search box, results mixed, source and license saved in `media_assets`. Unsplash addresses must be allowed in `img-src`.

**Only links, no import:** Freepik, Flaticon, Icons8, Lummi, Mockup World, PNGEgg. Licenses differ per file, and with PNGEgg the origin of a file is often unclear. **unDraw** may be used on our own pages, but its [license](https://undraw.co/license) forbids putting the pictures into a tool or packing them.

## 5. AI pictures and thumbnails

1. Form: goal, subject, style, size, language of the text.
2. AI makes the picture **without** text and logo. Code adds text and logo, so spelling is always right.
3. Four versions; pay only for finished ones.
4. Thumbnail: at most 5 words, tested at 160 pixels width, space left at the bottom right for the time.
5. No real person without their permission, no logos of others, no false before and after pictures.

## 6. Logo

Name, field, style → 12 suggestions from open fonts and simple shapes → SVG, PNG, black and white, small icon → brand kit. Say clearly: this is a start, it is not a trademark check.

## Not built: Erasio

[Erasio](https://erasio.io/tool) removes the marks that show a picture was made by AI. We do not offer that. Hiding the origin damages trust and can break the provider's terms. Removing an object from one's own photo is fine and belongs to "AI edit".

## Done when

- [ ] 30 templates look right in Marathi, Hindi and English in all sizes.
- [ ] 50 products become 50 posts in 2 minutes.
- [ ] Every stock picture shows its source and license.
- [ ] A changed logo appears in new designs, old ones stay as they were.
