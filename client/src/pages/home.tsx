import { Link } from "wouter";
import { Camera, Plus, History, QrCode, Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useTheme } from "@/hooks/use-theme";
import { useQuery } from "@tanstack/react-query";

export default function HomePage() {
  const { theme, toggleTheme } = useTheme();

  const { data: scans = [] } = useQuery<any[]>({
    queryKey: ["/api/scans"],
  });

  const { data: history = [] } = useQuery<any[]>({
    queryKey: ["/api/history"],
  });

  const todayScans = scans.filter((scan: any) => {
    const today = new Date().toDateString();
    return new Date(scan.timestamp).toDateString() === today;
  });

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card border-b border-border px-4 py-3 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <QrCode className="h-4 w-4 text-primary-foreground" />
          </div>
          <h1 className="text-lg font-semibold text-foreground">QR & Barcode</h1>
        </div>
        
        <Button
          variant="secondary"
          size="sm"
          onClick={toggleTheme}
          data-testid="theme-toggle"
        >
          {theme === "dark" ? (
            <Sun className="h-4 w-4" />
          ) : (
            <Moon className="h-4 w-4" />
          )}
        </Button>
      </header>

      {/* Main Content */}
      <div className="h-full p-6 flex flex-col">
        <div className="flex-1 flex flex-col justify-center items-center space-y-6">
          
          {/* Welcome Section */}
          <div className="text-center mb-8">
            <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mb-4 mx-auto">
              <QrCode className="h-8 w-8 text-primary" />
            </div>
            <h2 className="text-2xl font-bold text-foreground mb-2">Welcome to QR Scanner</h2>
            <p className="text-muted-foreground">Scan QR codes and barcodes instantly</p>
          </div>

          {/* Action Buttons */}
          <div className="w-full max-w-sm space-y-4">
            <Link href="/scan">
              <Button 
                className="w-full py-4 text-lg font-semibold h-auto space-x-3 shadow-lg hover:scale-105 transition-transform"
                data-testid="button-scan"
              >
                <Camera className="h-5 w-5" />
                <span>Scan QR / Barcode</span>
              </Button>
            </Link>
            
            <Link href="/generate">
              <Button 
                variant="secondary"
                className="w-full py-4 text-lg font-semibold h-auto space-x-3 border border-border"
                data-testid="button-generate"
              >
                <Plus className="h-5 w-5" />
                <span>Generate QR Code</span>
              </Button>
            </Link>
            
            <Link href="/history">
              <Button 
                variant="outline"
                className="w-full py-4 text-lg font-semibold h-auto space-x-3"
                data-testid="button-history"
              >
                <History className="h-5 w-5" />
                <span>View History</span>
              </Button>
            </Link>
          </div>

          {/* Stats Cards */}
          <div className="w-full max-w-sm grid grid-cols-2 gap-4 mt-8">
            <Card className="p-4 text-center">
              <div className="text-2xl font-bold text-primary" data-testid="text-scan-count">
                {todayScans.length}
              </div>
              <div className="text-sm text-muted-foreground">Scans Today</div>
            </Card>
            <Card className="p-4 text-center">
              <div className="text-2xl font-bold text-primary" data-testid="text-total-history">
                {history.length}
              </div>
              <div className="text-sm text-muted-foreground">Total History</div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
