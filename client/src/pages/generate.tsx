import { useState, useEffect } from "react";
import { Link } from "wouter";
import { X, Type, Link as LinkIcon, Copy, Share, Download, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import QRGenerator from "@/components/qr-generator";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

export default function GeneratePage() {
  const [contentType, setContentType] = useState<"text" | "url">("text");
  const [content, setContent] = useState("");
  const [generatedQR, setGeneratedQR] = useState<string | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: recentGenerations = [] } = useQuery<any[]>({
    queryKey: ["/api/generations"],
  });

  const addGenerationMutation = useMutation({
    mutationFn: async (generationData: { content: string; type: string }) => {
      const response = await apiRequest("POST", "/api/generations", generationData);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/generations"] });
      queryClient.invalidateQueries({ queryKey: ["/api/history"] });
    },
  });

  const generateQR = async () => {
    if (!content.trim()) return;

    try {
      const result = await addGenerationMutation.mutateAsync({
        content: content.trim(),
        type: contentType,
      });

      setGeneratedQR(content.trim());
      toast({
        title: "QR Code Generated!",
        description: "Your QR code has been created and saved to history",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to generate QR code",
        variant: "destructive",
      });
    }
  };

  const copyToClipboard = async () => {
    if (!content) return;
    
    try {
      await navigator.clipboard.writeText(content);
      toast({
        title: "Copied!",
        description: "Content copied to clipboard",
      });
    } catch (error) {
      toast({
        title: "Copy Failed",
        description: "Unable to copy to clipboard",
        variant: "destructive",
      });
    }
  };

  const shareQR = async () => {
    if (!content || !navigator.share) {
      toast({
        title: "Share Not Available",
        description: "Web Share API not supported on this device",
        variant: "destructive",
      });
      return;
    }

    try {
      await navigator.share({
        title: "QR Code Content",
        text: content,
      });
    } catch (error) {
      // User cancelled sharing
    }
  };

  const downloadQR = () => {
    const canvas = document.querySelector("#qr-generator canvas") as HTMLCanvasElement;
    if (!canvas) return;

    const link = document.createElement("a");
    link.download = `qr-code-${Date.now()}.png`;
    link.href = canvas.toDataURL();
    link.click();

    toast({
      title: "Downloaded!",
      description: "QR code saved to downloads",
    });
  };

  // Real-time QR generation
  useEffect(() => {
    if (content.trim()) {
      setGeneratedQR(content.trim());
    } else {
      setGeneratedQR(null);
    }
  }, [content]);

  const formatTimestamp = (timestamp: string) => {
    return new Date(timestamp).toLocaleString();
  };

  return (
    <div className="min-h-screen bg-background overflow-y-auto">
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold">Generate QR Code</h2>
          <Link href="/">
            <Button variant="ghost" size="sm" data-testid="button-close-generate">
              <X className="h-4 w-4" />
            </Button>
          </Link>
        </div>

        {/* Content Type Selection */}
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Content Type</label>
            <div className="grid grid-cols-2 gap-2">
              <Button
                variant={contentType === "text" ? "default" : "secondary"}
                onClick={() => setContentType("text")}
                className="justify-start space-x-2"
                data-testid="button-type-text"
              >
                <Type className="h-4 w-4" />
                <span>Text</span>
              </Button>
              <Button
                variant={contentType === "url" ? "default" : "secondary"}
                onClick={() => setContentType("url")}
                className="justify-start space-x-2"
                data-testid="button-type-url"
              >
                <LinkIcon className="h-4 w-4" />
                <span>URL</span>
              </Button>
            </div>
          </div>

          <div>
            <label htmlFor="qr-input" className="block text-sm font-medium mb-2">
              Enter Content
            </label>
            <Textarea
              id="qr-input"
              placeholder={
                contentType === "url"
                  ? "Enter URL (e.g., https://example.com)"
                  : "Enter text to generate QR code..."
              }
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={4}
              data-testid="input-qr-content"
            />
          </div>

          <Button
            onClick={generateQR}
            disabled={!content.trim() || addGenerationMutation.isPending}
            className="w-full space-x-2"
            data-testid="button-generate-qr"
          >
            {addGenerationMutation.isPending ? (
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
            ) : (
              <Plus className="h-4 w-4" />
            )}
            <span>Generate QR Code</span>
          </Button>
        </div>

        {/* QR Code Preview */}
        {generatedQR && (
          <Card data-testid="card-qr-preview">
            <CardContent className="pt-6 text-center">
              <div className="bg-white p-4 rounded-lg inline-block shadow-sm qr-grid mb-4">
                <QRGenerator value={generatedQR} />
              </div>
              
              <div className="text-sm text-muted-foreground mb-4 break-all">
                {generatedQR}
              </div>
              
              {/* Action Buttons */}
              <div className="grid grid-cols-3 gap-3">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={copyToClipboard}
                  className="flex flex-col items-center space-y-1 h-auto py-3"
                  data-testid="button-copy-qr"
                >
                  <Copy className="h-4 w-4" />
                  <span className="text-xs">Copy</span>
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={shareQR}
                  className="flex flex-col items-center space-y-1 h-auto py-3"
                  data-testid="button-share-qr"
                >
                  <Share className="h-4 w-4" />
                  <span className="text-xs">Share</span>
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={downloadQR}
                  className="flex flex-col items-center space-y-1 h-auto py-3"
                  data-testid="button-download-qr"
                >
                  <Download className="h-4 w-4" />
                  <span className="text-xs">Download</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Recent Generations */}
        <div className="space-y-3">
          <h3 className="text-lg font-semibold">Recent Generations</h3>
          <div className="space-y-2" data-testid="list-recent-generations">
            {recentGenerations.length === 0 ? (
              <Card>
                <CardContent className="pt-6 text-center text-muted-foreground">
                  No recent generations. Create your first QR code above!
                </CardContent>
              </Card>
            ) : (
              recentGenerations.slice(0, 5).map((item: any) => (
                <Card key={item.id} className="cursor-pointer hover:bg-accent/50 transition-colors">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3 flex-1 min-w-0">
                        <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                          <Plus className="h-5 w-5 text-primary" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="font-medium text-sm truncate">{item.content}</div>
                          <div className="text-xs text-muted-foreground">
                            {formatTimestamp(item.timestamp)}
                          </div>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setContent(item.content)}
                        data-testid={`button-reuse-generation-${item.id}`}
                      >
                        Reuse
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
