/**
 * PAI CLI — Skill Compiler Module
 * Compiles, validates, and packages PAI skill packages for distribution.
 */

import { z } from 'zod';

/**
 * Schema for a valid PAI skill manifest (skill.json).
 */
export const SkillManifestSchema = z.object({
  name: z.string().min(1, 'Skill name is required'),
  version: z.string().regex(/^\d+\.\d+\.\d+$/, 'Version must be semver (e.g. 1.0.0)'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  entrypoint: z.string().min(1, 'Entrypoint file is required'),
  capabilities: z.array(z.string()).min(1, 'At least one capability is required'),
  author: z.string().optional(),
  license: z.string().default('PiOS'),
});

export type SkillManifest = z.infer<typeof SkillManifestSchema>;

export interface CompilationResult {
  success: boolean;
  skillName: string;
  outputPath: string | null;
  errors: string[];
  warnings: string[];
}

/**
 * Validates a skill manifest against the schema.
 */
export function validateManifest(manifest: unknown): {
  valid: boolean;
  data?: SkillManifest;
  errors?: string[];
} {
  const result = SkillManifestSchema.safeParse(manifest);
  if (result.success) {
    return { valid: true, data: result.data };
  }
  return {
    valid: false,
    errors: result.error.issues.map(
      (issue) => `${issue.path.join('.')}: ${issue.message}`
    ),
  };
}

/**
 * Resolves the output path for a compiled skill package.
 */
export function resolveOutputPath(skillName: string, version: string): string {
  const sanitized = skillName.replace(/[^a-z0-9-]/gi, '_').toLowerCase();
  return `dist/${sanitized}-${version}.pai.tar.gz`;
}

/**
 * Compiles a skill package from a validated manifest.
 * In production this would run tsc, bundle, and tar. Here it validates
 * and returns the compilation plan.
 */
export function compileSkill(manifest: unknown): CompilationResult {
  const validation = validateManifest(manifest);

  if (!validation.valid || !validation.data) {
    return {
      success: false,
      skillName: '<invalid>',
      outputPath: null,
      errors: validation.errors ?? ['Unknown validation error'],
      warnings: [],
    };
  }

  const { name, version, entrypoint } = validation.data;
  const warnings: string[] = [];

  // Warn if entrypoint doesn't end with .ts or .js
  if (!entrypoint.endsWith('.ts') && !entrypoint.endsWith('.js')) {
    warnings.push(`Entrypoint "${entrypoint}" has an unusual extension`);
  }

  // Warn if no author
  if (!validation.data.author) {
    warnings.push('No author specified — consider adding one for marketplace listing');
  }

  const outputPath = resolveOutputPath(name, version);

  return {
    success: true,
    skillName: name,
    outputPath,
    errors: [],
    warnings,
  };
}
