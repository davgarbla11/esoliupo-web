import './lib/loadEnv.js'
import { assertProductionEnv } from './lib/env.js'

assertProductionEnv()

const { default: app } = await import('./app.js')
const { default: prisma } = await import('./lib/prisma.js')
const port = process.env.PORT ?? 4000

const server = app.listen(port, () => {
  console.log(`API escuchando en http://localhost:${port}`)
})

for (const signal of ['SIGTERM', 'SIGINT']) {
  process.once(signal, () => {
    server.close(async () => {
      await prisma.$disconnect()
      process.exit(0)
    })
    server.closeIdleConnections()
    setTimeout(() => process.exit(0), 8000).unref()
  })
}
