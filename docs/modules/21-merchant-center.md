# 21. Merchant Center

**थोडक्यात:** Online दुकानासाठी. कोणती products Google Shopping वर दिसतात, कोणती नाकारली आणि का.

**Status:** New. **Rights:** `ads.read`, `ads.write` *(new)*.

## Screens

`/tools/shopping` approved, limited, refused; `/products` table; `/products/[id]` problem and fix; `/feeds` source and last load.

## Logic

1. Use only the **Merchant API**. The old Content API ended on [18 August 2026](https://developers.google.com/shopping-content/guides/sunset).
2. Load products and problems daily. Group by reason: "214 products have no GTIN".
3. Order by lost sales: visits and price of the product.
4. AI writes better titles from real product data: brand, type, size, color. It never invents a feature.
5. Price and stock must equal the website. Check a sample daily, alert on a difference.
6. A fix goes to the source (Shopify, WooCommerce or feed), otherwise the next load removes it.
7. Pictures: size, white background, no text on them. Uses [Image SEO](11-image-seo.md).

## Connections

[Merchant API MCP](https://developers.google.com/merchant/api/guides/agentic-tools/merchant-data-mcp) is Alpha and shares the normal quota. For the assistant only.

## Data

`merchant_accounts`, `products`, `product_issues`, `product_changes`.

## API

`GET /shopping/products`, `GET /shopping/issues`, `POST /shopping/products/{id}/suggest`, `POST /shopping/changes/{id}/approve`.

## Done when

- [ ] Numbers of approved and refused products match Google's screen.
- [ ] 10,000 products load without slowing the page.
- [ ] A price is never changed by AI.
