// Préchargé par bunfig.toml : base de test isolée, migrée et vidée avant la suite.
process.env.NODE_ENV = 'test'
process.env.DATABASE_URL = process.env.TEST_DATABASE_URL ?? 'postgres://sellit:sellit@127.0.0.1:5440/sellit_test'
// Formules calculées comme pendant la période de lancement (date de rédaction des tests), quel que soit le jour.
process.env.ZURI_PLAN_NOW ??= '2026-11-15T12:00:00Z'
process.env.MAIL_INBOUND_SECRET ??= 'secret-boite-mail-de-test'
process.env.APP_KEY ??= Buffer.alloc(32, 7).toString('base64')
process.env.GOOGLE_CLIENT_ID ??= 'test-client.apps.googleusercontent.com'
process.env.GOOGLE_CLIENT_SECRET ??= 'test-secret'
// Les tests vérifient le mode « outil perso » (inscriptions fermées après le 1er compte) ; le mode ouvert a son propre test.
process.env.REGISTRATION_OPEN ??= 'false'
// Jamais de vraies clés de services payants dans les tests (Bun charge le .env local).
// Never a real email from the tests: no sending service, whatever the local .env holds.
delete process.env.RESEND_API_KEY
delete process.env.GENTLEMAIL_API_KEY
delete process.env.GENTLEMAIL_API_URL
delete process.env.MAIL_PROVIDER
delete process.env.FIRECRAWL_API_KEY
delete process.env.KIE_API_KEY

const { migrate } = await import('drizzle-orm/postgres-js/migrator')
const { db, sql } = await import('../src/db/client')
await migrate(db, { migrationsFolder: new URL('../drizzle', import.meta.url).pathname })
const tables = await sql<{ tablename: string }[]>`select tablename from pg_tables where schemaname = 'public' and tablename not like '__drizzle%'`
if (tables.length) await sql.unsafe(`truncate ${tables.map((t) => `"${t.tablename}"`).join(', ')} restart identity cascade`)
