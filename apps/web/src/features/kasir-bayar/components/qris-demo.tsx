import { useEffect, useRef, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { Check, LoaderCircle, RefreshCw, TimerOff } from "lucide-react";
import { rp } from "@starter/shared/fnb/domain";

// DEMO ONLY: a simulated QRIS screen. The QR encodes a plain demo string,
// not an EMVCo/QRIS payload, so no real banking app can pay it. Payment is
// "received" when the cashier presses the simulate button.

const VALID_SECONDS = 5 * 60;

export function QrisDemo({
  orderCode,
  total,
  pending,
  onPaid,
}: {
  orderCode: string;
  total: number;
  /** The order is being marked paid. */
  pending: boolean;
  /** Called when the cashier simulates a successful scan. */
  onPaid: () => void;
}) {
  const [checking, setChecking] = useState(false);
  // Bumping the nonce issues a fresh QR (and restarts the countdown).
  const [nonce, setNonce] = useState(0);
  const [expiresAt, setExpiresAt] = useState(
    () => Date.now() + VALID_SECONDS * 1000,
  );
  const [now, setNow] = useState(() => Date.now());
  const checkTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => {
      clearInterval(id);
      if (checkTimer.current) clearTimeout(checkTimer.current);
    };
  }, []);

  const left = Math.max(0, Math.ceil((expiresAt - now) / 1000));

  const renew = () => {
    const t = Date.now();
    setNonce((n) => n + 1);
    setNow(t);
    setExpiresAt(t + VALID_SECONDS * 1000);
  };

  // Pretend the bank takes a moment to confirm, then mark the order paid.
  const simulate = () => {
    setChecking(true);
    checkTimer.current = setTimeout(() => {
      checkTimer.current = null;
      setChecking(false);
      onPaid();
    }, 1200);
  };

  const expired = left <= 0;
  const mm = String(Math.floor(left / 60)).padStart(2, "0");
  const ss = String(left % 60).padStart(2, "0");

  return (
    <div className="b-qris" data-expired={expired || undefined}>
      <div className="b-qris-head">
        <strong>QRIS</strong>
        <span className="l-staf-chip" data-tone="warning">
          DEMO · bukan pembayaran asli
        </span>
      </div>
      <div className="b-qris-code">
        {expired ? (
          <div className="b-qris-expired">
            <TimerOff aria-hidden="true" />
            <span>QR kedaluwarsa</span>
          </div>
        ) : (
          <QRCodeSVG
            value={`LITERASA-DEMO|${orderCode}|${total}|${nonce}|BUKAN-QRIS-ASLI`}
            size={180}
            level="M"
            marginSize={2}
            bgColor="#ffffff"
            fgColor="#1D1E1C"
            shapeRendering="crispEdges"
            role="img"
            aria-label={`QR demo untuk ${orderCode}, ${rp(total)}`}
          />
        )}
      </div>
      <div className="b-qris-amount">{rp(total)}</div>
      {expired ? (
        <button
          type="button"
          className="l-staf-btn"
          data-size="sm"
          onClick={renew}
        >
          <RefreshCw aria-hidden="true" />
          Buat QR baru
        </button>
      ) : (
        <p className="b-qris-wait">
          {checking
            ? "Memeriksa pembayaran…"
            : `Menunggu pembayaran · berlaku ${mm}:${ss}`}
        </p>
      )}
      <button
        className="l-staf-btn b-confirm"
        data-variant="primary"
        data-block
        type="button"
        disabled={expired || checking || pending}
        onClick={simulate}
      >
        {checking || pending ? (
          <LoaderCircle aria-hidden="true" className="b-spin" />
        ) : (
          <Check aria-hidden="true" />
        )}
        Simulasikan pembayaran berhasil
      </button>
    </div>
  );
}
