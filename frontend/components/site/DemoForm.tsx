"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Mail, MessageCircle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { company, whatsappLink } from "@/lib/company";
import { products } from "@/lib/products-data";
import { cn } from "@/lib/utils";

const today = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);

const schema = z.object({
  name: z.string().trim().min(2, "Enter your name."),
  email: z.email("Enter a valid email address."),
  phone: z.string().trim().refine((value) => /^[+\d][\d\s-]{8,16}$/.test(value), "Enter a phone number with at least 10 digits."),
  company: z.string().trim().max(120),
  topic: z.string(),
  date: z.string().refine((value) => value >= today(), "Choose today or a later day.").refine((value) => new Date(`${value}T12:00`).getDay() !== 0, "We are closed on Sunday. Choose another day."),
  time: z.string(),
  message: z.string().trim().max(800),
}).refine((v) => v.time !== "4 PM - 7 PM" || new Date(`${v.date}T12:00`).getDay() !== 6, { path: ["time"], message: "On Saturday we close at 4 PM. Choose an earlier time." });
type Values = z.infer<typeof schema>;

const times = ["10 AM - 12 PM", "12 PM - 2 PM", "2 PM - 4 PM", "4 PM - 7 PM"];
const field = "flex h-12 w-full rounded-lg border border-input bg-background px-3 text-base focus-visible:outline-2 focus-visible:outline-ring";

/**
 * There is no mail server or calendar behind this form yet, so the request goes out through the visitor's
 * own WhatsApp or email. Nothing is shown as booked until our team confirms it.
 */
export function DemoForm() {
  const [openedIn, setOpenedIn] = useState<"WhatsApp" | "email" | null>(null);
  const { register, handleSubmit, formState: { errors } } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { name: "", email: "", phone: "", company: "", topic: "Whole platform", date: "", time: times[0], message: "" } });

  const send = (via: "WhatsApp" | "email") => handleSubmit((v) => {
    const text = ["Demo request for GrowthikOS", `Name: ${v.name}`, `Email: ${v.email}`, `Phone: ${v.phone}`, v.company && `Company: ${v.company}`, `Wants to see: ${v.topic}`, `Preferred time: ${v.date}, ${v.time}`, v.message && `\n${v.message}`].filter(Boolean).join("\n");
    if (via === "email") window.location.href = `mailto:${company.email}?subject=${encodeURIComponent("Demo request for GrowthikOS")}&body=${encodeURIComponent(text)}`;
    else window.open(whatsappLink(text), "_blank", "noopener,noreferrer");
    setOpenedIn(via);
  });

  if (openedIn) {
    return (
      <div className="py-10" role="status">
        <h2 className="poster text-4xl">One more step</h2>
        <p className="mt-4 text-lg leading-8 text-muted-foreground">We opened {openedIn} with your request filled in. Press send there so it reaches us. The demo is booked once we confirm the time.</p>
        <button type="button" onClick={() => setOpenedIn(null)} className="mt-6 font-semibold text-primary-400 hover:underline">Back to the form</button>
      </div>
    );
  }

  const row = (id: keyof Values, label: string, control: (props: { id: string; "aria-invalid": boolean; "aria-describedby"?: string }) => React.ReactNode, wide = false) => {
    const error = errors[id]?.message;
    return (
      <div className={cn(wide && "sm:col-span-2")}>
        <label htmlFor={`demo-${id}`} className="mb-1.5 block text-sm font-medium">{label}</label>
        {control({ id: `demo-${id}`, "aria-invalid": !!error, "aria-describedby": error ? `demo-${id}-error` : undefined })}
        {error && <p id={`demo-${id}-error`} className="mt-1.5 text-sm text-destructive-text">{error}</p>}
      </div>
    );
  };

  return (
    <form noValidate onSubmit={(event) => { event.preventDefault(); void send("WhatsApp")(event); }}>
      <h2 className="poster text-3xl">Book a demo</h2>
      <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
        {row("name", "Full name", (p) => <Input {...p} {...register("name")} autoComplete="name" className="h-12" />)}
        {row("company", "Company (optional)", (p) => <Input {...p} {...register("company")} autoComplete="organization" className="h-12" />)}
        {row("email", "Work email", (p) => <Input {...p} {...register("email")} type="email" autoComplete="email" className="h-12" />)}
        {row("phone", "Mobile number", (p) => <Input {...p} {...register("phone")} type="tel" autoComplete="tel" className="h-12" />)}
        {row("topic", "What do you want to see?", (p) => <select {...p} {...register("topic")} className={field}><option>Whole platform</option>{products.map((product) => <option key={product.slug}>{product.name}</option>)}</select>, true)}
        {row("date", "Preferred day", (p) => <input {...p} {...register("date")} type="date" min={today()} suppressHydrationWarning className={field} />)}
        {row("time", "Preferred time (IST)", (p) => <select {...p} {...register("time")} className={field}>{times.map((time) => <option key={time}>{time}</option>)}</select>)}
        {row("message", "Anything we should prepare? (optional)", (p) => <Textarea {...p} {...register("message")} rows={3} />, true)}
      </div>
      <div className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <button type="submit" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-primary px-6 font-semibold text-white hover:bg-primary-600"><MessageCircle className="h-5 w-5" aria-hidden="true" />Send on WhatsApp</button>
        <button type="button" onClick={send("email")} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-input px-6 font-semibold hover:border-foreground"><Mail className="h-5 w-5" aria-hidden="true" />Send by email</button>
      </div>
    </form>
  );
}
