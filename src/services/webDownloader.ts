import axios from 'axios';

export interface DownloadResult {
  success: boolean;
  data?: string;
  error?: string;
  statusCode?: number;
}

export class WebDownloader {
  private userAgent: string;

  constructor() {
    // Use a proper user agent to avoid being blocked
    this.userAgent = 'Mozilla/5.0 (compatible; WikipediaExtractor/1.0; +https://github.com/your-repo)';
  }

  async downloadPage(url: string): Promise<DownloadResult> {
    try {
      // Validate URL
      if (!this.isValidWikipediaUrl(url)) {
        return {
          success: false,
          error: 'Invalid Wikipedia URL. Please provide a valid Wikipedia page URL.',
        };
      }

      const response = await axios.get(url, {
        headers: {
          'User-Agent': this.userAgent,
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
          'Accept-Language': 'en-US,en;q=0.5',
          'Accept-Encoding': 'gzip, deflate',
          'Connection': 'keep-alive',
        },
        timeout: 30000, // 30 second timeout
      });

      if (response.status === 200) {
        return {
          success: true,
          data: response.data,
          statusCode: response.status,
        };
      } else {
        return {
          success: false,
          error: `HTTP ${response.status}: ${response.statusText}`,
          statusCode: response.status,
        };
      }
    } catch (error) {
      if (axios.isAxiosError(error)) {
        return {
          success: false,
          error: `Network error: ${error.message}`,
          statusCode: error.response?.status,
        };
      }
      return {
        success: false,
        error: `Unexpected error: ${error instanceof Error ? error.message : 'Unknown error'}`,
      };
    }
  }

  private isValidWikipediaUrl(url: string): boolean {
    try {
      const urlObj = new URL(url);
      return urlObj.hostname.includes('wikipedia.org') || 
             urlObj.hostname.includes('wikimedia.org');
    } catch {
      return false;
    }
  }
}
