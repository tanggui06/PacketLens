#!/usr/bin/env node
/**
 * PacketLens skill-governance hook.
 *
 * Reads the Claude Code PreToolUse payload from stdin and returns a
 * permission decision as JSON. It deliberately has no dependencies: the
 * project is a Node toolchain, and a policy hook must not depend on jq,
 * Python, or a globally installed package.
 */

import { readFileSync } from 'node:fs';

const DENIED_SKILLS = new Set([
  'webapp-testing',
  'find-skills',
  'brainstorming',
  'test-driven-development',
  'writing-plans',
  'executing-plans',
  'subagent-driven-development',
  'using-git-worktrees',
  'writing-skills',
  'diagnosing-superpowers',
  'superpowers:brainstorming',
  'superpowers:test-driven-development',
  'superpowers:writing-plans',
  'superpowers:executing-plans',
  'superpowers:subagent-driven-development',
  'superpowers:using-git-worktrees',
  'superpowers:writing-skills',
  'superpowers:diagnosing-superpowers',
]);

const DENIED_PREFIXES = ['obsidian:'];

const PROTECTED_FILES = new Set([
  'claude.md',
  'docs/baseline/00-consistency-audit.md',
  'docs/baseline/01-development-baseline.md',
]);

function readPayload() {
  try {
    return JSON.parse(readFileSync(0, 'utf8'));
  } catch {
    return {};
  }
}

function emit(payload) {
  process.stdout.write(JSON.stringify(payload));
}

function allow() {
  emit({});
}

function decide(permissionDecision, permissionDecisionReason) {
  emit({
    hookSpecificOutput: {
      hookEventName: 'PreToolUse',
      permissionDecision,
      permissionDecisionReason,
    },
  });
}

function skillName(input) {
  return String(input.skill ?? input.name ?? '');
}

function isDeniedSkill(name) {
  if (DENIED_SKILLS.has(name)) return true;
  if (DENIED_PREFIXES.some((prefix) => name.startsWith(prefix))) return true;

  // Plugin skills may arrive namespaced (superpowers:foo) or bare (foo).
  const base = name.includes(':') ? name.slice(name.lastIndexOf(':') + 1) : name;
  return DENIED_SKILLS.has(base);
}

function isProtectedFile(filePath) {
  const normalized = filePath.replaceAll('\\', '/').toLowerCase();
  if (PROTECTED_FILES.has(normalized)) return true;

  // Hooks can run with an unset or unexpected working directory. Match the
  // known baseline paths by suffix as well as by project-relative path.
  return [...PROTECTED_FILES].some((protectedPath) =>
    normalized.endsWith(`/${protectedPath}`),
  );
}

const payload = readPayload();
const toolName = payload.tool_name ?? '';
const input = payload.tool_input ?? {};

if (toolName === 'Skill') {
  const name = skillName(input);
  if (isDeniedSkill(name)) {
    decide(
      'deny',
      `PacketLens skills policy: "${name}" is disabled. Follow claude.md and docs/governance/skills-policy.md instead.`,
    );
  } else {
    allow();
  }
} else if (toolName === 'Edit' || toolName === 'Write' || toolName === 'NotebookEdit') {
  const filePath = String(input.file_path ?? input.notebook_path ?? '');
  if (filePath && isProtectedFile(filePath)) {
    decide(
      'ask',
      'PacketLens: this file is frozen or authoritative. Confirm the change, then update the baseline version and audit record as required by claude.md §7.1.',
    );
  } else {
    allow();
  }
} else {
  allow();
}
