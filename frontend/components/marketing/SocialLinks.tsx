/** Profile links that open in a new tab. */
export function SocialLinks({ links, className = "" }: { links: readonly { label: string; href: string }[]; className?: string }) {
  return (
    <div className={`flex flex-wrap gap-x-4 gap-y-2 text-sm ${className}`}>
      {links.map((profile) => (
        <a key={profile.href} href={profile.href} target="_blank" rel="noopener noreferrer" className="text-muted-foreground transition hover:text-foreground">
          {profile.label}
        </a>
      ))}
    </div>
  );
}
