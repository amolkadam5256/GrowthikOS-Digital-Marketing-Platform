import { contact } from "../data";

export function TopBar() {
  return (
    <div className="border-b border-border bg-card text-xs text-muted-foreground">
      <div className="mx-auto flex h-9 max-w-6xl items-center justify-between px-6 font-mono lg:px-8">
        <div className="flex gap-5">
          <a href={contact.phoneHref} className="hover:text-primary-400">
            <bdi dir="ltr">{contact.phone}</bdi>
          </a>
          <a
            href={contact.emailHref}
            className="hidden hover:text-primary-400 sm:inline"
          >
            {contact.email}
          </a>
        </div>
        <span className="hidden sm:inline">Warje, Pune 411058</span>
      </div>
    </div>
  );
}
