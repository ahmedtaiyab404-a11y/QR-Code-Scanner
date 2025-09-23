import { useEffect, useRef } from "react";
import QRCode from "qrcode";

interface QRGeneratorProps {
  value: string;
  size?: number;
  level?: "L" | "M" | "Q" | "H";
}

export default function QRGenerator({ value, size = 192, level = "M" }: QRGeneratorProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!canvasRef.current || !value) return;

    QRCode.toCanvas(
      canvasRef.current,
      value,
      {
        width: size,
        margin: 2,
        color: {
          dark: "#000000",
          light: "#FFFFFF",
        },
        errorCorrectionLevel: level,
      },
      (error) => {
        if (error) {
          console.error("QR Code generation error:", error);
        }
      }
    );
  }, [value, size, level]);

  return (
    <div id="qr-generator" className="flex items-center justify-center">
      <canvas
        ref={canvasRef}
        className="rounded border"
        data-testid="canvas-qr-code"
      />
    </div>
  );
}
