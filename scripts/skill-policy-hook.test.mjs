import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import test from 'node:test';

const hook = resolve('scripts/skill-policy-hook.mjs');

function invokeRaw(raw, env = {}) {
  const result = spawnSync(process.execPath, [hook], {
    input: raw,
    encoding: 'utf8',
    env: { ...process.env, ...env },
  });

  assert.equal(result.status, 0, result.stderr);
  return JSON.parse(result.stdout);
}

function invoke(payload, env = {}) {
  return invokeRaw(JSON.stringify(payload), env);
}

function decision(payload, env) {
  return invoke(payload, env).hookSpecificOutput?.permissionDecision;
}

function skill(name) {
  return { tool_name: 'Skill', tool_input: { skill: name } };
}

function edit(filePath) {
  return { tool_name: 'Edit', tool_input: { file_path: filePath } };
}

function multiEdit(filePath) {
  return { tool_name: 'MultiEdit', tool_input: { file_path: filePath, edits: [] } };
}

test('denies a disabled superpowers workflow skill', () => {
  assert.equal(decision(skill('superpowers:test-driven-development')), 'deny');
  assert.equal(decision(skill('brainstorming')), 'deny');
});

test('denies a disabled project skill', () => {
  assert.equal(decision(skill('webapp-testing')), 'deny');
});

test('denies a skill-discovery or Obsidian skill', () => {
  assert.equal(decision(skill('find-skills')), 'deny');
  assert.equal(decision(skill('obsidian:obsidian-markdown')), 'deny');
  assert.equal(decision(skill('defuddle')), 'deny');
});

test('denies governed built-in skills', () => {
  assert.equal(decision(skill('skill-creator')), 'deny');
  assert.equal(decision(skill('plugin-authoring')), 'deny');
  assert.equal(decision(skill('fewer-permission-prompts')), 'deny');
  assert.equal(decision(skill('update-config')), undefined);
});

test('fails closed on empty or malformed input', () => {
  assert.equal(
    invokeRaw('').hookSpecificOutput?.permissionDecision,
    'deny',
  );
  assert.equal(
    invokeRaw('not-json').hookSpecificOutput?.permissionDecision,
    'deny',
  );
});

test('allows an adopted project skill', () => {
  assert.equal(decision(skill('core-typescript')), undefined);
});

test('allows an advisory superpowers skill', () => {
  assert.equal(
    decision(skill('superpowers:verification-before-completion')),
    undefined,
  );
});

test('asks before editing the frozen baseline', () => {
  assert.equal(
    decision(
      edit('docs/baseline/01-development-baseline.md'),
      { CLAUDE_PROJECT_DIR: process.cwd() },
    ),
    'ask',
  );
});

test('asks before editing the requirements contract', () => {
  assert.equal(
    decision(edit('CLAUDE.md'), { CLAUDE_PROJECT_DIR: process.cwd() }),
    'ask',
  );
});

test('asks for an absolute baseline path', () => {
  assert.equal(
    decision(
      edit(resolve('docs/baseline/00-consistency-audit.md')),
      { CLAUDE_PROJECT_DIR: process.cwd() },
    ),
    'ask',
  );
});

test('asks before MultiEdit reaches a protected file', () => {
  assert.equal(decision(multiEdit('claude.md')), 'ask');
  assert.equal(
    decision(multiEdit('docs/governance/skills-policy.md')),
    'ask',
  );
});

test('asks before editing governance and enforcement files', () => {
  for (const filePath of [
    '.claude/settings.json',
    'scripts/skill-policy-hook.mjs',
    'scripts/skill-policy-hook.test.mjs',
    'skills-lock.json',
    'docs/governance/plugin-lock.json',
    'docs/baseline/new-file.md',
  ]) {
    assert.equal(decision(edit(filePath)), 'ask', filePath);
  }
});

test('allows a normal source-file edit', () => {
  assert.equal(
    decision(edit('src/app/App.tsx'), { CLAUDE_PROJECT_DIR: process.cwd() }),
    undefined,
  );
});

test('every skillOverrides off entry is denied by the hook', () => {
  const settings = JSON.parse(readFileSync('.claude/settings.json', 'utf8'));
  const disabled = Object.entries(settings.skillOverrides)
    .filter(([, value]) => value === 'off')
    .map(([name]) => name);

  assert.ok(disabled.length > 0);
  for (const name of disabled) {
    assert.equal(decision(skill(name)), 'deny', name);
  }
});

test('manual-only skills are not hard-blocked', () => {
  const settings = JSON.parse(readFileSync('.claude/settings.json', 'utf8'));
  const manual = Object.entries(settings.skillOverrides)
    .filter(([, value]) => value === 'user-invocable-only')
    .map(([name]) => name);

  assert.ok(manual.length > 0);
  for (const name of manual) {
    assert.equal(decision(skill(name)), undefined, name);
  }
});

test('allows non-file tools', () => {
  assert.equal(decision({ tool_name: 'Bash', tool_input: { command: 'true' } }), undefined);
});
