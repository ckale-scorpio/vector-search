import { load, CheerioAPI } from 'cheerio';

export interface HeadingContent {
  heading: string;
  headingLevel: number;
  content: string;
  headingId?: string;
}

export interface ParseResult {
  success: boolean;
  data?: HeadingContent[];
  error?: string;
  pageTitle?: string;
}

export class HtmlParser {
  async parseWikipediaContent(html: string): Promise<ParseResult> {
    try {
      const $ = load(html);
      
      // Extract page title
      const pageTitle = $('h1#firstHeading').text().trim() || 
                       $('title').text().trim() ||
                       'Unknown Title';

      // Remove unwanted elements
      this.removeUnwantedElements($);

      // Extract content under headings
      const headingContents = this.extractHeadingContents($);

      return {
        success: true,
        data: headingContents,
        pageTitle,
      };
    } catch (error) {
      return {
        success: false,
        error: `Parsing error: ${error instanceof Error ? error.message : 'Unknown error'}`,
      };
    }
  }

  private removeUnwantedElements($: CheerioAPI): void {
    // Remove navigation, sidebars, footers, etc.
    $('nav, .nav, .navigation, .sidebar, .infobox, .toc, .mw-editsection, .mw-references-wrap, .reflist, .catlinks, .mw-footer, .mw-indicators, .ambox, .mbox').remove();
    
    // Remove script and style tags
    $('script, style, noscript').remove();
    
    // Remove edit links and other Wikipedia-specific elements
    $('.mw-editsection, .mw-editsection-like, .mw-editsection-bracket').remove();
  }

  private extractHeadingContents($: CheerioAPI): HeadingContent[] {
    const headingContents: HeadingContent[] = [];
    const headings = $('h1, h2, h3, h4, h5, h6');

    headings.each((index, headingElement) => {
      const $heading = $(headingElement);
      const headingText = $heading.text().trim();
      
      // Skip empty headings or navigation headings
      if (!headingText || this.isNavigationHeading(headingText)) {
        return;
      }

      const headingLevel = parseInt(headingElement.tagName.charAt(1));
      const headingId = $heading.attr('id') || $heading.attr('id') || undefined;

      // Get content until next heading of same or higher level
      const content = this.getContentUntilNextHeading($, $heading, headingLevel);

      if (content.trim()) {
        headingContents.push({
          heading: headingText,
          headingLevel,
          content: content.trim(),
          headingId,
        });
      }
    });

    return headingContents;
  }

  private isNavigationHeading(headingText: string): boolean {
    const navigationKeywords = [
      'references', 'external links', 'see also', 'notes', 'bibliography',
      'further reading', 'notes and references', 'citations', 'sources'
    ];
    
    return navigationKeywords.some(keyword => 
      headingText.toLowerCase().includes(keyword.toLowerCase())
    );
  }

  private getContentUntilNextHeading($: CheerioAPI, $currentHeading: any, currentLevel: number): string {
    let content = '';
    let $nextElement = $currentHeading.next();

    while ($nextElement.length > 0) {
      const tagName = $nextElement[0]?.tagName?.toLowerCase();
      
      // Stop if we encounter a heading of same or higher level
      if (tagName && tagName.match(/^h[1-6]$/)) {
        const nextLevel = parseInt(tagName.charAt(1));
        if (nextLevel <= currentLevel) {
          break;
        }
      }

      // Collect text content
      if (tagName === 'p' || tagName === 'div' || tagName === 'ul' || tagName === 'ol') {
        const elementText = $nextElement.text().trim();
        if (elementText) {
          content += elementText + '\n\n';
        }
      }

      $nextElement = $nextElement.next();
    }

    return content;
  }
}
