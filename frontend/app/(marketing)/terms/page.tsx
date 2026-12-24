import { company } from "@/lib/company";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "Terms of service for GrowthikOS Digital Marketing Platform.",
};

export default function TermsPage() {
  return (
    <div className="bg-background">
      <section className="container-enterprise py-20">
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-primary-400">
          GrowthikOS Legal
        </p>
        <h1 className="heading-page text-foreground mt-3">
          Terms of Service
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-6 text-foreground/60">
          These terms explain how you may use GrowthikOS, what we expect from
          account holders, and how we handle subscriptions, data, and platform
          access.
        </p>
        <p className="mt-2 text-sm text-foreground/50">
          Last updated: July 13, 2026
        </p>
      </section>

      <section className="container-enterprise pb-20 max-w-4xl prose prose-neutral">
        <div className="space-y-8 text-foreground/80 leading-relaxed">
          <div>
            <h2 className="heading-section text-foreground mb-3">
              1. Acceptance of Terms
            </h2>
            <p>
              By accessing or using GrowthikOS, you agree to these Terms of
              Service and all policies referenced here. If you use the platform
              on behalf of a company or other entity, you confirm that you have
              authority to bind that entity.
            </p>
          </div>

          <div>
            <h2 className="heading-section text-foreground mb-3">
              2. Account Registration
            </h2>
            <p>
              You must provide accurate, current, and complete information when
              creating an account. You are responsible for keeping your login
              credentials secure and for all activity that occurs under your
              account.
            </p>
          </div>

          <div>
            <h2 className="heading-section text-foreground mb-3">
              3. Plans, Billing, and Refunds
            </h2>
            <ul className="mt-2 space-y-1 text-sm">
              <li>Paid plans are billed in the currency shown at checkout.</li>
              <li>Subscriptions renew automatically unless cancelled before the renewal date.</li>
              <li>Upgrades may apply immediately; downgrades typically take effect on the next billing cycle.</li>
              <li>Taxes, payment processor fees, and applicable government charges may be added where required.</li>
              <li>Refund eligibility, if any, depends on the plan terms shown at purchase and applicable law.</li>
            </ul>
          </div>

          <div>
            <h2 className="heading-section text-foreground mb-3">
              4. Acceptable Use
            </h2>
            <p>
              You agree not to misuse GrowthikOS. In particular, you must not
              use the platform to:
            </p>
            <ul className="mt-2 space-y-1 text-sm">
              <li>Send spam, deceptive, or unlawful messages.</li>
              <li>Upload malware, exploit code, or harmful content.</li>
              <li>Access accounts, data, or systems without authorization.</li>
              <li>Infringe intellectual property, privacy, or publicity rights.</li>
              <li>Resell, sublicense, or redistribute the platform without permission.</li>
            </ul>
          </div>

          <div>
            <h2 className="heading-section text-foreground mb-3">
              5. Customer Data
            </h2>
            <p>
              You retain ownership of the data you upload or create in
              GrowthikOS. You grant us the limited rights needed to host,
              process, secure, and display that data as part of providing the
              service. You are responsible for ensuring you have the rights and
              permissions needed to submit the data.
            </p>
          </div>

          <div>
            <h2 className="heading-section text-foreground mb-3">
              6. Service Availability
            </h2>
            <p>
              We aim to keep the platform available and responsive, but we do
              not guarantee uninterrupted service. Scheduled maintenance,
              emergency patches, third-party outages, or internet issues may
              affect availability.
            </p>
          </div>

          <div>
            <h2 className="heading-section text-foreground mb-3">
              7. Termination
            </h2>
            <p>
              You may stop using GrowthikOS at any time. We may suspend or
              terminate access if we believe you violated these terms, created a
              security risk, or used the platform in a way that may harm other
              users or the service.
            </p>
          </div>

          <div>
            <h2 className="heading-section text-foreground mb-3">
              8. Limitation of Liability
            </h2>
            <p>
              To the fullest extent permitted by law, GrowthikOS is provided
              without warranties of any kind. We are not liable for indirect,
              incidental, special, consequential, or punitive damages arising
              from your use of the service.
            </p>
          </div>

          <div>
            <h2 className="heading-section text-foreground mb-3">
              9. Governing Law
            </h2>
            <p>
              These terms are governed by the laws applicable in India, unless a
              separate written agreement states otherwise. Venue and dispute
              resolution terms may be specified in a commercial contract or
              order form.
            </p>
          </div>

          <div>
            <h2 className="heading-section text-foreground mb-3">
              10. Contact
            </h2>
            <p>
              Questions about these terms can be sent to {company.email}
              or to Growthik Media, {company.addressLines.join(", ")}.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
