/**
 * Super admin: platform health. API speed per route, database connections and size, background queues,
 * visit tracking buffer and retention. Refreshed every 30 s.
 */
import { useQuery } from '@tanstack/react-query'
import { Badge, Card, ErrorState, ListSkeleton } from '@/components/ui'
import { api } from '@/lib/api'
import { t } from '@/lib/i18n'
import { fmt, StatBox } from './shared'

type RouteRow = { route: string; count: number; errors: number; avgMs: number; p95Ms: number; maxMs: number; slow: number }
type Health = {
  api: { uptimeS: number; rssMb: number; heapMb: number; poolMax: number; slowMs: number }
  requests: { total: number; errors: number; slow: number; routes: RouteRow[]; busiest: RouteRow[] }
  db: {
    pingMs: number
    sizeBytes: number
    cacheHitRatio: number
    connections: { max: number; total: number; active: number; idle: number; idleInTx: number; waitingLock: number; longestActiveS: number }
    tables: { name: string; bytes: number; rows: number; seqScans: number; idxScans: number }[]
    slowQueries: { query: string; calls: number; meanMs: number; totalS: number }[] | null
  }
  queues: { name: string; waiting: number; running: number; failed24h: number; done24h: number; oldestWaitingS: number }[]
  traffic: { buffered: number; written: number; dropped: number; failedBatches: number; retentionDays: number; partitions: number; inDefault: number; rollup: { backfillCursor: string | null; firstDay: string | null; complete: boolean } }
}

const size = (b: number) => (b > 1e9 ? `${(b / 1e9).toFixed(1)} Go` : b > 1e6 ? `${(b / 1e6).toFixed(1)} Mo` : `${Math.round(b / 1e3)} Ko`)
const duration = (s: number) => (s >= 86400 ? `${Math.floor(s / 86400)} j ${Math.floor((s % 86400) / 3600)} h` : s >= 3600 ? `${Math.floor(s / 3600)} h ${Math.floor((s % 3600) / 60)} min` : `${Math.floor(s / 60)} min`)
const speedTone = (ms: number) => (ms >= 1000 ? 'red' : ms >= 400 ? 'orange' : 'green') as 'red' | 'orange' | 'green'

function RouteTable({ rows }: { rows: RouteRow[] }) {
  if (!rows.length) return <p className="text-sm text-muted">{t('Aucune requête depuis le démarrage.', 'No request since start.')}</p>
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-[13px]">
        <thead className="text-left text-muted">
          <tr>
            <th className="py-1.5 pr-3 font-medium">{t('Page de l’API', 'API route')}</th>
            <th className="py-1.5 pr-3 text-right font-medium">{t('Appels', 'Calls')}</th>
            <th className="py-1.5 pr-3 text-right font-medium">{t('Moyenne', 'Average')}</th>
            <th className="py-1.5 pr-3 text-right font-medium">{t('95 % sous', '95% under')}</th>
            <th className="py-1.5 pr-3 text-right font-medium">{t('Lentes', 'Slow')}</th>
            <th className="py-1.5 text-right font-medium">{t('Erreurs', 'Errors')}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.route} className="border-t border-line">
              <td className="max-w-[340px] truncate py-1.5 pr-3 font-mono text-[12px]">{r.route}</td>
              <td className="tabular py-1.5 pr-3 text-right">{fmt(r.count)}</td>
              <td className="tabular py-1.5 pr-3 text-right">{fmt(r.avgMs)} ms</td>
              <td className="py-1.5 pr-3 text-right"><Badge tone={speedTone(r.p95Ms)}>{fmt(r.p95Ms)} ms</Badge></td>
              <td className="tabular py-1.5 pr-3 text-right">{fmt(r.slow)}</td>
              <td className="tabular py-1.5 text-right">{r.errors ? <Badge tone="red">{fmt(r.errors)}</Badge> : 0}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default function System() {
  const q = useQuery({ queryKey: ['admin', 'system'], queryFn: () => api.get<Health>('/admin/system'), refetchInterval: 30_000 })

  if (q.isLoading) return <ListSkeleton />
  if (q.isError || !q.data) return <ErrorState error={q.error} onRetry={() => q.refetch()} />
  const h = q.data
  const c = h.db.connections
  const connPct = c.max ? Math.round((c.total / c.max) * 100) : 0
  const queueTrouble = h.queues.some((x) => x.oldestWaitingS > 300 || x.failed24h > 0)

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold">{t('Système', 'System')}</h1>
        <p className="text-sm text-muted">
          {t(
            `Santé de la plateforme, mise à jour toutes les 30 secondes. Les mesures de vitesse repartent de zéro à chaque redémarrage de l’API (en marche depuis ${duration(h.api.uptimeS)}).`,
            `Platform health, refreshed every 30 seconds. Speed figures restart at each API restart (up for ${duration(h.api.uptimeS)}).`,
          )}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatBox label={t('Requêtes traitées', 'Requests served')} value={fmt(h.requests.total)} sub={t(`${fmt(h.requests.slow)} lentes (plus de ${h.api.slowMs / 1000} s), ${fmt(h.requests.errors)} en erreur`, `${fmt(h.requests.slow)} slow (over ${h.api.slowMs / 1000} s), ${fmt(h.requests.errors)} errors`)} />
        <StatBox label={t('Réponse de la base', 'Database response')} value={`${h.db.pingMs} ms`} sub={t(`Lectures en mémoire : ${Math.round(h.db.cacheHitRatio * 1000) / 10} %`, `Reads from memory: ${Math.round(h.db.cacheHitRatio * 1000) / 10}%`)} />
        <StatBox label={t('Connexions à la base', 'Database connections')} value={`${c.total} / ${c.max}`} sub={<span className={connPct >= 80 ? 'font-medium text-red-600' : ''}>{t(`${connPct} % utilisées, ${c.active} actives`, `${connPct}% used, ${c.active} active`)}</span>} />
        <StatBox label={t('Taille de la base', 'Database size')} value={size(h.db.sizeBytes)} sub={t(`Mémoire de l’API : ${h.api.rssMb} Mo`, `API memory: ${h.api.rssMb} MB`)} />
      </div>

      {(c.idleInTx > 0 || c.waitingLock > 0 || c.longestActiveS > 10) && (
        <Card title={t('À surveiller', 'Watch out')}>
          <ul className="list-disc space-y-1 pl-5 text-sm">
            {c.waitingLock > 0 && <li>{t(`${c.waitingLock} requête(s) attendent qu’une autre libère une ligne.`, `${c.waitingLock} quer(ies) waiting for a lock.`)}</li>}
            {c.idleInTx > 0 && <li>{t(`${c.idleInTx} connexion(s) ouvertes au milieu d’une écriture sans rien faire.`, `${c.idleInTx} connection(s) idle in transaction.`)}</li>}
            {c.longestActiveS > 10 && <li>{t(`La requête la plus longue tourne depuis ${c.longestActiveS} s.`, `Longest running query: ${c.longestActiveS} s.`)}</li>}
          </ul>
        </Card>
      )}

      <Card collapsible id="sys-slow" title={t('Pages les plus lentes', 'Slowest routes')} summary={t(`${h.requests.routes.length} pages mesurées`, `${h.requests.routes.length} routes measured`)} description={t('« 95 % sous » : 95 appels sur 100 répondent en moins de ce temps. Vert sous 0,4 s, orange jusqu’à 1 s, rouge au-delà.', '"95% under": 95 calls out of 100 answer faster than this. Green under 0.4 s, orange up to 1 s, red beyond.')}>
        <RouteTable rows={h.requests.routes} />
      </Card>

      <Card collapsible id="sys-busy" defaultOpen={false} title={t('Pages les plus appelées', 'Busiest routes')} summary={h.requests.busiest[0]?.route ?? ''}>
        <RouteTable rows={h.requests.busiest} />
      </Card>

      <Card collapsible id="sys-queues" title={t('Tâches de fond', 'Background jobs')} summary={queueTrouble ? t('Retard ou échecs à regarder', 'Delays or failures to check') : t('Tout passe normalement', 'All flowing')} description={t('Emails, notifications, Meta, paiements reçus. Une tâche en échec est réessayée 5 fois avant d’abandonner.', 'Emails, notifications, Meta, payment events. A failed job is retried 5 times before giving up.')}>
        {h.queues.length === 0 ? (
          <p className="text-sm text-muted">{t('Aucune tâche enregistrée.', 'No job recorded.')}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-[13px]">
              <thead className="text-left text-muted">
                <tr>
                  <th className="py-1.5 pr-3 font-medium">{t('File', 'Queue')}</th>
                  <th className="py-1.5 pr-3 text-right font-medium">{t('En attente', 'Waiting')}</th>
                  <th className="py-1.5 pr-3 text-right font-medium">{t('En cours', 'Running')}</th>
                  <th className="py-1.5 pr-3 text-right font-medium">{t('Faites (24 h)', 'Done (24 h)')}</th>
                  <th className="py-1.5 pr-3 text-right font-medium">{t('Échecs (24 h)', 'Failed (24 h)')}</th>
                  <th className="py-1.5 text-right font-medium">{t('Plus ancienne', 'Oldest')}</th>
                </tr>
              </thead>
              <tbody>
                {h.queues.map((x) => (
                  <tr key={x.name} className="border-t border-line">
                    <td className="py-1.5 pr-3 font-mono text-[12px]">{x.name}</td>
                    <td className="tabular py-1.5 pr-3 text-right">{fmt(x.waiting)}</td>
                    <td className="tabular py-1.5 pr-3 text-right">{fmt(x.running)}</td>
                    <td className="tabular py-1.5 pr-3 text-right">{fmt(x.done24h)}</td>
                    <td className="tabular py-1.5 pr-3 text-right">{x.failed24h ? <Badge tone="red">{fmt(x.failed24h)}</Badge> : 0}</td>
                    <td className="py-1.5 text-right">{x.waiting ? <Badge tone={x.oldestWaitingS > 300 ? 'red' : 'neutral'}>{duration(Math.max(60, x.oldestWaitingS))}</Badge> : '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Card collapsible id="sys-tables" defaultOpen={false} title={t('Tables les plus lourdes', 'Largest tables')} summary={h.db.tables[0] ? `${h.db.tables[0].name} : ${size(h.db.tables[0].bytes)}` : ''}>
        <div className="overflow-x-auto">
          <table className="w-full text-[13px]">
            <thead className="text-left text-muted">
              <tr>
                <th className="py-1.5 pr-3 font-medium">Table</th>
                <th className="py-1.5 pr-3 text-right font-medium">{t('Lignes', 'Rows')}</th>
                <th className="py-1.5 pr-3 text-right font-medium">{t('Taille', 'Size')}</th>
                <th className="py-1.5 text-right font-medium">{t('Lectures sans index', 'Scans without index')}</th>
              </tr>
            </thead>
            <tbody>
              {h.db.tables.map((r) => (
                <tr key={r.name} className="border-t border-line">
                  <td className="py-1.5 pr-3 font-mono text-[12px]">{r.name}</td>
                  <td className="tabular py-1.5 pr-3 text-right">{fmt(r.rows)}</td>
                  <td className="tabular py-1.5 pr-3 text-right">{size(r.bytes)}</td>
                  <td className="tabular py-1.5 text-right">{fmt(r.seqScans)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Card collapsible id="sys-sql" defaultOpen={false} title={t('Requêtes SQL les plus coûteuses', 'Costliest SQL queries')} summary={h.db.slowQueries ? t(`${h.db.slowQueries.length} requêtes`, `${h.db.slowQueries.length} queries`) : t('Extension non activée', 'Extension not enabled')}>
        {h.db.slowQueries ? (
          <ul className="space-y-2">
            {h.db.slowQueries.map((r, i) => (
              <li key={i} className="rounded-lg border border-line p-2.5">
                <p className="font-mono text-[11.5px] break-all text-muted">{r.query}</p>
                <p className="mt-1 text-[12.5px]">{t(`${fmt(r.calls)} appels, ${r.meanMs} ms en moyenne, ${r.totalS} s au total`, `${fmt(r.calls)} calls, ${r.meanMs} ms average, ${r.totalS} s total`)}</p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted">
            {t('Pour voir ici les requêtes qui pèsent le plus, activer l’extension pg_stat_statements sur le serveur Postgres (shared_preload_libraries puis CREATE EXTENSION pg_stat_statements).', 'To list the heaviest queries here, enable the pg_stat_statements extension on the Postgres server (shared_preload_libraries then CREATE EXTENSION pg_stat_statements).')}
          </p>
        )}
      </Card>

      <Card collapsible id="sys-traffic" title={t('Suivi des visites', 'Visit tracking')} summary={h.traffic.rollup.complete ? t(`Détail conservé ${h.traffic.retentionDays} jours, résumé pour toujours`, `Detail kept ${h.traffic.retentionDays} days, summary forever`) : t('Résumé de l’historique en cours', 'History being summarized')} description={t('Les visites sont écrites par paquets chaque seconde, rangées par mois. Chaque journée terminée est résumée (visites, visiteurs, sources, appareils, pays) et ce résumé est gardé pour toujours. Le détail visite par visite des mois trop anciens est supprimé, jamais avant que tout l’historique soit résumé.', 'Visits are written in batches every second, stored by month. Each closed day is summarized (visits, visitors, sources, devices, countries) and the summary is kept forever. Visit-by-visit detail of old months is dropped, never before the whole history is summarized.')}>
        <p className="mb-3 text-sm">
          {h.traffic.rollup.complete
            ? t(`Historique entièrement résumé${h.traffic.rollup.firstDay ? ` depuis le ${h.traffic.rollup.firstDay}` : ''}. ${h.traffic.partitions} mois rangés.`, `History fully summarized${h.traffic.rollup.firstDay ? ` since ${h.traffic.rollup.firstDay}` : ''}. ${h.traffic.partitions} months stored.`)
            : t(`Résumé de l’historique en cours : fait jusqu’au ${h.traffic.rollup.backfillCursor ?? '(pas encore commencé)'}, il remonte jusqu’au ${h.traffic.rollup.firstDay}. Aucun détail n’est supprimé tant que ce n’est pas fini.`, `Summarizing history: done back to ${h.traffic.rollup.backfillCursor ?? '(not started)'}, going back to ${h.traffic.rollup.firstDay}. No detail is dropped until it is finished.`)}
          {h.traffic.inDefault > 0 && <span className="ml-1 text-orange-600">{t(`${fmt(h.traffic.inDefault)} visite(s) hors des mois prévus.`, `${fmt(h.traffic.inDefault)} visit(s) outside planned months.`)}</span>}
        </p>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatBox label={t('En attente d’écriture', 'Waiting to be written')} value={fmt(h.traffic.buffered)} />
          <StatBox label={t('Écrites depuis le démarrage', 'Written since start')} value={fmt(h.traffic.written)} />
          <StatBox label={t('Perdues (base saturée)', 'Lost (database saturated)')} value={fmt(h.traffic.dropped)} />
          <StatBox label={t('Paquets en échec', 'Failed batches')} value={fmt(h.traffic.failedBatches)} />
        </div>
      </Card>
    </div>
  )
}
