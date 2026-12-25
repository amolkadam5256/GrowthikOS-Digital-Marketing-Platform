# 24. Billing आणि client invoices

**थोडक्यात:** दोन वेगळ्या गोष्टी. (अ) ग्राहक GrowthikOS साठी पैसे देतो. (ब) Agency तिच्या clients ना बिल पाठवते.

**Status:** Partly: plans, limits, trial, invoices and coupons work. Razorpay code exists on the server, there is no payment screen. (B) is new. **Rights:** `billing.read`, `billing.manage`.

## A. Paying for GrowthikOS

Screens: `/billing` plan, usage against limits, invoices, payment method; checkout.

1. The server makes the Razorpay order. The browser never decides the price.
2. A plan starts only after a signed webhook or a checked signature. The browser's "success" is not proof.
3. The same webhook twice has one effect.
4. Upgrade now with a fair part of the price; downgrade at the end of the period. If people or clients exceed the new plan, ask what to pause. Delete nothing.
5. Failed payment: tries on day 1, 3 and 5, message each time, then read only. Data stays at least 30 days.
6. GST invoice with number, GSTIN, state and tax split. Let an accountant check it.
7. Extra packs: people, messages, AI credits. WhatsApp fees as a separate line.

## B. Invoices for clients

Screens: `/tools/invoices`, `/tools/invoices/[id]`, `/tools/quotes`.

Quote → accepted → invoice → reminder → paid. Monthly repeat, ad spend with a percentage, payment link of the agency's **own** Razorpay account. We do not hold the money.

## Data

Existing: `billing_plans`, `subscriptions`, `invoices`, `payments`, `coupons`, `usage_logs`, `tax_rules`, `credit_notes`. New: `client_invoices`, `client_invoice_lines`, `quotes`, `payment_webhooks`.

## API

`POST /billing/checkout`, `POST /billing/webhooks/razorpay`, `POST /billing/change-plan`, `GET|POST /client-invoices`, `POST /client-invoices/{id}/send`.

## Done when

- [ ] A changed price in the browser is refused.
- [ ] A real small payment and its refund work.
- [ ] Two upgrades at once charge once.
- [ ] Invoice numbers have no gaps and no doubles.
- [ ] Tests that try to break this are in `test_security.py`.

## Tool details

From the saved tools: [08-work-and-documents](../tools/08-work-and-documents.md).
