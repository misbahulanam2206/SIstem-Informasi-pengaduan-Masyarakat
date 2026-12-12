import React, { useState } from "react";
import { Ticket, Copy, Check } from "lucide-react";

export function getTicketNumber(item) {
  if (!item) return "-";
  const raw =
    item.nomor_tiket ||
    item.no_tiket ||
    item.ticket_number ||
    item.kode_tiket ||
    item.kode_pengaduan;

  if (raw) return String(raw).trim();

  const fallbackId = item.id ?? item.complaint_id ?? item.id_pengaduan;
  if (fallbackId !== undefined && fallbackId !== null && String(fallbackId).trim() !== "") {
    return `TKT-${String(fallbackId).toUpperCase()}`;
  }

  return "-";
}

export default function NomorTiketPengaduan({
  complaint,
  ticketNumber,
  compact = false,
  showLabel = true,
  className = "",
}) {
  const [copied, setCopied] = useState(false);
  const code = ticketNumber || getTicketNumber(complaint);

  const handleCopy = async (event) => {
    event.stopPropagation();
    if (!code || code === "-") return;

    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(code);
      } else {
        const textarea = document.createElement("textarea");
        textarea.value = code;
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand("copy");
        document.body.removeChild(textarea);
      }
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  if (compact) {
    return (
      <span
        className={`mas-ticket-badge ${className}`}
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: "6px",
          padding: "4px 9px",
          borderRadius: "8px",
          fontSize: "12px",
          fontWeight: 700,
          fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
          background: "var(--mas-surface-alt)",
          border: "1px solid var(--mas-border)",
          color: "var(--mas-text)",
        }}
      >
        <Ticket size={13} />
        <span>{code}</span>
        {code !== "-" && (
          <button
            type="button"
            onClick={handleCopy}
            title="Salin nomor tiket"
            aria-label={`Salin nomor tiket ${code}`}
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "2px",
              border: 0,
              background: "transparent",
              color: "inherit",
              cursor: "pointer",
            }}
          >
            {copied ? <Check size={12} /> : <Copy size={12} />}
          </button>
        )}
      </span>
    );
  }

  return (
    <div
      className={`mas-ticket-card ${className}`}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "10px",
        padding: "8px 12px",
        borderRadius: "10px",
        background: "var(--mas-surface-alt)",
        border: "1px solid var(--mas-border)",
      }}
    >
      <Ticket size={16} />
      <div style={{ display: "flex", flexDirection: "column", lineHeight: 1.25 }}>
        {showLabel && (
          <span style={{ fontSize: "11px", color: "var(--mas-muted)", fontWeight: 600 }}>
            Nomor Tiket Pengaduan
          </span>
        )}
        <strong
          style={{
            fontSize: "13.5px",
            fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
          }}
        >
          {code}
        </strong>
      </div>

      {code !== "-" && (
        <button
          type="button"
          onClick={handleCopy}
          title="Salin nomor tiket"
          aria-label={`Salin nomor tiket ${code}`}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "4px",
            padding: "5px 8px",
            borderRadius: "7px",
            border: "1px solid var(--mas-border)",
            background: "var(--mas-surface)",
            color: "var(--mas-text)",
            fontSize: "11.5px",
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          {copied ? <Check size={13} /> : <Copy size={13} />}
          <span>{copied ? "Tersalin" : "Salin"}</span>
        </button>
      )}
    </div>
  );
}