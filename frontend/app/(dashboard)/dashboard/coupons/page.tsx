"use client";

import { ResourceScreen } from "@/components/shared/ResourceScreen";
import { coupons, type Coupon } from "@/services/billingService";

const load = () => coupons.list();
const create = ({ discount_value, max_redemptions, valid_until, code, ...values }: Record<string, string>) =>
  coupons.create({
    ...values,
    code: code.toUpperCase(),
    discount_value: Number(discount_value),
    ...(max_redemptions && { max_redemptions: Number(max_redemptions) }),
    ...(valid_until && { valid_until: `${valid_until}T23:59:59+05:30` }),
  });

export default function CouponsPage() {
  return (
    <ResourceScreen<Coupon>
      title="Coupons"
      description="Discount codes for all customers. Only platform admins can open this list."
      noun="coupon"
      load={load}
      create={create}
      searchText={(c) => `${c.code} ${c.description ?? ""}`}
      fields={[
        { name: "code", label: "Code", required: true, placeholder: "WELCOME10" },
        { name: "description", label: "Description" },
        {
          name: "discount_type", label: "Discount type", required: true,
          options: [{ value: "percentage", label: "Percent off" }, { value: "fixed", label: "Rupees off" }],
        },
        { name: "discount_value", label: "Discount", type: "number", required: true, placeholder: "10" },
        { name: "max_redemptions", label: "Maximum uses", type: "number" },
        { name: "valid_until", label: "Last day", type: "date" },
      ]}
      columns={[
        { label: "Code", render: (c) => c.code },
        { label: "Discount", render: (c) => (c.discount_type === "percentage" ? `${c.discount_value}%` : `₹${c.discount_value}`) },
        { label: "Used", render: (c) => `${c.redemption_count}${c.max_redemptions ? ` of ${c.max_redemptions}` : ""}` },
        { label: "Last day", render: (c) => (c.valid_until ? new Date(c.valid_until).toLocaleDateString() : "No end date") },
        { label: "Status", render: (c) => (c.is_active ? "Active" : "Off") },
      ]}
    />
  );
}
