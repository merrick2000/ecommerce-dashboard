/**
 * "Copy for the delivery agency": turns one or several orders into the short
 * text sellers paste in their agency WhatsApp group (name, phone, city, items,
 * amount to collect). The format is set per store and kept on this device.
 */
import { Check, ClipboardCopy, Settings2 } from "lucide-react";
import { useState } from "react";
import { Dialog } from "@/components/Dialog";
import { useToast } from "@/components/Toast";
import { Button, cx, Segmented, Switch } from "@/components/ui";
import { useCurrentStore } from "@/hooks/auth";
import { money, phoneDigits } from "@/lib/format";
import { t } from "@/lib/i18n";
import { readLocal, writeLocal } from "@/lib/storage";
import type { OrderBase } from "@/lib/types";

export interface AgencyFormat {
  address: boolean;
  products: boolean;
  orderNumber: boolean;
  note: boolean;
  /** short: 12.500f ; full: 12 500 FCFA */
  amount: "short" | "full";
  /** Text between two orders. */
  separator: "line" | "dashes";
}

const DEFAULT_FORMAT: AgencyFormat = {
  address: true,
  products: true,
  orderNumber: false,
  note: false,
  amount: "short",
  separator: "line",
};

type CopyOrder = Pick<
  OrderBase,
  | "orderNumber"
  | "customerName"
  | "customerPhone"
  | "city"
  | "address"
  | "customerNote"
  | "total"
  | "currency"
  | "paymentMethod"
  | "paymentStatus"
> & {
  items: { name: string; variantName: string | null; quantity: number }[];
};

const key = (storeId: string | undefined) =>
  `zuri:agency-format:${storeId ?? "none"}`;

export function readFormat(storeId: string | undefined): AgencyFormat {
  try {
    const v: unknown = JSON.parse(readLocal(key(storeId)) ?? "null");
    return v && typeof v === "object"
      ? { ...DEFAULT_FORMAT, ...(v as Partial<AgencyFormat>) }
      : DEFAULT_FORMAT;
  } catch {
    return DEFAULT_FORMAT;
  }
}

function shortAmount(n: number, currency: string) {
  if (currency === "XOF" || currency === "XAF")
    return `${Math.round(n).toLocaleString("de-DE")}f`;
  return money(n, currency);
}

/** One order as agency text. Prepaid orders say so, so the courier collects nothing. */
export function agencyText(o: CopyOrder, f: AgencyFormat): string {
  const digits = phoneDigits(o.customerPhone);
  const head = [
    f.orderNumber ? `${t("Commande", "Order")} ${o.orderNumber}` : null,
    o.customerName?.trim() || null,
    digits ? `+${digits}` : null,
    o.city?.trim() || null,
    f.address && o.address?.trim() && o.address.trim() !== o.city?.trim()
      ? o.address.trim()
      : null,
  ].filter((l): l is string => Boolean(l));
  const items = o.items.map((i) =>
    f.products
      ? `${i.quantity} ${i.name}${i.variantName ? ` (${i.variantName})` : ""}`
      : `${i.quantity}`,
  );
  const paid = o.paymentMethod !== "cod" || o.paymentStatus === "paid";
  const amount = paid
    ? t("Déjà payé, rien à encaisser", "Already paid, nothing to collect")
    : f.amount === "short"
      ? shortAmount(o.total, o.currency)
      : money(o.total, o.currency);
  const note =
    f.note && o.customerNote?.trim()
      ? `${t("Note", "Note")} : ${o.customerNote.trim()}`
      : null;
  return [
    head.join("\n"),
    items.join("\n"),
    [amount, note].filter(Boolean).join("\n"),
  ]
    .filter(Boolean)
    .join("\n\n");
}

export function agencyBatch(orders: CopyOrder[], f: AgencyFormat): string {
  return orders
    .map((o) => agencyText(o, f))
    .join(f.separator === "dashes" ? "\n\n----------\n\n" : "\n\n\n");
}

async function writeClipboard(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Older browsers or non secure context: hidden textarea fallback.
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    ta.remove();
    return ok;
  }
}

export function useAgencyCopy() {
  const { storeId } = useCurrentStore();
  const toast = useToast();
  return async (orders: CopyOrder[]) => {
    if (!orders.length) return false;
    const ok = await writeClipboard(agencyBatch(orders, readFormat(storeId)));
    if (ok)
      toast.success(
        orders.length > 1
          ? t(
              `${orders.length} commandes copiées : collez-les dans WhatsApp`,
              `${orders.length} orders copied: paste them in WhatsApp`,
            )
          : t(
              "Commande copiée : collez-la dans WhatsApp",
              "Order copied: paste it in WhatsApp",
            ),
      );
    else
      toast.error(
        t(
          "Copie impossible sur ce navigateur",
          "Copy is not possible in this browser",
        ),
      );
    return ok;
  };
}

const SAMPLE: CopyOrder = {
  orderNumber: "Z-1042",
  customerName: "Daouda",
  customerPhone: "+22890419934",
  city: "Lomé",
  address: "Bè Kpota, près de la pharmacie",
  customerNote: "Appeler avant de passer",
  total: 12500,
  currency: "XOF",
  paymentMethod: "cod",
  paymentStatus: "pending",
  items: [{ name: "Boîte de thé détox", variantName: null, quantity: 2 }],
};

export function AgencyFormatDialog({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { storeId } = useCurrentStore();
  const [f, setF] = useState(() => readFormat(storeId));
  const set = (p: Partial<AgencyFormat>) => {
    const next = { ...f, ...p };
    setF(next);
    writeLocal(key(storeId), JSON.stringify(next));
  };
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={t(
        "Message pour l’agence de livraison",
        "Message for the delivery agency",
      )}
      size="lg"
      footer={
        <Button variant="primary" onClick={onClose}>
          {t("Terminé", "Done")}
        </Button>
      }
    >
      <div className="grid gap-5 sm:grid-cols-[minmax(0,1fr)_minmax(0,15rem)]">
        <div className="space-y-4">
          <p className="text-[13px] text-muted">
            {t(
              "Le nom, le téléphone, la ville, la quantité et le montant sont toujours copiés. Choisissez le reste.",
              "Name, phone, city, quantity and amount are always copied. Choose the rest.",
            )}
          </p>
          <Switch
            label={t("Quartier ou adresse", "Area or address")}
            checked={f.address}
            onChange={(v) => set({ address: v })}
          />
          <Switch
            label={t("Nom du produit", "Product name")}
            description={t(
              "Sinon, seulement la quantité",
              "Otherwise, the quantity only",
            )}
            checked={f.products}
            onChange={(v) => set({ products: v })}
          />
          <Switch
            label={t("Numéro de commande", "Order number")}
            checked={f.orderNumber}
            onChange={(v) => set({ orderNumber: v })}
          />
          <Switch
            label={t("Note du client", "Customer note")}
            checked={f.note}
            onChange={(v) => set({ note: v })}
          />
          <Segmented
            showLabel
            label={t("Montant", "Amount")}
            value={f.amount}
            onChange={(v) => set({ amount: v })}
            options={[
              { value: "short", label: "12.500f" },
              { value: "full", label: "12 500 FCFA" },
            ]}
          />
          <Segmented
            showLabel
            label={t("Entre deux commandes", "Between two orders")}
            value={f.separator}
            onChange={(v) => set({ separator: v })}
            options={[
              { value: "line", label: t("Ligne vide", "Blank line") },
              { value: "dashes", label: "----------" },
            ]}
          />
        </div>
        <div>
          <p className="mb-1.5 text-[12px] font-medium tracking-wide text-subtle uppercase">
            {t("Aperçu", "Preview")}
          </p>
          <pre className="rounded-xl border border-emerald-600/20 bg-emerald-50 p-3 font-sans text-[13px] leading-relaxed whitespace-pre-wrap text-emerald-950 dark:bg-emerald-950/40 dark:text-emerald-100">
            {agencyText(SAMPLE, f)}
          </pre>
        </div>
      </div>
    </Dialog>
  );
}

/** Copy button plus a small settings button for the format. */
export function AgencyCopyButton({
  orders,
  size = "sm",
  label,
  className,
}: {
  orders: CopyOrder[];
  size?: "sm" | "md";
  label?: string;
  className?: string;
}) {
  const copy = useAgencyCopy();
  const [done, setDone] = useState(false);
  const [settings, setSettings] = useState(false);
  return (
    <div
      className={cx("inline-flex", className)}
      onClick={(e) => e.stopPropagation()}
    >
      <Button
        size={size}
        variant="secondary"
        className="flex-1 rounded-r-none"
        onClick={async () => {
          if (await copy(orders)) {
            setDone(true);
            setTimeout(() => setDone(false), 1600);
          }
        }}
      >
        {done ? (
          <Check className="size-4 text-emerald-600" />
        ) : (
          <ClipboardCopy className="size-4" />
        )}
        {label ?? t("Copier pour l’agence", "Copy for the agency")}
      </Button>
      <Button
        size={size}
        variant="secondary"
        className="-ml-px w-8 rounded-l-none !px-0"
        onClick={() => setSettings(true)}
        aria-label={t(
          "Format du message pour l’agence",
          "Agency message format",
        )}
      >
        <Settings2 className="size-4" />
      </Button>
      <AgencyFormatDialog open={settings} onClose={() => setSettings(false)} />
    </div>
  );
}
