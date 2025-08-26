#!/usr/bin/env node

import { createSupabaseClient, getEnvironmentConfig } from './config/environment';
import { SupabaseStorage } from './services/supabaseStorage';
import { WikipediaExtractor } from './services/wikipediaExtractor';

async function main() {
  try {
    // Check command line arguments
    const args = process.argv.slice(2);
    
    if (args.length === 0) {
      console.error('❌ Error: Please provide a Wikipedia URL as a command line argument.');
      console.log('\nUsage: npm start <wikipedia-url>');
      console.log('Example: npm start https://en.wikipedia.org/wiki/TypeScript');
      process.exit(1);
    }

    const wikipediaUrl = args[0];

    // Validate URL format
    if (!wikipediaUrl.includes('wikipedia.org')) {
      console.error('❌ Error: Please provide a valid Wikipedia URL.');
      console.log('Example: https://en.wikipedia.org/wiki/TypeScript');
      process.exit(1);
    }

    console.log('🚀 Starting Wikipedia content extraction...');
    console.log(`📄 Target URL: ${wikipediaUrl}`);

    // Initialize environment and Supabase
    console.log('🔧 Initializing Supabase connection...');
    const config = getEnvironmentConfig();
    const supabase = createSupabaseClient();
    const storage = new SupabaseStorage(supabase, config.dbTableName);

    // Create extractor
    const extractor = new WikipediaExtractor(storage);

    // Extract and store content
    const result = await extractor.extractAndStore(wikipediaUrl);

    if (result.success) {
      console.log('\n🎉 Extraction completed successfully!');
      console.log(`📖 Page Title: ${result.pageTitle}`);
      console.log(`📊 Extracted Sections: ${result.extractedSections}`);
      console.log(`💾 Stored Sections: ${result.storedSections}`);
      
      // Display a summary of extracted content
      if (result.details?.parse?.data) {
        console.log('\n📋 Extracted Sections:');
        result.details.parse.data.forEach((section, index) => {
          console.log(`  ${index + 1}. ${section.heading} (H${section.headingLevel})`);
          console.log(`     Content length: ${section.content.length} characters`);
        });
      }
    } else {
      console.error('\n❌ Extraction failed!');
      console.error(`Error: ${result.error}`);
      
      // Provide detailed error information
      if (result.details) {
        if (result.details.download && !result.details.download.success) {
          console.error(`Download Error: ${result.details.download.error}`);
        }
        if (result.details.parse && !result.details.parse.success) {
          console.error(`Parse Error: ${result.details.parse.error}`);
        }
        if (result.details.storage && !result.details.storage.success) {
          console.error(`Storage Error: ${result.details.storage.error}`);
        }
      }
      
      process.exit(1);
    }

  } catch (error) {
    console.error('❌ Fatal error:', error instanceof Error ? error.message : 'Unknown error');
    console.error('\n💡 Make sure you have:');
    console.error('   1. Created a .env file with your Supabase credentials');
    console.error('   2. Set up the wikipedia_content table in your Supabase database');
    console.error('   3. Provided a valid Wikipedia URL');
    process.exit(1);
  }
}

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

// Run the application
if (require.main === module) {
  main();
}
