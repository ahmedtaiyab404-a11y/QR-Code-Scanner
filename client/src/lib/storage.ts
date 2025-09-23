interface StorageItem {
  id: string;
  timestamp: string;
  content: string;
  type: string;
}

class LocalStorage {
  private readonly MAX_ITEMS = 50;

  private getKey(type: 'scans' | 'generations'): string {
    return `qr_scanner_${type}`;
  }

  private getItems(type: 'scans' | 'generations'): StorageItem[] {
    try {
      const data = localStorage.getItem(this.getKey(type));
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Failed to load from localStorage:', error);
      return [];
    }
  }

  private setItems(type: 'scans' | 'generations', items: StorageItem[]): void {
    try {
      // Keep only the most recent items
      const trimmed = items
        .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
        .slice(0, this.MAX_ITEMS);
      
      localStorage.setItem(this.getKey(type), JSON.stringify(trimmed));
    } catch (error) {
      console.error('Failed to save to localStorage:', error);
    }
  }

  addScan(content: string, format: string): StorageItem {
    const item: StorageItem = {
      id: `scan_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date().toISOString(),
      content,
      type: format.includes('QR') ? 'qr' : 'barcode',
    };

    const items = this.getItems('scans');
    items.unshift(item);
    this.setItems('scans', items);
    
    return item;
  }

  addGeneration(content: string, type: 'text' | 'url'): StorageItem {
    const item: StorageItem = {
      id: `gen_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date().toISOString(),
      content,
      type,
    };

    const items = this.getItems('generations');
    items.unshift(item);
    this.setItems('generations', items);
    
    return item;
  }

  getScans(): StorageItem[] {
    return this.getItems('scans');
  }

  getGenerations(): StorageItem[] {
    return this.getItems('generations');
  }

  getHistory(): StorageItem[] {
    const scans = this.getScans();
    const generations = this.getGenerations();
    
    return [...scans, ...generations]
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, this.MAX_ITEMS);
  }

  clearScans(): void {
    localStorage.removeItem(this.getKey('scans'));
  }

  clearGenerations(): void {
    localStorage.removeItem(this.getKey('generations'));
  }

  clearHistory(): void {
    this.clearScans();
    this.clearGenerations();
  }

  // Get stats
  getTodayScansCount(): number {
    const today = new Date().toDateString();
    return this.getScans().filter(scan => 
      new Date(scan.timestamp).toDateString() === today
    ).length;
  }

  getTotalHistoryCount(): number {
    return this.getHistory().length;
  }
}

export const storage = new LocalStorage();
