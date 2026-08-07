import { describe, it, expect } from 'vitest';
import {
  scaffoldProject,
  validateProjectName,
  getTemplateFiles,
} from '../scaffolder';
import type { TemplateName } from '../scaffolder';

// ─────────────────────────────────────────────────────────────
// validateProjectName
// ─────────────────────────────────────────────────────────────
describe('validateProjectName', () => {
  it('accepts valid kebab-case names', () => {
    expect(validateProjectName('my-agent')).toEqual({ valid: true });
    expect(validateProjectName('agent')).toEqual({ valid: true });
    expect(validateProjectName('pi-verify-agent-2')).toEqual({ valid: true });
  });

  it('rejects empty or whitespace-only names', () => {
    expect(validateProjectName('')).toMatchObject({ valid: false });
    expect(validateProjectName('   ')).toMatchObject({ valid: false });
  });

  it('rejects names with uppercase letters', () => {
    expect(validateProjectName('MyAgent')).toMatchObject({ valid: false });
  });

  it('rejects names with spaces', () => {
    expect(validateProjectName('my agent')).toMatchObject({ valid: false });
  });

  it('rejects names with special characters', () => {
    expect(validateProjectName('my_agent')).toMatchObject({ valid: false });
    expect(validateProjectName('@my/agent')).toMatchObject({ valid: false });
  });

  it('rejects names starting or ending with a hyphen', () => {
    expect(validateProjectName('-agent')).toMatchObject({ valid: false });
    expect(validateProjectName('agent-')).toMatchObject({ valid: false });
  });

  it('rejects names exceeding 214 characters', () => {
    const longName = 'a'.repeat(215);
    expect(validateProjectName(longName)).toMatchObject({ valid: false });
  });

  it('accepts a name at exactly 214 characters', () => {
    const maxName = 'a'.repeat(214);
    expect(validateProjectName(maxName)).toEqual({ valid: true });
  });
});

// ─────────────────────────────────────────────────────────────
// getTemplateFiles
// ─────────────────────────────────────────────────────────────
describe('getTemplateFiles', () => {
  const templates: TemplateName[] = ['verify', 'trust', 'pay', 'blank'];

  it.each(templates)('returns a non-empty file list for "%s" template', (tpl) => {
    const files = getTemplateFiles(tpl);
    expect(files.length).toBeGreaterThan(0);
  });

  it('always includes package.json and tsconfig.json', () => {
    for (const tpl of templates) {
      const files = getTemplateFiles(tpl);
      expect(files).toContain('package.json');
      expect(files).toContain('tsconfig.json');
    }
  });

  it('verify template includes Pi KYC and DID modules', () => {
    const files = getTemplateFiles('verify');
    expect(files).toContain('src/verify/pi-kyc.ts');
    expect(files).toContain('src/verify/did-resolver.ts');
  });

  it('pay template includes payment modules', () => {
    const files = getTemplateFiles('pay');
    expect(files).toContain('src/payments/pi-payment.ts');
    expect(files).toContain('src/payments/webhook.ts');
  });

  it('blank template has the minimal set of files', () => {
    const files = getTemplateFiles('blank');
    expect(files.length).toBeLessThanOrEqual(5);
  });

  it('throws on unknown template', () => {
    expect(() => getTemplateFiles('nonexistent' as TemplateName)).toThrow(
      'Unknown template'
    );
  });

  it('returns a defensive copy (not the internal array)', () => {
    const a = getTemplateFiles('verify');
    const b = getTemplateFiles('verify');
    expect(a).not.toBe(b); // different reference
    expect(a).toEqual(b);  // same content
  });
});

// ─────────────────────────────────────────────────────────────
// scaffoldProject
// ─────────────────────────────────────────────────────────────
describe('scaffoldProject', () => {
  it('scaffolds a valid project with verify template', () => {
    const result = scaffoldProject({ name: 'my-agent', template: 'verify' });
    expect(result.success).toBe(true);
    expect(result.projectName).toBe('my-agent');
    expect(result.template).toBe('verify');
    expect(result.files.length).toBeGreaterThan(0);
  });

  it('scaffolds a blank project', () => {
    const result = scaffoldProject({ name: 'test-agent', template: 'blank' });
    expect(result.success).toBe(true);
    expect(result.files).toContain('src/index.ts');
  });

  it('returns failure for invalid project name', () => {
    const result = scaffoldProject({ name: 'Invalid Name!', template: 'blank' });
    expect(result.success).toBe(false);
    expect(result.files).toEqual([]);
  });

  it('returns failure for empty project name', () => {
    const result = scaffoldProject({ name: '', template: 'trust' });
    expect(result.success).toBe(false);
  });

  it('scaffolds with all four templates without error', () => {
    const templates: TemplateName[] = ['verify', 'trust', 'pay', 'blank'];
    for (const template of templates) {
      const result = scaffoldProject({ name: 'test', template });
      expect(result.success).toBe(true);
      expect(result.template).toBe(template);
    }
  });
});
