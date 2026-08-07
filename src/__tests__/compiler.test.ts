import { describe, it, expect } from 'vitest';
import {
  compileSkill,
  validateManifest,
  resolveOutputPath,
} from '../skills/compiler';

// ─────────────────────────────────────────────────────────────
// validateManifest
// ─────────────────────────────────────────────────────────────
describe('validateManifest', () => {
  const validManifest = {
    name: 'pi-verify',
    version: '1.0.0',
    description: 'A skill that verifies Pi identities via KYC',
    entrypoint: 'src/index.ts',
    capabilities: ['verify-identity'],
    author: 'PAI Core Team',
    license: 'PiOS',
  };

  it('accepts a fully valid manifest', () => {
    const result = validateManifest(validManifest);
    expect(result.valid).toBe(true);
    expect(result.data).toBeDefined();
    expect(result.data!.name).toBe('pi-verify');
  });

  it('accepts manifest without optional author', () => {
    const { author, ...noAuthor } = validManifest;
    const result = validateManifest(noAuthor);
    expect(result.valid).toBe(true);
  });

  it('defaults license to PiOS when omitted', () => {
    const { license, ...noLicense } = validManifest;
    const result = validateManifest(noLicense);
    expect(result.valid).toBe(true);
    expect(result.data!.license).toBe('PiOS');
  });

  it('rejects manifest with empty name', () => {
    const result = validateManifest({ ...validManifest, name: '' });
    expect(result.valid).toBe(false);
    expect(result.errors).toBeDefined();
    expect(result.errors!.some((e) => e.includes('name'))).toBe(true);
  });

  it('rejects manifest with invalid semver version', () => {
    const result = validateManifest({ ...validManifest, version: 'v1' });
    expect(result.valid).toBe(false);
    expect(result.errors!.some((e) => e.includes('version'))).toBe(true);
  });

  it('rejects manifest with short description', () => {
    const result = validateManifest({ ...validManifest, description: 'short' });
    expect(result.valid).toBe(false);
    expect(result.errors!.some((e) => e.includes('description'))).toBe(true);
  });

  it('rejects manifest with empty capabilities array', () => {
    const result = validateManifest({ ...validManifest, capabilities: [] });
    expect(result.valid).toBe(false);
  });

  it('rejects manifest missing required fields', () => {
    const result = validateManifest({});
    expect(result.valid).toBe(false);
    expect(result.errors!.length).toBeGreaterThan(0);
  });

  it('rejects null/undefined input', () => {
    expect(validateManifest(null).valid).toBe(false);
    expect(validateManifest(undefined).valid).toBe(false);
  });
});

// ─────────────────────────────────────────────────────────────
// resolveOutputPath
// ─────────────────────────────────────────────────────────────
describe('resolveOutputPath', () => {
  it('returns a .pai.tar.gz path with name and version', () => {
    const path = resolveOutputPath('my-skill', '1.2.3');
    expect(path).toBe('dist/my-skill-1.2.3.pai.tar.gz');
  });

  it('sanitizes special characters in skill name', () => {
    const path = resolveOutputPath('My Skill!', '0.1.0');
    expect(path).toBe('dist/my_skill_-0.1.0.pai.tar.gz');
  });

  it('lowercases the name', () => {
    const path = resolveOutputPath('UPPERCASE', '1.0.0');
    expect(path).toBe('dist/uppercase-1.0.0.pai.tar.gz');
  });
});

// ─────────────────────────────────────────────────────────────
// compileSkill (integration)
// ─────────────────────────────────────────────────────────────
describe('compileSkill', () => {
  const validManifest = {
    name: 'pi-verify',
    version: '1.0.0',
    description: 'A skill that verifies Pi identities via KYC',
    entrypoint: 'src/index.ts',
    capabilities: ['verify-identity'],
    author: 'PAI Core Team',
  };

  it('compiles a valid skill successfully', () => {
    const result = compileSkill(validManifest);
    expect(result.success).toBe(true);
    expect(result.skillName).toBe('pi-verify');
    expect(result.outputPath).toBe('dist/pi-verify-1.0.0.pai.tar.gz');
    expect(result.errors).toEqual([]);
  });

  it('returns failure with errors for invalid manifest', () => {
    const result = compileSkill({ name: '' });
    expect(result.success).toBe(false);
    expect(result.skillName).toBe('<invalid>');
    expect(result.outputPath).toBeNull();
    expect(result.errors.length).toBeGreaterThan(0);
  });

  it('warns when entrypoint has unusual extension', () => {
    const result = compileSkill({ ...validManifest, entrypoint: 'main.py' });
    expect(result.success).toBe(true);
    expect(result.warnings.some((w) => w.includes('unusual extension'))).toBe(true);
  });

  it('warns when author is missing', () => {
    const { author, ...noAuthor } = validManifest;
    const result = compileSkill(noAuthor);
    expect(result.success).toBe(true);
    expect(result.warnings.some((w) => w.includes('author'))).toBe(true);
  });

  it('returns no warnings for a perfect manifest', () => {
    const result = compileSkill({ ...validManifest, entrypoint: 'src/index.ts' });
    expect(result.warnings).toEqual([]);
  });

  it('handles completely empty input gracefully', () => {
    const result = compileSkill({});
    expect(result.success).toBe(false);
    expect(result.errors.length).toBeGreaterThan(0);
  });
});
