export type ToolCategory =
  | 'Conversacional'
  | 'Imagens'
  | 'Vídeos'
  | 'Voz'
  | 'Música'
  | 'Financeira'
  | 'Educação'
  | 'Saúde'
  | 'Negócios'
  | 'Marketing'
  | 'Design'
  | 'Dados'
  | 'Segurança'
  | 'Programação'
  | 'Produtividade'
  | 'Jurídico';

export type ToolStatus = 'ready' | 'beta' | 'coming_soon';

export interface ToolParameter {
  id: string;
  label: string;
  options: string[];
  defaultValue: string;
}

export interface ApiDocumentation {
  endpoint: string;
  method: 'POST' | 'GET';
  schemaDescription: string;
  samplePayload: Record<string, any>;
}

export interface Tool {
  id: string; // Strictly formatted "001" to "100"
  number: number; // 1 to 100
  name: string;
  category: ToolCategory;
  tagline: string;
  description: string;
  capabilities: string[];
  icon: string;
  status: ToolStatus;
  statusLabel?: string;
  samplePrompts: string[];
  parameters: ToolParameter[];
  apiDocs: ApiDocumentation;
}

export interface SecurityHeuristicCheck {
  id: string;
  rule: string;
  description: string;
  passed: boolean;
  severity: 'low' | 'medium' | 'high' | 'critical';
  details?: string;
}

export interface SecurityScanReport {
  url: string;
  domain: string;
  protocol: string;
  riskScore: number; // 0 (100% safe) to 100 (critical danger)
  riskLevel: 'safe' | 'warning' | 'dangerous';
  hasSsl: boolean;
  isDirectIp: boolean;
  hasPhishingTerms: boolean;
  phishingKeywordsFound: string[];
  hasSuspiciousExtension: boolean;
  suspiciousExtensionsFound: string[];
  hasTypoSquatting: boolean;
  heuristics: SecurityHeuristicCheck[];
  detectedIssues: string[];
  recommendation: string;
  scannedAt: string;
}
