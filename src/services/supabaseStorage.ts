import { SupabaseClient } from '@supabase/supabase-js';
import { HeadingContent } from './htmlParser';

export interface StorageResult {
  success: boolean;
  error?: string;
  insertedCount?: number;
}

export interface WikipediaContentRecord {
  id?: string;
  page_url: string;
  page_title: string;
  heading: string;
  heading_level: number;
  heading_id?: string;
  content: string;
  created_at?: string;
}

export class SupabaseStorage {
  private supabase: SupabaseClient;
  private tableName: string;

  constructor(supabase: SupabaseClient, tableName: string = 'wikipedia_content') {
    this.supabase = supabase;
    this.tableName = tableName;
  }

  async storeContent(
    pageUrl: string,
    pageTitle: string,
    headingContents: HeadingContent[]
  ): Promise<StorageResult> {
    try {
      // Prepare records for insertion
      const records: Omit<WikipediaContentRecord, 'id' | 'created_at'>[] = headingContents.map(
        (content) => ({
          page_url: pageUrl,
          page_title: pageTitle,
          heading: content.heading,
          heading_level: content.headingLevel,
          heading_id: content.headingId,
          content: content.content,
        })
      );

      // Insert records into Supabase
      const { data, error } = await this.supabase
        .from(this.tableName)
        .insert(records)
        .select();

      if (error) {
        return {
          success: false,
          error: `Database error: ${error.message}`,
        };
      }

      return {
        success: true,
        insertedCount: data?.length || 0,
      };
    } catch (error) {
      return {
        success: false,
        error: `Storage error: ${error instanceof Error ? error.message : 'Unknown error'}`,
      };
    }
  }

  async createTableIfNotExists(): Promise<{ success: boolean; error?: string }> {
    try {
      // Note: This is a simplified approach. In production, you might want to use migrations
      // or handle table creation through your database management process
      const { error } = await this.supabase.rpc('create_wikipedia_content_table', {
        table_name: this.tableName,
      });

      if (error && !error.message.includes('already exists')) {
        return {
          success: false,
          error: `Table creation error: ${error.message}`,
        };
      }

      return { success: true };
    } catch (error) {
      // If the RPC doesn't exist, we'll assume the table is created manually
      // or through migrations
      return { success: true };
    }
  }

  async getContentByPageUrl(pageUrl: string): Promise<WikipediaContentRecord[]> {
    try {
      const { data, error } = await this.supabase
        .from(this.tableName)
        .select('*')
        .eq('page_url', pageUrl)
        .order('heading_level', { ascending: true })
        .order('heading', { ascending: true });

      if (error) {
        throw new Error(`Database error: ${error.message}`);
      }

      return data || [];
    } catch (error) {
      throw new Error(`Failed to retrieve content: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async getContentByPageTitle(pageTitle: string): Promise<WikipediaContentRecord[]> {
    try {
      const { data, error } = await this.supabase
        .from(this.tableName)
        .select('*')
        .eq('page_title', pageTitle)
        .order('heading_level', { ascending: true })
        .order('heading', { ascending: true });

      if (error) {
        throw new Error(`Database error: ${error.message}`);
      }

      return data || [];
    } catch (error) {
      throw new Error(`Failed to retrieve content: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
}
