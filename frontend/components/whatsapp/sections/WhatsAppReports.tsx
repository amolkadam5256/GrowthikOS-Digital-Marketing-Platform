"use client";

import { Download } from "lucide-react";
import { ResourceScreen } from "@/components/shared/ResourceScreen";
import { Button } from "@/components/ui/button";
import { useApi } from "@/hooks/useApi";
import { downloadText } from "@/lib/download";
import { whatsappService, type WhatsAppBroadcast } from "@/services/whatsappService";

const load = () => whatsappService.listBroadcasts(0, 200);
const share = (part: number, whole: number) => (whole ? `${((part / whole) * 100).toFixed(1)}%` : "-");

/** A name that starts like a formula must stay text in a spreadsheet. */
const cell = (value: string) => `"${(/^[=+\-@\t\r]/.test(value) ? `'${value}` : value).replaceAll('"', '""')}"`;

export default function WhatsAppReports() {
  const { data } = useApi(load);

  const save = () => {
    const rows = (data ?? []).map((b) => [
      cell(b.name), b.status, b.created_at.slice(0, 10), b.sent_count, b.delivered_count, b.read_count, b.failed_count,
    ].join(","));
    downloadText("campaign-report.csv", `\ufeff${["name,status,created,sent,delivered,read,failed", ...rows].join("\n")}\n`);
  };

  return (
    <ResourceScreen<WhatsAppBroadcast>
      title="Campaign report"
      description="Real numbers of your latest 200 broadcasts. They stay at zero until WhatsApp is connected and messages go out."
      noun="broadcast"
      load={load}
      tools={() => (
        <Button size="sm" variant="outline" disabled={!data?.length} onClick={save}>
          <Download className="me-1 h-4 w-4" aria-hidden="true" /> Download for Excel
        </Button>
      )}
      searchText={(b) => `${b.name} ${b.status}`}
      columns={[
        { label: "Name", own: true, render: (b) => b.name },
        { label: "Status", render: (b) => b.status.toLowerCase() },
        { label: "Sent", render: (b) => b.sent_count.toLocaleString() },
        { label: "Delivered", render: (b) => share(b.delivered_count, b.sent_count) },
        { label: "Read", render: (b) => share(b.read_count, b.sent_count) },
        { label: "Failed", render: (b) => b.failed_count.toLocaleString() },
      ]}
    />
  );
}
