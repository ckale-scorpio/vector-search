import { WebDownloader, DownloadResult } from './webDownloader';
import { HtmlParser, ParseResult, HeadingContent } from './htmlParser';
import { SupabaseStorage, StorageResult } from './supabaseStorage';

export interface ExtractionResult {
  success: boolean;
  pageTitle?: string;
  extractedSections?: number;
  storedSections?: number;
  error?: string;
  details?: {
    download?: DownloadResult;
    parse?: ParseResult;
    storage?: StorageResult;
  };
}

export class WikipediaExtractor {
  private downloader: WebDownloader;
  private parser: HtmlParser;
  private storage: SupabaseStorage;

  constructor(storage: SupabaseStorage) {
    this.downloader = new WebDownloader();
    this.parser = new HtmlParser();
    this.storage = storage;
  }

  async extractAndStore(url: string): Promise<ExtractionResult> {
    const result: ExtractionResult = {
      success: false,
      details: {},
    };

    try {
      // Step 1: Download the page
      console.log(`📥 Downloading page: ${url}`);
      const downloadResult = await this.downloader.downloadPage(url);
      result.details!.download = downloadResult;

      if (!downloadResult.success || !downloadResult.data) {
        return {
          ...result,
          error: `Download failed: ${downloadResult.error}`,
        };
      }

      // Step 2: Parse the HTML content
      console.log('🔍 Parsing HTML content...');
      const parseResult = await this.parser.parseWikipediaContent(downloadResult.data);
      result.details!.parse = parseResult;

      if (!parseResult.success || !parseResult.data) {
        return {
          ...result,
          error: `Parsing failed: ${parseResult.error}`,
        };
      }

      result.pageTitle = parseResult.pageTitle;
      result.extractedSections = parseResult.data.length;

      // Step 3: Store content in Supabase
      console.log(`💾 Storing ${parseResult.data.length} sections to database...`);
      const storageResult = await this.storage.storeContent(
        url,
        parseResult.pageTitle!,
        parseResult.data
      );
      result.details!.storage = storageResult;

      if (!storageResult.success) {
        return {
          ...result,
          error: `Storage failed: ${storageResult.error}`,
        };
      }

      result.storedSections = storageResult.insertedCount;
      result.success = true;

      console.log(`✅ Successfully extracted and stored ${storageResult.insertedCount} sections from "${parseResult.pageTitle}"`);

      return result;
    } catch (error) {
      return {
        ...result,
        error: `Extraction error: ${error instanceof Error ? error.message : 'Unknown error'}`,
      };
    }
  }

  async getStoredContent(pageUrl: string) {
    return await this.storage.getContentByPageUrl(pageUrl);
  }

  async getStoredContentByTitle(pageTitle: string) {
    return await this.storage.getContentByPageTitle(pageTitle);
  }
}
