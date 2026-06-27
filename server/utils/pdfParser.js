const fs = require('fs');
const pdfModule = require('pdf-parse');

/**
 * Safely extracts text from a PDF file.
 * Compatible with both classic pdf-parse function and pdf-parse v2 PDFParse class.
 */
const extractTextFromPDF = async (filePath) => {
  try {
    if (!fs.existsSync(filePath)) {
      console.warn(`[pdfParser] File not found at path: ${filePath}`);
      return null;
    }

    const dataBuffer = fs.readFileSync(filePath);
    let extractedText = '';

    if (typeof pdfModule === 'function') {
      // Classic pdf-parse v1 function API
      const data = await pdfModule(dataBuffer);
      extractedText = data && data.text ? data.text : '';
    } else if (pdfModule && typeof pdfModule.PDFParse === 'function') {
      // pdf-parse v2 class API
      const parser = new pdfModule.PDFParse({ data: dataBuffer });
      const result = await parser.getText();
      if (typeof result === 'string') {
        extractedText = result;
      } else if (result && result.text) {
        extractedText = result.text;
      } else if (result && Array.isArray(result.pages)) {
        extractedText = result.pages.map(p => p.text || '').join('\n');
      }
      if (typeof parser.destroy === 'function') {
        await parser.destroy();
      }
    } else if (pdfModule && pdfModule.default) {
      const data = await pdfModule.default(dataBuffer);
      extractedText = data && data.text ? data.text : '';
    }

    const cleaned = extractedText ? extractedText.trim() : '';
    console.log(`[pdfParser] Successfully extracted ${cleaned.length} characters from ${filePath}`);
    return cleaned || null;
  } catch (error) {
    console.warn('[pdfParser] Failed to extract text from PDF:', error.message);
    return null;
  }
};

module.exports = {
  extractTextFromPDF,
};
