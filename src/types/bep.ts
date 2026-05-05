export interface BEPField {
  name: string;
  label: string;
  required: boolean;
  patterns: string[];
  found: boolean;
}

export interface ValidationResult {
  field: string;
  status: 'passed' | 'failed' | 'warning';
  message: string;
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
    patterns: ['Project Name', 'Nombre del Proyecto', 'Project:', 'Proyecto:'],
    found: false,
  },
  {
    name: 'client',
    label: 'Cliente',
    required: true,
    patterns: ['Client', 'Cliente', 'Promotor', 'Owner'],
    found: false,
  },
  {
    name: 'bimManager',
    label: 'BIM Manager',
    required: true,
    patterns: ['BIM Manager', 'Gestor BIM', 'Coordinator', 'Coordinator BIM'],
    found: false,
  },
  {
    name: 'lod',
    label: 'Nivel de Desarrollo (LOD)',
    required: true,
    patterns: ['LOD', 'Level of Development', 'Nivel de Desarrollo'],
    found: false,
  },
  {
    name: 'roles',
    label: 'Roles y Responsabilidades',
    required: true,
    patterns: ['Roles', 'Responsibilities', 'Rol', 'Responsabilidades'],
    found: false,
  },
  {
    name: 'deliverables',
    label: 'Entregables',
    required: true,
    patterns: ['Deliverables', 'Entregables', 'Entregable'],
    found: false,
  },
  {
    name: 'collaboration',
    label: 'Metodología de Colaboración',
    required: false,
    patterns: ['Collaboration', 'CDE', 'Common Data Environment', 'Colaboración'],
    found: false,
  },
  {
    name: 'executionPlan',
    label: 'Plan de Ejecución BIM',
    required: true,
    patterns: ['BEP', 'BIM Execution Plan', 'Plan de Ejecución', 'Execution Plan'],
    found: false,
  },
];