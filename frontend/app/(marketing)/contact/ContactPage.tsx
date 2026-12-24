"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { company, whatsappLink } from "@/lib/company";
import { SocialLinks } from "@/components/marketing/SocialLinks";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Mail,
  Phone,
  MapPin,
  MessageCircle,
  Clock,
  CheckCircle,
} from "lucide-react";

const contactMethods = [
  {
    icon: MessageCircle,
    title: "WhatsApp",
    description: "The quickest way to reach us",
    value: company.phone.label,
    link: whatsappLink(),
  },
  {
    icon: Phone,
    title: "Call us",
    description: `Or ${company.phoneAlt.label}`,
    value: company.phone.label,
    link: company.phone.href,
  },
  {
    icon: Mail,
    title: "Email us",
    description: `Or ${company.emailAlt}`,
    value: company.email,
    link: `mailto:${company.email}`,
  },
  {
    icon: MapPin,
    title: "Visit us",
    description: "Warje, Pune",
    value: "Open in Google Maps",
    link: company.mapsUrl,
  },
];

const inquiryTypes = [
  "Sales Inquiry",
  "Product Demo",
  "Partnership",
  "Support",
  "Press & Media",
  "Other",
];

export function ContactPage() {
  const [openedIn, setOpenedIn] = useState<"WhatsApp" | "email" | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    company: "",
    phone: "",
    inquiryType: "Sales Inquiry",
    message: "",
  });

  /** There is no mail server yet, so the message goes through the visitor's own app. */
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const submitter = (e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    const text = [
      `Name: ${formData.name}`,
      `Email: ${formData.email}`,
      ...(formData.company ? [`Company: ${formData.company}`] : []),
      ...(formData.phone ? [`Phone: ${formData.phone}`] : []),
      `About: ${formData.inquiryType}`,
      "",
      formData.message,
    ].join("\n");

    if (submitter?.value === "email") {
      window.location.href = `mailto:${company.email}?subject=${encodeURIComponent(formData.inquiryType)}&body=${encodeURIComponent(text)}`;
      setOpenedIn("email");
    } else {
      window.open(whatsappLink(text), "_blank", "noopener,noreferrer");
      setOpenedIn("WhatsApp");
    }
  };

  return (
    <div className="bg-background">
      {/* Hero */}
      <section className="page-hero under-header site-navy site-glow">
        <h1 className="heading-page text-foreground">
          Get in touch
        </h1>
        <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
          Ask a question, book a demo or tell us about your project.
        </p>
      </section>

      {/* Contact Methods */}
      <section className="container-enterprise pb-16">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          {contactMethods.map((method) => (
            <a
              key={method.title}
              href={method.link}
              className="rounded-xl border border-border bg-card p-6 transition hover:border-primary/30 hover:shadow-md"
            >
              <div className="rounded-lg bg-primary/10 p-3 w-fit">
                <method.icon className="h-5 w-5 text-primary-400" />
              </div>
              <h3 className="mt-4 font-bold text-foreground">{method.title}</h3>
              <p className="text-sm text-foreground/50 mt-1 break-words">
                {method.description}
              </p>
              <p className="text-sm font-medium text-primary-400 mt-2 break-words">
                <bdi>{method.value}</bdi>
              </p>
            </a>
          ))}
        </div>
      </section>

      {/* Contact Form */}
      <section className="container-enterprise pb-20">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-5">
          <div className="lg:col-span-3">
            <div className="rounded-xl border border-border bg-card p-8">
              {openedIn ? (
                <div className="text-center py-12">
                  <CheckCircle className="h-12 w-12 text-primary-400 mx-auto mb-4" />
                  <h2 className="heading-section text-foreground">
                    One more step
                  </h2>
                  <p className="mt-2 text-foreground/60">
                    We opened {openedIn} with your message filled in. Press send
                    there so it reaches us.
                  </p>
                  <Button
                    variant="outline"
                    className="mt-6"
                    onClick={() => setOpenedIn(null)}
                  >
                    Back to the form
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                  <h2 className="heading-section text-foreground mb-6">
                    Send us a message
                  </h2>
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div>
                      <label htmlFor="contact-name" className="text-sm font-medium text-foreground mb-1.5 block">
                        Full Name *
                      </label>
                      <Input
                        id="contact-name"
                        required
                        value={formData.name}
                        onChange={(e) =>
                          setFormData({ ...formData, name: e.target.value })
                        }
                        placeholder="Your name"
                      />
                    </div>
                    <div>
                      <label htmlFor="contact-email" className="text-sm font-medium text-foreground mb-1.5 block">
                        Email *
                      </label>
                      <Input
                        id="contact-email"
                        required
                        type="email"
                        value={formData.email}
                        onChange={(e) =>
                          setFormData({ ...formData, email: e.target.value })
                        }
                        placeholder="you@company.com"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div>
                      <label htmlFor="contact-company" className="text-sm font-medium text-foreground mb-1.5 block">
                        Company
                      </label>
                      <Input
                        id="contact-company"
                        value={formData.company}
                        onChange={(e) =>
                          setFormData({ ...formData, company: e.target.value })
                        }
                        placeholder="Your company name"
                      />
                    </div>
                    <div>
                      <label htmlFor="contact-phone" className="text-sm font-medium text-foreground mb-1.5 block">
                        Phone
                      </label>
                      <Input
                        id="contact-phone"
                        value={formData.phone}
                        onChange={(e) =>
                          setFormData({ ...formData, phone: e.target.value })
                        }
                        placeholder="+91 98765 43210"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-foreground mb-1.5 block">
                      Inquiry Type
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {inquiryTypes.map((type) => (
                        <button
                          key={type}
                          type="button"
                          onClick={() =>
                            setFormData({ ...formData, inquiryType: type })
                          }
                          className={cn(
                            "rounded-full px-4 py-2 text-sm font-medium border transition",
                            formData.inquiryType === type
                              ? "bg-primary text-white border-primary"
                              : "border-border text-foreground/60 hover:border-border",
                          )}
                        >
                          {type}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label htmlFor="contact-message" className="text-sm font-medium text-foreground mb-1.5 block">
                        Message *
                      </label>
                      <Textarea
                        id="contact-message"
                      required
                      rows={5}
                      value={formData.message}
                      onChange={(e) =>
                        setFormData({ ...formData, message: e.target.value })
                      }
                      placeholder="Tell us about your needs..."
                    />
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <Button type="submit" value="whatsapp" size="lg">
                      <MessageCircle aria-hidden="true" />
                      Send on WhatsApp
                    </Button>
                    <Button type="submit" value="email" size="lg" variant="outline">
                      <Mail aria-hidden="true" />
                      Send by email
                    </Button>
                  </div>
                </form>
              )}
            </div>
          </div>

          {/* Sidebar Info */}
          <div className="lg:col-span-2 space-y-6">
            <div className="rounded-xl border border-border bg-card p-6">
              <Clock className="h-5 w-5 text-primary-400 mb-3" />
              <h3 className="font-bold text-foreground">Office Hours</h3>
              <dl className="mt-3 space-y-2 text-sm">
                {company.hours.map((slot) => (
                  <div key={slot.days} className="flex justify-between">
                    <dt className="text-muted-foreground">{slot.days}</dt>
                    <dd className="font-medium text-foreground">{slot.time ?? "Closed"}</dd>
                  </div>
                ))}
              </dl>
              <p className="text-xs text-foreground/40 mt-3">
                All times in Indian Standard Time (IST)
              </p>
            </div>

            <div className="rounded-xl border border-border bg-card p-6">
              <MapPin className="h-5 w-5 text-primary-400 mb-3" />
              <h3 className="font-bold text-foreground">Our office</h3>
              <address className="mt-2 text-sm not-italic leading-relaxed text-muted-foreground">
                {company.name}
                {company.addressLines.map((line) => (
                  <span key={line} className="block">{line}</span>
                ))}
              </address>
            </div>

            <div className="rounded-xl border border-border bg-card p-6">
              <h3 className="font-bold text-foreground">Follow us</h3>
              <p className="mt-2 text-sm text-muted-foreground">Marketing tips and product updates.</p>
              <SocialLinks links={company.social} className="mt-3" />
            </div>

            <div className="rounded-xl border border-primary/20 bg-primary/5 p-6">
              <h3 className="font-bold text-foreground">Enterprise sales</h3>
              <p className="mt-2 text-sm text-foreground/60">
                Looking for a custom solution for your organization? Our
                enterprise team can help.
              </p>
              <a
                href={`mailto:${company.email}`}
                className="text-sm font-medium text-primary-400 mt-3 inline-block"
              >
                {company.email}
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
