import { redirect } from "next/navigation";

/** An early preview with sample numbers lived here. Old links go to the real dashboard. */
export default function OldPreviewPage() {
  redirect("/dashboard");
}
