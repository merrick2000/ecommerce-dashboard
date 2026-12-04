/**
 * Lance chaque fichier de tests dans son propre processus : la base est vidée avant chacun (test/setup.ts).
 * Les fichiers partagent une seule base ; avec `bun test` d'un bloc, le résultat dépend de l'ordre des fichiers,
 * qui change d'une machine à l'autre (GitHub). Usage : bun test/run-isolated.ts [motif]
 */
import { readdirSync } from 'node:fs'

const dir = new URL('.', import.meta.url).pathname
const filter = process.argv[2]
const files = readdirSync(dir)
  .filter((f) => f.endsWith('.test.ts') && (!filter || f.includes(filter)))
  .sort()
const failed: string[] = []
const started = Date.now()
for (const f of files) {
  const p = Bun.spawn(['bun', 'test', `test/${f}`], { cwd: new URL('..', import.meta.url).pathname, stdout: 'pipe', stderr: 'pipe' })
  const [out, err, code] = await Promise.all([new Response(p.stdout).text(), new Response(p.stderr).text(), p.exited])
  if (code === 0) console.log(`ok    ${f}`)
  else {
    failed.push(f)
    console.log(`ÉCHEC ${f}\n${(out + err).trim()}\n`)
  }
}
console.log(`\n${files.length - failed.length}/${files.length} fichiers OK en ${Math.round((Date.now() - started) / 1000)} s`)
if (failed.length) {
  console.log(`En échec : ${failed.join(', ')}`)
  process.exit(1)
}
