import { expect } from 'chai';
import { WebDownloader } from '../src/services/webDownloader';
import { HtmlParser } from '../src/services/htmlParser';
describe('Wikipedia Extractor Tests', () => {
    describe('WebDownloader', () => {
        it('should validate Wikipedia URLs correctly', () => {
            const downloader = new WebDownloader();
            // Test valid URLs
            expect(downloader['isValidWikipediaUrl']('https://en.wikipedia.org/wiki/TypeScript')).to.be.true;
            expect(downloader['isValidWikipediaUrl']('https://en.wikipedia.org/wiki/Python_(programming_language)')).to.be.true;
            // Test invalid URLs
            expect(downloader['isValidWikipediaUrl']('https://google.com')).to.be.false;
            expect(downloader['isValidWikipediaUrl']('not-a-url')).to.be.false;
        });
    });
    describe('HtmlParser', () => {
        it('should parse HTML content correctly', async () => {
            const parser = new HtmlParser();
            const testHtml = `
        <html>
          <head><title>Test Page</title></head>
          <body>
            <h1 id="firstHeading">Test Title</h1>
            <p>Introduction paragraph.</p>
            <h2>Section 1</h2>
            <p>Content under section 1.</p>
            <div>More content in a div.</div>
            <h2>Section 2</h2>
            <p>Content under section 2.</p>
            <ul><li>List item 1</li><li>List item 2</li></ul>
            <h3>Subsection 2.1</h3>
            <p>Content under subsection.</p>
          </body>
        </html>
      `;
            const result = await parser.parseWikipediaContent(testHtml);
            expect(result.success).to.be.true;
            expect(result.pageTitle).to.equal('Test Title');
            expect(result.data).to.have.length(4); // h1 + 2 h2 + 1 h3
            expect(result.data[0].heading).to.equal('Test Title');
            expect(result.data[1].heading).to.equal('Section 1');
            expect(result.data[2].heading).to.equal('Section 2');
            expect(result.data[3].heading).to.equal('Subsection 2.1');
            // Check that content is properly collected
            expect(result.data[1].content).to.include('Content under section 1');
            expect(result.data[1].content).to.include('More content in a div');
            expect(result.data[2].content).to.include('Content under section 2');
            expect(result.data[2].content).to.include('List item 1');
            expect(result.data[2].content).to.include('List item 2');
        });
        it('should handle empty HTML gracefully', async () => {
            const parser = new HtmlParser();
            const result = await parser.parseWikipediaContent('');
            expect(result.success).to.be.true; // Empty HTML is handled gracefully
            expect(result.pageTitle).to.equal('Unknown Title');
            expect(result.data).to.have.length(0);
        });
    });
});
