import { expect } from 'chai';
import { HtmlParser } from '../src/services/htmlParser';

describe('Wikipedia Structure Tests', () => {
  it('should parse Wikipedia-like structure with multiple headings', async () => {
    const parser = new HtmlParser();
    
    // Simulate the structure similar to United Nations Wikipedia page
    const testHtml = `
      <html>
        <head><title>United Nations - Wikipedia</title></head>
        <body>
          <h1 id="firstHeading">United Nations</h1>
          <p>The United Nations (UN) is an intergovernmental organization...</p>
          
          <h2 id="History">History</h2>
          <p>The UN was established after World War II...</p>
          <h3>Background</h3>
          <p>Before the UN, there was the League of Nations...</p>
          <h3>Founding</h3>
          <p>The UN was founded in 1945...</p>
          
          <h2 id="Structure">Structure</h2>
          <p>The UN has six principal organs...</p>
          <h3>General Assembly</h3>
          <p>The General Assembly is the main deliberative body...</p>
          <h3>Security Council</h3>
          <p>The Security Council is responsible for maintaining peace...</p>
          
          <h2 id="Membership">Membership</h2>
          <p>The UN has 193 member states...</p>
          
          <h2 id="References">References</h2>
          <p>This section contains references...</p>
        </body>
      </html>
    `;
    
    const result = await parser.parseWikipediaContent(testHtml);
    
    expect(result.success).to.be.true;
    expect(result.pageTitle).to.equal('United Nations');
    
    // Should extract multiple headings
    expect(result.data).to.have.length.at.least(6); // h1 + multiple h2 + h3
    
    // Check that main headings are extracted
    const headings = result.data!.map(item => item.heading);
    expect(headings).to.include('United Nations');
    expect(headings).to.include('History');
    expect(headings).to.include('Structure');
    expect(headings).to.include('Membership');
    
    // Check that subsections are extracted
    expect(headings).to.include('Background');
    expect(headings).to.include('Founding');
    expect(headings).to.include('General Assembly');
    expect(headings).to.include('Security Council');
    
    // Check that content is properly collected
    const historySection = result.data!.find(item => item.heading === 'History');
    expect(historySection).to.exist;
    expect(historySection!.content).to.include('The UN was established after World War II');
    
    const structureSection = result.data!.find(item => item.heading === 'Structure');
    expect(structureSection).to.exist;
    expect(structureSection!.content).to.include('The UN has six principal organs');
    
    // References should be filtered out (navigation heading)
    const referencesSection = result.data!.find(item => item.heading === 'References');
    expect(referencesSection).to.not.exist;
  });
});
