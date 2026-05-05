import { useState } from 'react';
import type { BEPValidationReport, ValidationResult } from './types/bep';
import { extractTextFromPDF, validateBEPContent, generateReport } from './services/validator';
import { BEP_REQUIRED_FIELDS } from './types/bep';

function App() {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState<BEPValidationReport | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      if (selectedFile.type !== 'application/pdf') {
        setError('Por favor selecciona un archivo PDF válido');
        return;
      }
      setFile(selectedFile);
      setReport(null);
      setError(null);
    }
  };

  const handleValidate = async () => {
    if (!file) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const text = await extractTextFromPDF(file);
      if (!text || text.trim().length === 0) {
        setError('El PDF parece estar vacío o no contiene texto legible.');
        setLoading(false);
        return;
      }
      const results = validateBEPContent(text, BEP_REQUIRED_FIELDS);
      const validationReport = generateReport(file.name, results);
      setReport(validationReport);
    } catch (err: any) {
      const message = err?.message || err?.toString() || 'Error desconocido';
      setError(`Error al procesar el PDF: ${message}`);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: ValidationResult['status']) => {
    switch (status) {
      case 'passed': return 'bg-green-100 text-green-800 border-green-200';
      case 'failed': return 'bg-red-100 text-red-800 border-red-200';
      case 'warning': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    }
  };

  const getStatusIcon = (status: ValidationResult['status']) => {
    switch (status) {
      case 'passed': return '✓';
      case 'failed': return '✗';
      case 'warning': return '!';
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-8">
      <div className="max-w-3xl mx-auto">
        <header className="mb-8">
          <h1 className="text-3xl font-bold text-slate-800 mb-2">
            Validador BEP BIM
          </h1>
          <p className="text-slate-600">
            Valida que tu Plan de Ejecución BIM cumpla con los requisitos estándar
          </p>
        </header>

        <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6 mb-6">
          <div className="mb-4">
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Subir archivo PDF del BEP
            </label>
            <input
              type="file"
              accept=".pdf"
              onChange={handleFileChange}
              className="w-full px-4 py-2 border border-slate-300 rounded-md file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:bg-blue-600 file:text-white file:cursor-pointer hover:file:bg-blue-700"
            />
          </div>

          {file && (
            <div className="flex items-center gap-2 text-sm text-slate-600 mb-4">
              <span className="text-slate-400">Archivo:</span>
              <span className="font-medium">{file.name}</span>
            </div>
          )}

          {error && (
            <div className="bg-red-50 text-red-700 p-3 rounded-md mb-4">
              {error}
            </div>
          )}

          <button
            onClick={handleValidate}
            disabled={!file || loading}
            className="w-full bg-blue-600 text-white py-2 px-4 rounded-md font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:bg-blue-700 transition-colors"
          >
            {loading ? 'Validando...' : 'Validar BEP'}
          </button>
        </div>

        {report && (
          <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-slate-800">
                Resultados de Validación
              </h2>
              <span
                className={`px-3 py-1 rounded-full text-sm font-medium ${
                  report.overallStatus === 'passed'
                    ? 'bg-green-100 text-green-800'
                    : report.overallStatus === 'failed'
                    ? 'bg-red-100 text-red-800'
                    : 'bg-yellow-100 text-yellow-800'
                }`}
              >
                {report.overallStatus === 'passed'
                  ? 'Aprobado'
                  : report.overallStatus === 'failed'
                  ? 'No Aprobado'
                  : 'Con Advertencias'}
              </span>
            </div>

            <div className="space-y-3">
              {report.fields.map((result, index) => (
                <div
                  key={index}
                  className={`flex items-center gap-3 p-3 rounded-md border ${getStatusColor(result.status)}`}
                >
                  <span className="w-6 h-6 flex items-center justify-center rounded-full bg-current text-white text-sm font-bold">
                    {getStatusIcon(result.status)}
                  </span>
                  <div className="flex-1">
                    <p className="font-medium">{result.field}</p>
                    <p className="text-sm opacity-80">{result.message}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 pt-4 border-t border-slate-200 text-sm text-slate-500">
              Validado: {report.validatedAt.toLocaleString('es-ES')}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;