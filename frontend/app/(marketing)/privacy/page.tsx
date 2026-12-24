import { company } from "@/lib/company";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "Privacy policy for GrowthikOS Digital Marketing Platform.",
};

export default function PrivacyPage() {
  return (
    <div className="bg-background">
      <section className="container-enterprise py-20">
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-primary-400">
          GrowthikOS Legal
        </p>
        <h1 className="heading-page text-foreground mt-3">
          Privacy Policy
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-6 text-foreground/60">
          This policy explains what information we collect, how we use it, when
          we share it, and the choices you have over your data in GrowthikOS.
        </p>
        <p className="mt-2 text-sm text-foreground/50">
          Last updated: July 13, 2026
        </p>
      </section>

      <section className="container-enterprise pb-20 max-w-4xl prose prose-neutral">
        <div className="space-y-8 text-foreground/80 leading-relaxed">
          <div>
            <h2 className="heading-section text-foreground mb-3">
              1. Information We Collect
            </h2>
            <p>
              We collect information you provide directly, information created
              through your use of the platform, and limited technical data
              needed to keep the service secure and reliable.
            </p>
            <ul className="mt-2 space-y-1 text-sm">
              <li>Account details such as name, email address, and password.</li>
              <li>Organization and workspace details you add to the platform.</li>
              <li>Billing and subscription information processed through payment providers.</li>
              <li>Usage logs, product interactions, and diagnostic information.</li>
              <li>Support messages, feedback, and communication preferences.</li>
            </ul>
          </div>

          <div>
            <h2 className="heading-section text-foreground mb-3">
              2. How We Use Information
            </h2>
            <p>
              We use the information we collect to operate GrowthikOS and
              improve the product experience.
            </p>
            <ul className="mt-2 space-y-1 text-sm">
              <li>Create and maintain your account and workspace.</li>
              <li>Process transactions and send billing-related notices.</li>
              <li>Provide support, product updates, and security alerts.</li>
              <li>Monitor performance, diagnose issues, and improve features.</li>
              <li>Personalize your workspace based on saved settings and preferences.</li>
            </ul>
          </div>

          <div>
            <h2 className="heading-section text-foreground mb-3">
              3. Sharing and Disclosure
            </h2>
            <p>
              We do not sell personal data. We share information only with
              service providers who help us operate the platform, when you ask
              us to share it, or when we are required to do so by law.
            </p>
          </div>

          <div>
            <h2 className="heading-section text-foreground mb-3">
              4. Data Security
            </h2>
            <p>
              We use technical and organizational safeguards designed to protect
              your information from unauthorized access, loss, or misuse.
              Access to production data is restricted to authorized personnel,
              and we review access on a need-to-know basis.
            </p>
          </div>

          <div>
            <h2 className="heading-section text-foreground mb-3">
              5. Data Retention
            </h2>
            <p>
              We retain data only for as long as necessary to provide the
              service, comply with legal obligations, resolve disputes, and
              enforce our agreements. If you delete your account or request
              removal, we will handle the request according to our retention and
              deletion processes.
            </p>
          </div>

          <div>
            <h2 className="heading-section text-foreground mb-3">
              6. Your Rights
            </h2>
            <p>
              Depending on where you live, you may have the right to access,
              correct, export, restrict, or delete your personal information.
              You can also contact us if you want to object to or limit certain
              processing activities.
            </p>
          </div>

          <div>
            <h2 className="heading-section text-foreground mb-3">
              7. Cookies and Analytics
            </h2>
            <p>
              We use cookies and similar technologies for authentication,
              session management, security, and analytics. You can control
              cookies through your browser settings, though some features may
              not work properly if essential cookies are disabled.
            </p>
          </div>

          <div>
            <h2 className="heading-section text-foreground mb-3">
              8. International Transfers
            </h2>
            <p>
              Depending on the services you use, your information may be
              processed in countries other than your own. Where required, we use
              appropriate safeguards for those transfers.
            </p>
          </div>

          <div>
            <h2 className="heading-section text-foreground mb-3">
              9. Contact Us
            </h2>
            <p>
              For privacy questions or requests, contact {company.email}
              or write to Growthik Media, {company.addressLines.join(", ")}.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
