import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';

// Load environment variables
dotenv.config();

export interface EnvironmentConfig {
  supabaseUrl: string;
  supabaseAnonKey: string;
  dbTableName: string;
}

export function getEnvironmentConfig(): EnvironmentConfig {
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;
  const dbTableName = process.env.DB_TABLE_NAME || 'wikipedia_content';

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error(
      'Missing required environment variables. Please set SUPABASE_URL and SUPABASE_ANON_KEY in your .env file'
    );
  }

  return {
    supabaseUrl,
    supabaseAnonKey,
    dbTableName,
  };
}

export function createSupabaseClient() {
  const config = getEnvironmentConfig();
  return createClient(config.supabaseUrl, config.supabaseAnonKey);
}
