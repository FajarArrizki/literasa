import { useEffect, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { QrCode, RefreshCw, TimerOff } from "lucide-react";
import { rp } from "@starter/shared/fnb/domain";

// DEMO ONLY: a simulated QRIS code for the customer. The QR encodes a plain
// demo string, not an EMVCo/QRIS payload, so no banking app can pay it.
// Marking the order paid stays with the cashier (their "Simulasikan
// pembayaran berhasil" button); this page then turns "Lunas" by itself.

const VALID_SECONDS = 5 * 60;

export function QrisPay({ code, total }: { code: string; total: number }) {
  const [open, setOpen] = useState(false);
  const [nonce, setNonce] = useState(0);
  const [expiresAt, setExpiresAt] = useState(0);
  const [now, setNow] = useState(0);

  useEffect(() => {
    if (!open) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [open]);

  const start = () => {
    const t = Date.now();
    setNonce((n) => n + 1);
    setNow(t);
    setExpiresAt(t + VALID_SECONDS * 1000);
    setOpen(true);
  };

  if (!open)
    return (
      <div className="pc-actions pc-qris-open">
        <button
          type="button"
          className="pc-btn"
          data-variant="primary"
          data-block=""
          onClick={start}
        >
          <QrCode aria-hidden="true" />
          Bayar pakai QRIS
        </button>
      </div>
    );

  const left = Math.max(0, Math.ceil((expiresAt - now) / 1000));
  const expired = left <= 0;
  const mm = String(Math.floor(left / 60)).padStart(2, "0");
  const ss = String(left % 60).padStart(2, "0");

  return (
    <section className="pc-qris" aria-labelledby="pelanggan-status-qris">
      <div className="pc-qris-head">
        <h2 id="pelanggan-status-qris">Bayar pakai QRIS</h2>
        <span className="pc-chip" data-tone="warning">
          DEMO · bukan pembayaran asli
        </span>
      </div>
      <div className="pc-qris-code">
        {expired ? (
          <div className="pc-qris-expired">
            <TimerOff aria-hidden="true" />
            <span>QR kedaluwarsa</span>
          </div>
        ) : (
          <QRCodeSVG
            value={`LITERASA-DEMO|${code}|${total}|${nonce}|BUKAN-QRIS-ASLI`}
            size={200}
            level="M"
            marginSize={2}
            bgColor="#ffffff"
            fgColor="#1D1E1C"
            shapeRendering="crispEdges"
            role="img"
            aria-label={`QR demo untuk ${code}, ${rp(total)}`}
          />
        )}
      </div>
      <div className="pc-qris-amount">{rp(total)}</div>
      <p className="pc-qris-meta">
        {code}
        {expired ? "" : ` · berlaku ${mm}:${ss}`}
      </p>
      {expired ? (
        <button type="button" className="pc-btn" data-block="" onClick={start}>
          <RefreshCw aria-hidden="true" />
          Buat QR baru
        </button>
      ) : (
        <p className="pc-qris-hint">
          Scan dengan aplikasi bank atau e-wallet. Status di halaman ini berubah
          jadi <strong>Lunas</strong> setelah pembayaran diterima kasir.
        </p>
      )}
    </section>
  );
}
