# 11. Image SEO

**थोडक्यात:** Link टाका. Website वर किती images आहेत, प्रत्येकाची size, प्रकार, alt text दिसेल. एका image वर click करा, हाताने किंवा AI ने बदला, आणि थेट website वर लावा.

**Status:** New. This is our main difference. **Rights:** `seo.read`, `seo.write`; applying *(new: `site.publish`)*.

## Screens

**`/tools/seo/[site]/images`**
Top: total images, total size, possible saving, missing alt text, too large, broken.
Grid or table: picture, page, file size, real size, shown size, format, alt text, problems. Filters and bulk selection.

**Opening one image** (panel on the right)

| Part | Content |
|-|-|
| Preview | Before and after, with a slider |
| Facts | Size in KB, width × height, shown width, format, pages that use it, status |
| By hand | Crop, width, format, quality, file name, alt text, replace |
| AI | Alt text, better file name, remove background, larger version |
| Result | "480 KB → 92 KB", quality note |
| Buttons | Download, Save draft, Ask for approval, Update website, Undo |

## Checks

| Check | Start value |
|-|-|
| File too large | Over 100 KB normal, over 200 KB main picture |
| Larger than shown | More than 2 × shown width |
| Old format | JPEG or PNG where WebP or AVIF is at least 20% smaller |
| Alt text | Missing, file name as alt text, same on many images |
| Decorative | Empty alt is correct, no problem |
| Layout jumps | No width and height |
| Main picture | Must not load lazily |
| Broken | 404 or wrong type |

These start values are ours and can be changed per website. Sitechecker also uses [100 KB](https://sitechecker.pro/website-image-crawler/).

## Flow

1. Take pictures from `img`, `srcset`, `picture`, CSS backgrounds and share images. The same file on ten pages is one image with ten places.
2. Read size from the header first, download only when needed.
3. Make a better copy in the background. The original is always kept.
4. AI alt text uses the picture, page title and nearby text, in the page's language, at most about 125 letters. No stuffed keywords. It never guesses who a person is.
5. A person looks, changes, approves. Bulk: at most 100 in one approval, shown as a list.
6. Update through [website connect](12-website-connect.md): add the new file, change the places that use it, never delete the old one.
7. Open the live page and check. If the picture is broken, go back by itself.

## Website differences

- **WordPress:** changing alt text in the library does not change pages that already contain the image ([ticket](https://core.trac.wordpress.org/ticket/63818)). Update both.
- **Shopify:** `fileUpdate` changes alt text and image.
- **GitHub:** a pull request with new files and changed code.
- **No connection:** a ZIP with better files and a CSV with alt texts.

## Tools

`pyvips` or Pillow for sizes and formats. Check each file's real type, refuse files over 25 MB or 50 megapixels, remove location data from photos, clean SVG files.

## Data

`site_images(site_id, url, hash, bytes, width, height, format)`, `image_places(image_id, page_id, shown_width, alt, selector)`, `image_versions`, `image_changes(before, after, approved_by, applied_at, undone_at)`.

## API

`POST /seo/sites/{id}/images/scan`, `GET /seo/sites/{id}/images`, `GET /seo/images/{id}`, `POST /seo/images/{id}/optimize|alt-text|apply|undo`, `POST /seo/images/bulk`.

## Copyright

Downloading in bulk is for websites the person owns or may use. Ask them to confirm it, and keep that confirmation.

## Speed and limits

Images of one page listed in 5 seconds when the website answers in time. One picture improved in 5 seconds. Counted: images improved per month, AI credits.

## Done when

- [ ] 100 images go from scan to approval within 20 minutes with a real customer, measured.
- [ ] Undo restores the page exactly.
- [ ] Nothing changes on a website without an approval in the log.
- [ ] A fake picture file and an SVG with a script are refused.

## Tool details

From the saved tools: [01-quick-tools](../tools/01-quick-tools.md).
