import { useEffect, useRef } from "react";
import { Html5QrcodeScanner } from "html5-qrcode";

interface CameraScannerProps {
  onScanResult: (result: string, format: string) => void;
  isFlashOn?: boolean;
}

export default function CameraScanner({ onScanResult, isFlashOn }: CameraScannerProps) {
  const scannerRef = useRef<Html5QrcodeScanner | null>(null);
  const elementRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!elementRef.current) return;

    const scanner = new Html5QrcodeScanner(
      "qr-reader",
      {
        fps: 10,
        qrbox: { width: 250, height: 250 },
        aspectRatio: 1.0,
        rememberLastUsedCamera: true,
        supportedScanTypes: [],
      },
      false
    );

    const success = (decodedText: string, decodedResult: any) => {
      onScanResult(decodedText, decodedResult.result.format?.formatName || "QR_CODE");
    };

    const error = (errorMessage: string) => {
      // Ignore continuous scanning errors
      if (!errorMessage.includes("No QR code found")) {
        console.warn("QR scan error:", errorMessage);
      }
    };

    scanner.render(success, error);
    scannerRef.current = scanner;

    return () => {
      if (scannerRef.current) {
        scannerRef.current.clear().catch(console.error);
      }
    };
  }, [onScanResult]);

  return (
    <div className="w-full h-full">
      <div id="qr-reader" ref={elementRef} className="w-full h-full">
        {/* Scanner will render here */}
      </div>
      <style>{`
        #qr-reader {
          border: none !important;
        }
        #qr-reader__dashboard_section {
          display: none !important;
        }
        #qr-reader__camera_selection {
          display: none !important;
        }
        #qr-reader video {
          width: 100% !important;
          height: 100% !important;
          object-fit: cover !important;
          transform: scaleX(-1);
        }
      `}</style>
    </div>
  );
}
