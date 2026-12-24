"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const blogCategories = [
  "All",
  "WhatsApp",
  "Email Marketing",
  "SEO",
  "CRM",
  "Social Media",
  "AI & Automation",
  "Case Studies",
  "Product Updates",
];

const blogPosts = [
  {
    title: "WhatsApp Broadcast Best Practices for 2025",
    excerpt:
      "Learn how to craft effective WhatsApp broadcasts that get 98% open rates without getting blocked.",
    category: "WhatsApp",
  },
  {
    title: "The Complete Guide to Email Deliverability",
    excerpt:
      "SPF, DKIM, DMARC, and more — everything you need to know to land in the inbox every time.",
    category: "Email Marketing",
  },
  {
    title: "Keyword Research Strategy That Actually Works",
    excerpt:
      "A step-by-step approach to finding high-value keywords with low competition for your business.",
    category: "SEO",
  },
  {
    title: "How to Optimize Your CRM Pipeline for 3x Conversions",
    excerpt:
      "Small changes to your pipeline stages and follow-up timing that dramatically improve close rates.",
    category: "CRM",
  },
  {
    title: "Building an AI Content Creation Workflow",
    excerpt:
      "How to use AI assistants to create a week of content in under an hour.",
    category: "AI & Automation",
  },
  {
    title: "How to Build a Social Media Content Calendar",
    excerpt:
      "A practical framework for planning 30 days of social content in one sitting.",
    category: "Social Media",
  },
  {
    title: "Case Study: How StyleKart Achieved 300% ROI",
    excerpt:
      "An Indian e-commerce brand used GrowthikOS to automate their entire marketing funnel.",
    category: "Case Studies",
  },
  {
    title: "10 WhatsApp Chatbot Templates That Convert",
    excerpt:
      "Ready-to-use chatbot templates for lead capture, support, and sales automation.",
    category: "WhatsApp",
  },
  {
    title: "A/B Testing Ad Creatives on Meta: A Practical Guide",
    excerpt:
      "How to systematically test ad creatives and find your winning combinations.",
    category: "Social Media",
  },
];

/** Planned topics. When an article is written, give it a page and link to it here. */
export function BlogList() {
  const [category, setCategory] = useState(blogCategories[0]);
  const posts = blogPosts.filter(
    (post) => category === blogCategories[0] || post.category === category,
  );

  return (
    <>
      <div role="group" aria-label="Filter by topic" className="flex flex-wrap justify-center gap-2">
        {blogCategories.map((cat) => (
          <button
            key={cat}
            type="button"
            aria-pressed={cat === category}
            onClick={() => setCategory(cat)}
            className={cn(
              "rounded-lg border px-4 py-2 text-sm font-medium transition-colors",
              cat === category
                ? "border-primary bg-primary text-white"
                : "border-border text-muted-foreground hover:text-foreground",
            )}
          >
            {cat}
          </button>
        ))}
      </div>

      {posts.length === 0 ? (
        <p className="mt-12 text-center text-muted-foreground">No articles on this topic yet.</p>
      ) : (
        <ul className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <li key={post.title} className="flex flex-col rounded-xl border border-border bg-card p-6">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-primary-400">{post.category}</span>
                <Badge variant="secondary">Coming soon</Badge>
              </div>
              <h2 className="heading-card mt-4 text-foreground">{post.title}</h2>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{post.excerpt}</p>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
