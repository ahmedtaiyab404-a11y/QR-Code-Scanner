import { useState } from "react";
import { Link } from "wouter";
import { X, Trash2, Search, Copy, Share, ExternalLink, Download, QrCode, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { cn } from "@/lib/utils";

type FilterType = "all" | "scans" | "generated";

export default function HistoryPage() {
  const [activeFilter, setActiveFilter] = useState<FilterType>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: history = [], isLoading } = useQuery<any[]>({
    queryKey: ["/api/history"],
  });

  const clearHistoryMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("DELETE", "/api/history");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/history"] });
      queryClient.invalidateQueries({ queryKey: ["/api/scans"] });
      queryClient.invalidateQueries({ queryKey: ["/api/generations"] });
      toast({
        title: "History Cleared",
        description: "All history items have been removed",
      });
    },
  });

  const filteredHistory = history
    .filter((item: any) => {
      if (activeFilter === "scans") return item.type === "qr" || item.type === "barcode";
      if (activeFilter === "generated") return item.type === "text" || item.type === "url";
      return true;
    })
    .filter((item: any) =>
      item.content.toLowerCase().includes(searchQuery.toLowerCase())
    );

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);

    if (diffInHours < 24) {
      return `Today at ${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    } else if (diffInHours < 48) {
      return `Yesterday at ${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    } else {
      return date.toLocaleDateString();
    }
  };

  const copyToClipboard = async (content: string) => {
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

  const shareContent = async (content: string) => {
    if (!navigator.share) {
      toast({
        title: "Share Not Available",
        description: "Web Share API not supported on this device",
        variant: "destructive",
      });
      return;
    }

    try {
      await navigator.share({
        text: content,
      });
    } catch (error) {
      // User cancelled sharing
    }
  };

  const openLink = (content: string) => {
    if (content.startsWith("http://") || content.startsWith("https://")) {
      window.open(content, "_blank", "noopener,noreferrer");
    } else {
      toast({
        title: "Not a URL",
        description: "This content is not a valid URL",
        variant: "destructive",
      });
    }
  };

  const clearHistory = () => {
    if (window.confirm("Are you sure you want to clear all history?")) {
      clearHistoryMutation.mutate();
    }
  };

  const isScannedItem = (item: any) => item.type === "qr" || item.type === "barcode";

  return (
    <div className="min-h-screen bg-background overflow-y-auto">
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold">History</h2>
          <div className="flex items-center space-x-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={clearHistory}
              disabled={clearHistoryMutation.isPending || history.length === 0}
              className="text-destructive hover:bg-destructive/10"
              data-testid="button-clear-history"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
            <Link href="/">
              <Button variant="ghost" size="sm" data-testid="button-close-history">
                <X className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="flex bg-muted rounded-lg p-1">
          {[
            { key: "all" as const, label: "All" },
            { key: "scans" as const, label: "Scans" },
            { key: "generated" as const, label: "Generated" },
          ].map(({ key, label }) => (
            <Button
              key={key}
              variant="ghost"
              onClick={() => setActiveFilter(key)}
              className={cn(
                "flex-1 rounded-md font-medium transition-colors",
                activeFilter === key
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
              data-testid={`tab-${key}`}
            >
              {label}
            </Button>
          ))}
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search history..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
            data-testid="input-search-history"
          />
        </div>

        {/* History Items */}
        <div className="space-y-3" data-testid="list-history-items">
          {isLoading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
              <p className="text-muted-foreground">Loading history...</p>
            </div>
          ) : filteredHistory.length === 0 ? (
            <Card>
              <CardContent className="pt-6 text-center py-12">
                <div className="text-4xl mb-4">📱</div>
                <h3 className="text-lg font-semibold mb-2">No History Yet</h3>
                <p className="text-muted-foreground mb-6">
                  Your scanned and generated QR codes will appear here
                </p>
                <Link href="/scan">
                  <Button data-testid="button-start-scanning">
                    Start Scanning
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ) : (
            filteredHistory.map((item: any) => (
              <Card key={item.id}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-3 flex-1 min-w-0">
                      <div
                        className={cn(
                          "w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0",
                          isScannedItem(item)
                            ? "bg-green-100 dark:bg-green-900"
                            : "bg-blue-100 dark:bg-blue-900"
                        )}
                      >
                        {isScannedItem(item) ? (
                          <QrCode
                            className={cn(
                              "h-5 w-5",
                              isScannedItem(item)
                                ? "text-green-600 dark:text-green-400"
                                : "text-blue-600 dark:text-blue-400"
                            )}
                          />
                        ) : (
                          <Plus
                            className={cn(
                              "h-5 w-5",
                              isScannedItem(item)
                                ? "text-green-600 dark:text-green-400"
                                : "text-blue-600 dark:text-blue-400"
                            )}
                          />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center space-x-2 mb-1">
                          <span
                            className={cn(
                              "text-xs px-2 py-1 rounded font-medium",
                              isScannedItem(item)
                                ? "bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200"
                                : "bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200"
                            )}
                          >
                            {isScannedItem(item) ? "SCAN" : "GENERATED"}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {item.format || item.type?.toUpperCase()}
                          </span>
                        </div>
                        <div className="font-medium text-sm mb-1 break-all">
                          {item.content}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {formatTimestamp(item.timestamp)}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-1 ml-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => copyToClipboard(item.content)}
                        className="h-8 w-8 p-0"
                        title="Copy"
                        data-testid={`button-copy-${item.id}`}
                      >
                        <Copy className="h-3 w-3" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => shareContent(item.content)}
                        className="h-8 w-8 p-0"
                        title="Share"
                        data-testid={`button-share-${item.id}`}
                      >
                        <Share className="h-3 w-3" />
                      </Button>
                      {isScannedItem(item) ? (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => openLink(item.content)}
                          className="h-8 w-8 p-0"
                          title="Open"
                          data-testid={`button-open-${item.id}`}
                        >
                          <ExternalLink className="h-3 w-3" />
                        </Button>
                      ) : (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 w-8 p-0"
                          title="Download"
                          data-testid={`button-download-${item.id}`}
                        >
                          <Download className="h-3 w-3" />
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
