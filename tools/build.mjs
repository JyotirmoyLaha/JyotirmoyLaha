/**
 * Rebuilds every static asset, then the light-theme twins.
 *
 *   node tools/build.mjs
 *
 * The activity graph needs a token and runs on its own (daily, in CI):
 *
 *   GITHUB_TOKEN=$(gh auth token) node tools/build-activity.mjs
 */
for (const step of ['build-hero', 'build-cards', 'build-flows', 'build-stack', 'build-footer', 'build-light']) {
  console.log(`\n${step}`);
  await import(`./${step}.mjs`);
}
