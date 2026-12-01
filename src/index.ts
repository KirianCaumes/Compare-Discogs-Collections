import dotenv from 'dotenv'
import express from 'express'
import DefaultController from 'controllers/default.controller'
import DiscogsService from 'services/discogs.service'

dotenv.config()

const discogsService = new DiscogsService()
const defaultController = new DefaultController({ discogsService })

const app = express()

app.disable('x-powered-by')

app.use(express.urlencoded({ extended: true }))
app.use(express.static('public'))

app.get('/', defaultController.getDefault.bind(defaultController))
app.post('/', defaultController.postDefault.bind(defaultController))

const port = Number(process.env.PORT) || 3000

app.listen(port, error => {
    // Express 5 passes listen errors (e.g. port in use) to this callback instead of throwing
    if (error) {
        throw error
    }
    // eslint-disable-next-line no-console -- The container log is where the start is read
    console.log(`Listening on ${port}`)
})
