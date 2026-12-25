import { siFacebook, siGithub, siGoogle, siInstagram, siX, siYoutube } from "simple-icons";

/** LinkedIn and Microsoft are not in simple-icons, so their marks are drawn here. */
const marks: Record<string, string> = {
  facebook: siFacebook.path,
  github: siGithub.path,
  google: siGoogle.path,
  instagram: siInstagram.path,
  x: siX.path,
  youtube: siYoutube.path,
  linkedin: "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.063 2.063 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z",
  microsoft: "M0 0h11.4v11.4H0zM12.6 0H24v11.4H12.6zM0 12.6h11.4V24H0zM12.6 12.6H24V24H12.6z",
};

/** The mark of another company in the color of the text around it. Give the link or button the name. */
export function BrandIcon({ name, className = "h-5 w-5" }: { name: string; className?: string }) {
  const path = marks[name];
  return path ? <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor" className={className}><path d={path} /></svg> : null;
}
