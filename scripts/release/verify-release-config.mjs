import { appendFileSync, existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../..',
);
const config = JSON.parse(
  readFileSync(path.join(rootDir, 'release/skill-release.config.json'), 'utf8'),
);

function isPlaceholderRepository(value) {
  return !value || value.includes('REPLACE_WITH_OWNER/REPO');
}

function isLocalRepositoryTarget(target) {
  if (target.startsWith('file://')) {
    return true;
  }

  return (
    path.isAbsolute(target) ||
    target === '.' ||
    target === '..' ||
    target.startsWith('./') ||
    target.startsWith('../')
  );
}

function resolveDestinationRepository() {
  const override = process.env[config.destinationRepositoryEnv];
  const resolved = override || config.destinationRepository;

  if (isPlaceholderRepository(resolved)) {
    throw new Error(
      [
        'Missing release destination repository.',
        `Set workflow_dispatch input "destination_repository", define ${config.destinationRepositoryEnv} as a repository variable or secret, or update release/skill-release.config.json.`,
      ].join(' '),
    );
  }

  return resolved;
}

function resolveDestinationBranch() {
  return config.destinationBranch || 'main';
}

function verifyDestinationToken(destinationRepository) {
  if (
    !isLocalRepositoryTarget(destinationRepository) &&
    !process.env[config.destinationTokenEnv]
  ) {
    throw new Error(
      [
        'Missing destination repository credential.',
        `Set ${config.destinationTokenEnv} before running the release workflow.`,
      ].join(' '),
    );
  }
}

function verifyPublishedContent() {
  const missingPaths = config.sourceRepositoryContent.filter(
    (entry) => !existsSync(path.join(rootDir, entry)),
  );

  if (missingPaths.length > 0) {
    throw new Error(
      `Configured publish paths do not exist: ${missingPaths.join(', ')}.`,
    );
  }
}

function verifyGeneratedPackageBoundary() {
  if (!config.generatedPackageBoundary) {
    throw new Error(
      'Missing generatedPackageBoundary in release/skill-release.config.json.',
    );
  }

  const { packageLocalSupportExamples, repositoryOwnedAutomation } =
    config.generatedPackageBoundary;

  if (
    !Array.isArray(packageLocalSupportExamples) ||
    packageLocalSupportExamples.length === 0
  ) {
    throw new Error(
      'generatedPackageBoundary.packageLocalSupportExamples must contain at least one entry.',
    );
  }

  if (
    !Array.isArray(repositoryOwnedAutomation) ||
    repositoryOwnedAutomation.length === 0
  ) {
    throw new Error(
      'generatedPackageBoundary.repositoryOwnedAutomation must contain at least one entry.',
    );
  }

  const missingAutomationPaths = repositoryOwnedAutomation.filter(
    (entry) => !existsSync(path.join(rootDir, entry)),
  );

  if (missingAutomationPaths.length > 0) {
    throw new Error(
      `Configured repository-owned automation paths do not exist: ${missingAutomationPaths.join(', ')}.`,
    );
  }
}

const destinationRepository = resolveDestinationRepository();
const destinationBranch = resolveDestinationBranch();
verifyDestinationToken(destinationRepository);
verifyPublishedContent();
verifyGeneratedPackageBoundary();

if (process.env.GITHUB_OUTPUT) {
  appendFileSync(
    process.env.GITHUB_OUTPUT,
    [
      `destination_repository=${destinationRepository}`,
      `destination_branch=${destinationBranch}`,
      'publish_dir=.work/release/publish',
    ].join('\n') + '\n',
    'utf8',
  );
}

console.log(
  `Release destination configuration verified for ${destinationRepository} on ${destinationBranch}.`,
);
