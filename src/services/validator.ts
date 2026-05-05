import * as pdfjs from 'pdfjs-dist';
import type { BEPField, ValidationResult, BEPValidationReport } from '../types/bep';
import { BEP_REQUIRED_FIELDS } from '../types/bep';

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url
).toString();

export async function extractTextFromPDF(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer();
  const uint8Array = new Uint8Array(arrayBuffer);
  
  const loadingTask = pdfjs.getDocument({
    data: uint8Array,
    cMapUrl: 'https://cdn.jsdelivr.net/npm/pdfjs-dist@5.7.284/cmaps/',
    cMapPacked: true,
  });
  
  const pdf = await loadingTask.promise;
  
  let fullText = '';
  
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const textContent = await page.getTextContent();
    const pageText = textContent.items
      .map((item) => (item as { str?: string }).str)
      .filter((str): str is string => typeof str === 'string' && str.trim().length > 0)
      .join(' ');
    fullText += pageText + '\n';
  }
  
  return fullText;
}

export function validateBEPContent(text: string, fields: BEPField[] = BEP_REQUIRED_FIELDS): ValidationResult[] {
  const results: ValidationResult[] = [];
  const lowerText = text.toLowerCase();
  
  for (const field of fields) {
    const found = field.patterns.some(pattern => 
      lowerText.includes(pattern.toLowerCase())
    );
    
    if (field.required) {
      results.push({
        field: field.label,
        status: found ? 'passed' : 'failed',
        message: found 
          ? `Campo "${field.label}" encontrado`
          : `Campo obligatorio "${field.label}" no encontrado`,
      });
    } else {
      results.push({
        field: field.label,
        status: found ? 'passed' : 'warning',
        message: found 
          ? `Campo "${field.label}" encontrado`
          : `Campo opcional "${field.label}" no encontrado`,
      });
    }
  }
  
  return results;
}

export function generateReport(filename: string, results: ValidationResult[]): BEPValidationReport {
  const failedCount = results.filter(r => r.status === 'failed').length;
  const warningCount = results.filter(r => r.status === 'warning').length;
  
  let overallStatus: 'passed' | 'failed' | 'warnings';
  if (failedCount > 0) {
    overallStatus = 'failed';
  } else if (warningCount > 0) {
    overallStatus = 'warnings';
  } else {
    overallStatus = 'passed';
  }
  
  return {
    filename,
    validatedAt: new Date(),
    overallStatus,
    fields: results,
  };
}