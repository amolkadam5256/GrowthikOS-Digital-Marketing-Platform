import { BrandIcon } from "@/components/shared/BrandIcon";

/** Profile links as icons. They open in a new tab; the name is there for screen readers and on hover. */
export function SocialLinks({ links, className = "" }: { links: readonly { label: string; icon: string; href: string }[]; className?: string }) {
  return (
    <ul className={`flex flex-wrap gap-2 ${className}`}>
      {links.map((profile) => (
        <li key={profile.href}>
          <a href={profile.href} target="_blank" rel="noopener noreferrer" aria-label={profile.label} title={profile.label} className="grid h-11 w-11 place-items-center rounded-full border border-input text-foreground transition-colors hover:border-[#d90b1c] hover:bg-[#d90b1c] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
            <BrandIcon name={profile.icon} className="h-[1.125rem] w-[1.125rem]" />
          </a>
        </li>
      ))}
    </ul>
  );
}
