"use client";

import React, { useState } from "react";
import { Landmark, Loader2 } from "lucide-react";
import { toast } from "sonner";
import apiClient from "@/shared/lib/api-client";

/** Suggestions only: any bank can be typed. */
const COMMON_BANKS = [
  "OPay",
  "Moniepoint",
  "PalmPay",
  "Kuda",
  "GTBank",
  "Access Bank",
  "First Bank",
  "UBA",
  "Zenith Bank",
  "Fidelity Bank",
  "FCMB",
  "Union Bank",
  "Sterling Bank",
  "Wema Bank",
  "Stanbic IBTC",
  "Polaris Bank",
  "Ecobank",
  "Keystone Bank",
  "Providus Bank",
  "Jaiz Bank",
];

export interface Payout {
  payoutBank?: string;
  payoutAccountNumber?: string;
  payoutAccountName?: string;
}

/**
 * The account customers pay the shop into. It's printed on every receipt,
 * so money goes straight to the trader's own bank or wallet.
 */
export function PayoutDetails({
  payout,
  onSaved,
}: {
  payout: Payout;
  onSaved: (payout: Payout) => void;
}) {
  const [bank, setBank] = useState(payout.payoutBank ?? "");
  const [accountNumber, setAccountNumber] = useState(payout.payoutAccountNumber ?? "");
  const [accountName, setAccountName] = useState(payout.payoutAccountName ?? "");
  const [isSaving, setIsSaving] = useState(false);
  const hasAccount = Boolean(payout.payoutAccountNumber);

  const save = async (clear = false) => {
    setIsSaving(true);
    try {
      const response = await apiClient.patch(
        "/auth/payout",
        clear ? {} : { bank, accountNumber, accountName },
      );
      const saved: Payout = {
        payoutBank: response.data?.payoutBank,
        payoutAccountNumber: response.data?.payoutAccountNumber,
        payoutAccountName: response.data?.payoutAccountName,
      };
      onSaved(saved);
      setBank(saved.payoutBank ?? "");
      setAccountNumber(saved.payoutAccountNumber ?? "");
      setAccountName(saved.payoutAccountName ?? "");
      toast.success(clear ? "Account removed from receipts" : "Account saved. It will show on receipts.");
    } catch (error: unknown) {
      const message =
        (error as { response?: { data?: { message?: string } } })?.response?.data
          ?.message ?? "Could not save the account. Check it and try again.";
      toast.error(message);
    } finally {
      setIsSaving(false);
    }
  };

  const inputClass =
    "w-full px-4 py-3 rounded-xl bg-input-bg border border-input-border text-foreground font-medium";

  return (
    <div className="p-5 bg-surface rounded-2xl border border-border shadow-sm space-y-4">
      <div className="flex items-center gap-4">
        <div className="p-3 bg-elevated rounded-xl text-muted">
          <Landmark className="w-6 h-6" />
        </div>
        <div>
          <p className="font-bold text-foreground text-lg leading-none">Where customers pay you</p>
          <p className="text-sm text-muted font-medium mt-1.5">
            {hasAccount
              ? `${payout.payoutBank} ${payout.payoutAccountNumber}`
              : "Shown on every receipt you send"}
          </p>
        </div>
      </div>

      <form
        className="space-y-3"
        onSubmit={(e) => {
          e.preventDefault();
          void save();
        }}
      >
        <div>
          <label htmlFor="payout-bank" className="block text-sm font-bold text-foreground mb-1.5">
            Bank or app
          </label>
          <input
            id="payout-bank"
            list="payout-bank-list"
            placeholder="OPay, Moniepoint, GTBank…"
            value={bank}
            onChange={(e) => setBank(e.target.value)}
            className={inputClass}
          />
          <datalist id="payout-bank-list">
            {COMMON_BANKS.map((name) => (
              <option key={name} value={name} />
            ))}
          </datalist>
        </div>

        <div>
          <label htmlFor="payout-number" className="block text-sm font-bold text-foreground mb-1.5">
            Account number
          </label>
          <input
            id="payout-number"
            inputMode="numeric"
            autoComplete="off"
            placeholder="10 digits. For OPay or PalmPay, your phone number"
            value={accountNumber}
            onChange={(e) => setAccountNumber(e.target.value)}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="payout-name" className="block text-sm font-bold text-foreground mb-1.5">
            Account name
          </label>
          <input
            id="payout-name"
            autoComplete="name"
            placeholder="The name your bank shows"
            value={accountName}
            onChange={(e) => setAccountName(e.target.value)}
            className={inputClass}
          />
        </div>

        <button
          type="submit"
          disabled={isSaving}
          className="w-full px-4 py-3 rounded-xl bg-accent text-black font-bold disabled:opacity-60 flex items-center justify-center"
        >
          {isSaving ? <Loader2 className="w-5 h-5 animate-spin" /> : hasAccount ? "Update account" : "Save account"}
        </button>
      </form>

      {hasAccount && (
        <button
          type="button"
          onClick={() => void save(true)}
          disabled={isSaving}
          className="text-sm text-muted font-semibold underline underline-offset-4"
        >
          Remove from receipts
        </button>
      )}
    </div>
  );
}
