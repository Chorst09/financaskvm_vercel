import { spawnSync } from 'node:child_process';

// Run type checking before bundling, in a separate process. This avoids keeping
// the bundler and TypeScript heaps alive together on the production server.
const environment = { ...process.env };
delete environment.FINANCAS_TYPECHECK_PASSED;
function run(script, args, env = environment) {
  const result = spawnSync(process.execPath, [script, ...args], { env, stdio: 'inherit' });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status || 1);
}
run('node_modules/next/dist/bin/next', ['typegen']);
if (process.env.SKIP_TSC !== '1') {
  run('node_modules/typescript/bin/tsc', ['--noEmit']);
  console.log('TypeScript validado em processo separado. Iniciando compilação.');
} else {
  console.log('TypeScript pré-validado pelo CI. Iniciando compilação otimizada.');
}
run('node_modules/next/dist/bin/next', ['build', ...process.argv.slice(2)], {
  ...environment, FINANCAS_TYPECHECK_PASSED: '1',
});
