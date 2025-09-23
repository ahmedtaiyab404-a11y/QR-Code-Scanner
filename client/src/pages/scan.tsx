import { useState, useEffect } from "react";
import { Link } from "wouter";
import { X, Zap, RotateCcw, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import CameraScanner from "@/components/camera-scanner";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

export default function ScanPage() {
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [isFlashOn, setIsFlashOn] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const addScanMutation = useMutation({
    mutationFn: async (scanData: { type: string; content: string; format?: string }) => {
      const response = await apiRequest("POST", "/api/scans", scanData);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/scans"] });
      queryClient.invalidateQueries({ queryKey: ["/api/history"] });
    },
  });

  useEffect(() => {
    // Check camera permissions
    navigator.mediaDevices.getUserMedia({ video: true })
      .then(() => setHasPermission(true))
      .catch(() => setHasPermission(false));
  }, []);

  const handleScanResult = async (result: string, format: string) => {
    try {
      const type = format.includes("QR") ? "qr" : "barcode";
      await addScanMutation.mutateAsync({
        type,
        content: result,
        format,
      });

      toast({
        title: "Code Scanned Successfully!",
        description: `${type.toUpperCase()} code detected and saved to history`,
      });

      // Try to open URL if it's a valid URL
      if (result.startsWith("http://") || result.startsWith("https://")) {
        window.open(result, "_blank", "noopener,noreferrer");
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save scan result",
        variant: "destructive",
      });
    }
  };

  const enableCamera = async () => {
    try {
      await navigator.mediaDevices.getUserMedia({ video: true });
      setHasPermission(true);
    } catch (error) {
      toast({
        title: "Camera Access Denied",
        description: "Please enable camera access in your browser settings",
        variant: "destructive",
      });
    }
  };

  if (hasPermission === null) {
    return (
      <div className="h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Checking camera permissions...</p>
        </div>
      </div>
    );
  }

  if (!hasPermission) {
    return (
      <div className="h-screen bg-background flex flex-col items-center justify-center p-6">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6 text-center">
            <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">Camera Access Required</h3>
            <p className="text-muted-foreground mb-6">
              To scan QR codes, please allow camera access in your browser settings.
            </p>
            <div className="space-y-3">
              <Button onClick={enableCamera} className="w-full" data-testid="button-enable-camera">
                Enable Camera
              </Button>
              <Link href="/">
                <Button variant="outline" className="w-full" data-testid="button-go-back">
                  Go Back
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="h-screen relative bg-black">
      {/* Camera View */}
      <CameraScanner
        onScanResult={handleScanResult}
        isFlashOn={isFlashOn}
      />
      
      {/* Scanning Overlay */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="relative">
          {/* Scanning Frame */}
          <div className="w-64 h-64 border-4 border-primary/50 rounded-2xl camera-overlay relative">
            <div className="scan-line absolute inset-x-4"></div>
          </div>
          
          {/* Corner indicators */}
          <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-primary rounded-tl-lg"></div>
          <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-primary rounded-tr-lg"></div>
          <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-primary rounded-bl-lg"></div>
          <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-primary rounded-br-lg"></div>
        </div>
      </div>

      {/* Instructions */}
      <div className="absolute bottom-32 inset-x-0 text-center px-6 pointer-events-none">
        <div className="bg-black/70 backdrop-blur-sm rounded-xl p-4 text-white">
          <p className="text-lg font-medium">Position QR code within the frame</p>
          <p className="text-sm opacity-80 mt-1">Scanner will detect automatically</p>
        </div>
      </div>

      {/* Controls */}
      <div className="absolute bottom-8 inset-x-0 flex justify-center space-x-6">
        <Button
          size="lg"
          variant="secondary"
          className="bg-black/70 backdrop-blur-sm text-white hover:bg-black/80 rounded-full p-4"
          onClick={() => setIsFlashOn(!isFlashOn)}
          data-testid="button-flash-toggle"
        >
          <Zap className={`h-5 w-5 ${isFlashOn ? 'text-yellow-400' : ''}`} />
        </Button>
        
        <Link href="/">
          <Button
            variant="secondary"
            className="bg-black/70 backdrop-blur-sm text-white hover:bg-black/80 rounded-full px-6"
            data-testid="button-cancel-scan"
          >
            <X className="h-4 w-4 mr-2" />
            Cancel
          </Button>
        </Link>
        
        <Button
          size="lg"
          variant="secondary"
          className="bg-black/70 backdrop-blur-sm text-white hover:bg-black/80 rounded-full p-4"
          data-testid="button-switch-camera"
        >
          <RotateCcw className="h-5 w-5" />
        </Button>
      </div>
    </div>
  );
}
