import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../..',
);
const [version, gitTag, gitHead] = process.argv.slice(2);

if (!version || !gitTag || !gitHead) {
  throw new Error(
    'Usage: node scripts/release/publish-skill-to-target-repo.mjs <version> <gitTag> <gitHead>',
  );
}

const config = JSON.parse(
  readFileSync(path.join(rootDir, 'release/skill-release.config.json'), 'utf8'),
);

function resolveDestinationRepository() {
  const override = process.env[config.destinationRepositoryEnv];
  const resolved = override || config.destinationRepository;

  if (!resolved || resolved.includes('REPLACE_WITH_OWNER/REPO')) {
    throw new Error(
      `Set ${config.destinationRepositoryEnv} or update release/skill-release.config.json with the destination repository.`,
    );
  }

  return resolved;
}

function resolveDestinationBranch() {
  return config.destinationBranch || 'main';
}

function shouldExclude(relativePath) {
  return config.mirrorExcludes.some(
    (entry) => relativePath === entry || relativePath.startsWith(`${entry}/`),
  );
}

function copyDirectory(sourceDir, destinationDir, baseSourceDir) {
  mkdirSync(destinationDir, { recursive: true });

  for (const entry of readdirSync(sourceDir)) {
    const sourcePath = path.join(sourceDir, entry);
    const relativePath = path
      .relative(baseSourceDir, sourcePath)
      .replace(/\\/g, '/');

    if (shouldExclude(relativePath)) {
      continue;
    }

    const destinationPath = path.join(destinationDir, entry);
    const sourceStats = statSync(sourcePath);

    if (sourceStats.isDirectory()) {
      copyDirectory(sourcePath, destinationPath, baseSourceDir);
      continue;
    }

    copyFileSync(sourcePath, destinationPath);
  }
}

function copyRepositoryEntry(sourceRelativePath, publishRoot) {
  const sourcePath = path.join(rootDir, sourceRelativePath);
  const destinationPath = path.join(publishRoot, sourceRelativePath);
  const sourceStats = statSync(sourcePath);

  if (sourceStats.isDirectory()) {
    copyDirectory(sourcePath, destinationPath, rootDir);
    return;
  }

  mkdirSync(path.dirname(destinationPath), { recursive: true });
  copyFileSync(sourcePath, destinationPath);
}

const destinationRepository = resolveDestinationRepository();
const destinationBranch = resolveDestinationBranch();
const publishRoot = path.join(rootDir, '.work/release/publish');

rmSync(publishRoot, { recursive: true, force: true });
mkdirSync(publishRoot, { recursive: true });

for (const entry of config.sourceRepositoryContent) {
  if (shouldExclude(entry)) {
    continue;
  }

  const sourcePath = path.join(rootDir, entry);
  if (!existsSync(sourcePath)) {
    throw new Error(`Configured publish path does not exist: ${entry}`);
  }

  copyRepositoryEntry(entry, publishRoot);
}

const publishedAt = new Date().toISOString();
const manifestPath = path.join(publishRoot, config.metadataFilename);
const manifest = {
  skillId: config.sourceSkillId,
  sourceRepository:
    process.env.GITHUB_REPOSITORY ||
    process.env.SKILL_RELEASE_SOURCE_REPOSITORY ||
    'unknown/unknown',
  publishedPaths: config.sourceRepositoryContent,
  sourceVersion: version,
  sourceGitTag: gitTag,
  sourceCommitSha: gitHead,
  destinationDirectory: config.destinationDirectory,
  destinationBranch,
  mirrorMode: 'exact_mirror',
  excludedPaths: config.mirrorExcludes,
  generatedPackageBoundary: config.generatedPackageBoundary,
  outputClassification: {
    repositoryOwnedPackagingEvidence: [
      config.metadataFilename,
      '.work/release/last-publication-receipt.json',
    ],
    finalDistributableArtifacts: ['prepared single-skill publish tree'],
  },
  publishedAt,
};

writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');

const receiptDir = path.join(rootDir, '.work/release');
const receiptPath = path.join(receiptDir, 'last-publication-receipt.json');
mkdirSync(receiptDir, { recursive: true });

const receipt = {
  sourceSkillId: config.sourceSkillId,
  publishedPaths: config.sourceRepositoryContent,
  sourceVersion: version,
  sourceGitTag: gitTag,
  sourceCommitSha: gitHead,
  destinationRepository,
  destinationBranch,
  destinationDirectory: config.destinationDirectory,
  destinationCommitSha: null,
  mirrorMode: 'exact_mirror',
  excludedPaths: config.mirrorExcludes,
  generatedPackageBoundary: config.generatedPackageBoundary,
  outputClassification: {
    packageInputs:
      'generated package inputs plus repository-owned release surfaces',
    repositoryOwnedPackagingEvidence:
      'prepared publish tree, manifest, and publication receipt',
    finalDistributableArtifacts:
      'published repository tree after the external publish step completes',
  },
  publicationResult: 'prepared',
  publishRoot: path.relative(rootDir, publishRoot).replace(/\\/g, '/'),
  publishedAt,
};

writeFileSync(receiptPath, `${JSON.stringify(receipt, null, 2)}\n`, 'utf8');
process.stdout.write(`${JSON.stringify(receipt)}\n`);
