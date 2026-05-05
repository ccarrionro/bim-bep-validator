export interface BEPField {
  name: string;
  label: string;
  required: boolean;
  patterns: string[];
  found?: boolean;
  description?: string;
}

export interface ValidationResult {
  field: string;
  status: 'passed' | 'failed' | 'warning';
  message: string;
  description?: string;
}

export interface BEPValidationReport {
  filename: string;
  validatedAt: Date;
  overallStatus: 'passed' | 'failed' | 'warnings';
  fields: ValidationResult[];
}

export const BEP_REQUIRED_FIELDS: BEPField[] = [
  {
    name: 'projectName',
    label: 'Nombre del Proyecto',
    required: true,
    patterns: ['Project Name', 'Nombre del Proyecto', 'Project:', 'Proyecto:', 'Project Name:', 'Project Information'],
    description: 'Nombre identificador del proyecto según ISO 19650',
  },
  {
    name: 'client',
    label: 'Cliente / Appointing Party',
    required: true,
    patterns: ['Client', 'Cliente', 'Promotor', 'Owner', 'Appointing Party', 'Client Name', 'Proprietario'],
    description: 'Nombre del cliente o parte appointante (ISO 19650-2 5.3)',
  },
  {
    name: 'bimManager',
    label: 'BIM Manager / Information Manager',
    required: true,
    patterns: ['BIM Manager', 'Gestor BIM', 'Coordinator', 'Coordinator BIM', 'Information Manager', 'BIM Lead', 'Responsable BIM'],
    description: 'Responsable de la gestión de información según ISO 19650-2 5.3.1',
  },
  {
    name: 'lod',
    label: 'Nivel de Desarrollo (LOD)',
    required: true,
    patterns: ['LOD', 'Level of Development', 'Nivel de Desarrollo', 'Level of Detail', 'Level of Information'],
    description: 'Nivel de desarrollo según ISO 19650',
  },
  {
    name: 'roles',
    label: 'Roles y Responsabilidades',
    required: true,
    patterns: ['Roles', 'Responsibilities', 'Rol', 'Responsabilidades', 'RACI', 'Responsibility Matrix', 'Matriz de Responsabilidades', 'Organizational Roles'],
    description: 'Matriz de responsabilidades según ISO 19650-2 5.3.2',
  },
  {
    name: 'deliverables',
    label: 'Entregables / Information Delivery',
    required: true,
    patterns: ['Deliverables', 'Entregables', 'Entregable', 'Information Delivery', 'Deliverable', 'Outputs', 'Milestones'],
    description: 'Plan de entrega de información (MIDP/TIDP) según ISO 19650-2 5.4.4',
  },
  {
    name: 'collaboration',
    label: 'Metodología de Colaboración / CDE',
    required: true,
    patterns: ['Collaboration', 'CDE', 'Common Data Environment', 'Colaboración', 'Collaborative Environment', 'Entorno Común de Datos', 'Data Drop'],
    description: 'Entorno Común de Datos según ISO 19650-1',
  },
  {
    name: 'executionPlan',
    label: 'Plan de Ejecución BIM / BEP',
    required: true,
    patterns: ['BEP', 'BIM Execution Plan', 'Plan de Ejecución', 'Execution Plan', 'BIM Plan'],
    description: 'Plan de ejecución BIM según ISO 19650-2 5.3',
  },
  {
    name: 'eir',
    label: 'EIR / Employer Information Requirements',
    required: true,
    patterns: ['EIR', 'Employer Information Requirements', 'Information Requirements', 'IR', 'Requisitos del Cliente', 'PIRE', 'PIR'],
    description: 'Requisitos de información del cliente según ISO 19650-2 4',
  },
  {
    name: 'midp',
    label: 'MIDP / Master Information Delivery Plan',
    required: false,
    patterns: ['MIDP', 'Master Information Delivery Plan', 'Master Plan', 'Plan Maestro de Entrega'],
    description: 'Plan maestro de entrega de información según ISO 19650-2 5.4.4',
  },
  {
    name: 'tidp',
    label: 'TIDP / Task Information Delivery Plan',
    required: false,
    patterns: ['TIDP', 'Task Information Delivery Plan', 'Task Plan', 'Plan de Tareas'],
    description: 'Plan de entrega de información por tareas según ISO 19650-2 5.4.4',
  },
  {
    name: 'federation',
    label: 'Estrategia de Federación',
    required: false,
    patterns: ['Federation', 'Federation Strategy', 'Federar', 'Model Federation', 'Coordinated Models', 'Modelos Federados'],
    description: 'Estrategia de federación de modelos según ISO 19650',
  },
  {
    name: 'software',
    label: 'Software y Hardware',
    required: false,
    patterns: ['Software', 'Hardware', 'Platform', 'Tools', 'Applications', 'Version', 'Revit', 'Archicad', 'Navisworks'],
    description: 'Infraestructura tecnológica según ISO 19650-2 5.3.2',
  },
  {
    name: 'standards',
    label: 'Estándares y Normas',
    required: false,
    patterns: ['Standards', 'Normas', 'Nomenclature', 'Naming', 'Convention', 'ISO 19650', 'UNI', 'BS', 'Naming Convention', 'Estandarización'],
    description: 'Estándares de nomenclatura y formato según ISO 19650',
  },
  {
    name: 'qualityControl',
    label: 'Control de Calidad / Quality Assurance',
    required: false,
    patterns: ['Quality', 'QC', 'QA', 'Control de Calidad', 'Check', 'Validation', 'Verification', 'Revisión', 'Auditoría'],
    description: 'Procedimientos de control de calidad según ISO 19650-2 5.4',
  },
  {
    name: 'security',
    label: 'Seguridad de la Información',
    required: false,
    patterns: ['Security', 'Seguridad', 'Privacy', 'Confidencial', 'Classification', 'Nivel de Seguridad'],
    description: 'Requisitos de seguridad según ISO 19650-2 5.4.5',
  },
  {
    name: 'mobilization',
    label: 'Plan de Movilización',
    required: false,
    patterns: ['Mobilization', 'Movilización', 'Start-up', 'Implementation Plan', 'Plan de Inicio'],
    description: 'Plan de movilización del equipo según ISO 19650-2 5.3.5',
  },
  {
    name: 'riskRegister',
    label: 'Registro de Riesgos',
    required: false,
    patterns: ['Risk Register', 'Riesgos', 'Risk', 'Issues', 'Registro de Riesgos', 'Risk Assessment'],
    description: 'Registro de riesgos según ISO 19650-2 5.3.6',
  },
  {
    name: 'capability',
    label: 'Capacidad y Competencia del Equipo',
    required: false,
    patterns: ['Capability', 'Capacity', 'Competence', 'Competencia', 'Experience', 'Cv', 'Portfolio', 'Experiencia'],
    description: 'Evaluación de capacidad del equipo según ISO 19650-2 5.3.4',
  },
  {
    name: 'schedule',
    label: 'Cronograma / Schedule',
    required: false,
    patterns: ['Schedule', 'Timeline', 'Cronograma', 'Plan de Trabajo', 'Gantt', 'Milestones', 'Fechas'],
    description: 'Cronograma del proyecto según ISO 19650',
  },
];

export const BEP_STAGES = {
  RFP: 'RFP BEP',
  PROPOSAL: 'Proposal BEP',
  PROJECT: 'Project BEP',
} as const;

export type BEPStage = typeof BEP_STAGES[keyof typeof BEP_STAGES];

export const ISO_19650_REFERENCE = {
  standard: 'ISO 19650-2:2018',
  title: 'Organization and digitization of information about buildings and civil engineering works, including building information modelling (BIM) — Information management using building information modelling — Part 2: Delivery phase of the assets',
  clause5_3: '5.3 Pre-appointment BIM Execution Plan',
  clause5_4: '5.4 Delivery Team BIM Execution Plan',
};