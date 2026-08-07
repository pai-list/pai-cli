/**
 * PAI CLI — Scaffolder Module
 * Generates agent project structures from templates.
 */

export type TemplateName = 'verify' | 'trust' | 'pay' | 'blank';

export interface ScaffoldOptions {
  name: string;
  template: TemplateName;
  outputDir?: string;
}

export interface ScaffoldResult {
  projectName: string;
  template: TemplateName;
  files: string[];
  success: boolean;
}

const TEMPLATE_FILES: Record<TemplateName, string[]> = {
  verify: [
    'src/index.ts',
    'src/agent.ts',
    'src/verify/pi-kyc.ts',
    'src/verify/did-resolver.ts',
    'package.json',
    'tsconfig.json',
    'README.md',
    '.env.example',
  ],
  trust: [
    'src/index.ts',
    'src/agent.ts',
    'src/trust/scorer.ts',
    'src/trust/reputation.ts',
    'package.json',
    'tsconfig.json',
    'README.md',
    '.env.example',
  ],
  pay: [
    'src/index.ts',
    'src/agent.ts',
    'src/payments/pi-payment.ts',
    'src/payments/webhook.ts',
    'package.json',
    'tsconfig.json',
    'README.md',
    '.env.example',
  ],
  blank: [
    'src/index.ts',
    'src/agent.ts',
    'package.json',
    'tsconfig.json',
    'README.md',
  ],
};

/**
 * Validates a project name for the PAI CLI.
 * - Must be non-empty
 * - Must match kebab-case (lowercase, hyphens, no spaces)
 * - Max 214 chars (npm limit)
 */
export function validateProjectName(name: string): { valid: boolean; error?: string } {
  if (!name || name.trim().length === 0) {
    return { valid: false, error: 'Project name cannot be empty' };
  }
  if (name.length > 214) {
    return { valid: false, error: 'Project name exceeds 214 character limit' };
  }
  if (!/^[a-z0-9]([a-z0-9-]*[a-z0-9])?$/.test(name)) {
    return { valid: false, error: 'Project name must be lowercase kebab-case (e.g. my-agent)' };
  }
  return { valid: true };
}

/**
 * Returns the file manifest for a given template.
 */
export function getTemplateFiles(template: TemplateName): string[] {
  const files = TEMPLATE_FILES[template];
  if (!files) {
    throw new Error(`Unknown template: ${template}`);
  }
  return [...files]; // Return a copy
}

/**
 * Scaffold a new PAI agent project.
 */
export function scaffoldProject(options: ScaffoldOptions): ScaffoldResult {
  const validation = validateProjectName(options.name);
  if (!validation.valid) {
    return {
      projectName: options.name,
      template: options.template,
      files: [],
      success: false,
    };
  }

  const files = getTemplateFiles(options.template);

  return {
    projectName: options.name,
    template: options.template,
    files,
    success: true,
  };
}
