import * as pdfjs from 'pdfjs-dist';
import type { BEPField, ValidationResult, BEPValidationReport, BEPStage } from '../types/bep';
import { BEP_REQUIRED_FIELDS, BEP_STAGES, ISO_19650_REFERENCE } from '../types/bep';

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url
).toString();

interface ExtendedValidationResult extends ValidationResult {
  category?: string;
  isoClause?: string;
}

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

function categorizeField(fieldName: string): string {
  const categories: Record<string, string[]> = {
    'Metadatos': ['projectName', 'executionPlan'],
    'Información del Proyecto': ['client', 'schedule'],
    'Equipo BIM': ['bimManager', 'roles', 'capability'],
    'Entregables': ['deliverables', 'midp', 'tidp'],
    'Colaboración': ['collaboration', 'federation'],
    'Requisitos': ['eir', 'lod'],
    'Técnico': ['software', 'standards', 'qualityControl'],
    'Gestión': ['security', 'mobilization', 'riskRegister'],
  };
  
  for (const [category, fields] of Object.entries(categories)) {
    if (fields.includes(fieldName)) return category;
  }
  return 'General';
}

function getISOClause(fieldName: string): string | undefined {
  const clauses: Record<string, string> = {
    bimManager: 'ISO 19650-2:2018 Cláusula 5.3.1',
    roles: 'ISO 19650-2:2018 Cláusula 5.3.2',
    deliverables: 'ISO 19650-2:2018 Cláusula 5.4.4',
    collaboration: 'ISO 19650-1:2018 Cláusula 5',
    eir: 'ISO 19650-2:2018 Cláusula 4',
    midp: 'ISO 19650-2:2018 Cláusula 5.4.4',
    tidp: 'ISO 19650-2:2018 Cláusula 5.4.4',
    federation: 'ISO 19650-2:2018 Cláusula 5.3.2',
    software: 'ISO 19650-2:2018 Cláusula 5.3.2',
    qualityControl: 'ISO 19650-2:2018 Cláusula 5.4',
    security: 'ISO 19650-2:2018 Cláusula 5.4.5',
    mobilization: 'ISO 19650-2:2018 Cláusula 5.3.5',
    riskRegister: 'ISO 19650-2:2018 Cláusula 5.3.6',
    capability: 'ISO 19650-2:2018 Cláusula 5.3.4',
  };
  
  return clauses[fieldName];
}

export function validateBEPContent(text: string, fields: BEPField[] = BEP_REQUIRED_FIELDS): ExtendedValidationResult[] {
  const results: ExtendedValidationResult[] = [];
  const lowerText = text.toLowerCase();
  
  for (const field of fields) {
    const found = field.patterns.some(pattern => 
      lowerText.includes(pattern.toLowerCase())
    );
    
    const category = categorizeField(field.name);
    const isoClause = getISOClause(field.name);
    
    if (field.required) {
      results.push({
        field: field.label,
        status: found ? 'passed' : 'failed',
        message: found 
          ? `Campo "${field.label}" encontrado`
          : `Campo obligatorio "${field.label}" no encontrado`,
        description: field.description,
        category,
        isoClause,
      });
    } else {
      results.push({
        field: field.label,
        status: found ? 'passed' : 'warning',
        message: found 
          ? `Campo "${field.label}" encontrado`
          : `Campo opcional "${field.label}" no encontrado`,
        description: field.description,
        category,
        isoClause,
      });
    }
  }
  
  detectBEPStage(text, results);
  
  return results;
}

function detectBEPStage(text: string, results: ExtendedValidationResult[]): void {
  const lowerText = text.toLowerCase();
  
  const stageIndicators = {
    'RFP BEP': ['rfp', 'request for proposal', 'pre-appointment', 'contratante', 'invitation to tender', 'tender'],
    'Proposal BEP': ['proposal', 'tender response', 'oferta', 'pre-appointment bep', 'prospective'],
    'Project BEP': ['project bep', 'delivery team', 'appointed', 'post-appointment', 'equipo de entrega'],
  };
  
  let detectedStage: BEPStage | null = null;
  
  for (const [stage, indicators] of Object.entries(stageIndicators)) {
    const matches = indicators.filter(ind => lowerText.includes(ind)).length;
    if (matches >= 2) {
      detectedStage = stage as BEPStage;
      break;
    }
  }
  
  const stageResult: ExtendedValidationResult = {
    field: 'Etapa BEP',
    status: detectedStage ? 'passed' : 'warning',
    message: detectedStage 
      ? `Etapa identificada: ${BEP_STAGES[detectedStage as keyof typeof BEP_STAGES] || detectedStage}`
      : 'No se pudo identificar la etapa del BEP (RFP/Proposal/Project)',
    category: 'Metadatos',
    isoClause: 'ISO 19650-2:2018 Cláusula 5.3 y 5.4',
  };
  
  results.unshift(stageResult);
}

export function validateISO19650Compliance(results: ExtendedValidationResult[]): {
  compliant: boolean;
  missingRequired: string[];
  recommendations: string[];
} {
  const missingRequired = results
    .filter(r => r.status === 'failed')
    .map(r => r.field);
  
  const recommendations = [
    'Asegurar que el BEP contenga todos los campos requeridos según ISO 19650-2',
    'Incluir matriz de responsabilidades (RACI)',
    'Definir estrategia de federación de modelos',
    'Establecer procedimientos de control de calidad',
    'Documentar requisitos de seguridad de la información',
  ];
  
  return {
    compliant: missingRequired.length === 0,
    missingRequired,
    recommendations,
  };
}

export function generateReport(filename: string, results: ExtendedValidationResult[]): BEPValidationReport {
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

export function generateDetailedReport(results: ExtendedValidationResult[]) {
  const summary = {
    total: results.length,
    passed: results.filter(r => r.status === 'passed').length,
    failed: results.filter(r => r.status === 'failed').length,
    warnings: results.filter(r => r.status === 'warning').length,
  };
  
  const byCategory: Record<string, { passed: number; failed: number; warnings: number }> = {};
  
  for (const result of results) {
    const category = result.category || 'General';
    if (!byCategory[category]) {
      byCategory[category] = { passed: 0, failed: 0, warnings: 0 };
    }
    const status = result.status as keyof typeof byCategory.category;
    if (status && byCategory[category][status] !== undefined) {
      (byCategory[category][status] as number)++;
    }
  }
  
  const isoCompliance = validateISO19650Compliance(results);
  
  const recommendations = [
    'Para cumplir completamente con ISO 19650-2, el BEP debe incluir:',
    '- Detalles del responsable de gestión de información (Cláusula 5.3.1)',
    '- Estrategia de entrega de información actualizada',
    '- Matriz de responsabilidades de alto nivel',
    '- Plan maestro de entrega de información (MIDP)',
    '- Evaluación de capacidad y competencia del equipo',
    '- Registro de riesgos del proyecto',
  ];
  
  return {
    summary,
    byCategory,
    isoCompliance,
    recommendations,
    reference: ISO_19650_REFERENCE,
  };
}