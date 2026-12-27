import { Hono } from 'hono'
import { coffeesRoute } from './routes/coffees.ts'

export { resetCoffees } from './routes/coffees.ts'

export const app = new Hono()
  .get('/api/hello', (c) => c.json({ message: 'Hello Coffee Shop API' }))
  .route('/api/coffees', coffeesRoute)

export type AppType = typeof app
