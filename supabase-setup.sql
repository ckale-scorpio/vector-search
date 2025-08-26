-- Create the wikipedia_content table for storing extracted Wikipedia content
-- Run this in your Supabase SQL editor

CREATE TABLE IF NOT EXISTS wikipedia_content (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    page_url TEXT NOT NULL,
    page_title TEXT NOT NULL,
    heading TEXT NOT NULL,
    heading_level INTEGER NOT NULL,
    heading_id TEXT,
    content TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Add indexes for better query performance
    CONSTRAINT valid_heading_level CHECK (heading_level >= 1 AND heading_level <= 6)
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_wikipedia_content_page_url ON wikipedia_content(page_url);
CREATE INDEX IF NOT EXISTS idx_wikipedia_content_page_title ON wikipedia_content(page_title);
CREATE INDEX IF NOT EXISTS idx_wikipedia_content_heading_level ON wikipedia_content(heading_level);
CREATE INDEX IF NOT EXISTS idx_wikipedia_content_created_at ON wikipedia_content(created_at);

-- Create a composite index for common queries
CREATE INDEX IF NOT EXISTS idx_wikipedia_content_page_heading ON wikipedia_content(page_url, heading_level);

-- Add comments for documentation
COMMENT ON TABLE wikipedia_content IS 'Stores extracted content from Wikipedia pages organized by headings';
COMMENT ON COLUMN wikipedia_content.page_url IS 'The URL of the Wikipedia page';
COMMENT ON COLUMN wikipedia_content.page_title IS 'The title of the Wikipedia page';
COMMENT ON COLUMN wikipedia_content.heading IS 'The heading text (H1, H2, etc.)';
COMMENT ON COLUMN wikipedia_content.heading_level IS 'The heading level (1-6, where 1 is H1)';
COMMENT ON COLUMN wikipedia_content.heading_id IS 'The HTML id attribute of the heading (if any)';
COMMENT ON COLUMN wikipedia_content.content IS 'The text content under this heading until the next heading of same or higher level';
