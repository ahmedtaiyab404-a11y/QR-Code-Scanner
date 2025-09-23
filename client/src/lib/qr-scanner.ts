import { Html5QrcodeScanner } from "html5-qrcode";

export interface ScanResult {
  text: string;
  format: string;
}

export class QRScanner {
  private scanner: Html5QrcodeScanner | null = null;
  private onScanSuccess: (result: ScanResult) => void;
  private onScanError: (error: string) => void;

  constructor(
    onScanSuccess: (result: ScanResult) => void,
    onScanError: (error: string) => void = () => {}
  ) {
    this.onScanSuccess = onScanSuccess;
    this.onScanError = onScanError;
  }

  start(elementId: string) {
    if (this.scanner) {
      this.stop();
    }

    this.scanner = new Html5QrcodeScanner(
      elementId,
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
      this.onScanSuccess({
        text: decodedText,
        format: decodedResult.result.format?.formatName || "QR_CODE",
      });
    };

    const error = (errorMessage: string) => {
      // Ignore continuous scanning errors
      if (!errorMessage.includes("No QR code found")) {
        this.onScanError(errorMessage);
      }
    };

    this.scanner.render(success, error);
  }

  stop() {
    if (this.scanner) {
      this.scanner.clear().catch(console.error);
      this.scanner = null;
    }
  }

  static async checkCameraPermission(): Promise<boolean> {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      stream.getTracks().forEach(track => track.stop());
      return true;
    } catch (error) {
      return false;
    }
  }
}
