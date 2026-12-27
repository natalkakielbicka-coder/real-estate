import { createServer } from 'node:http'
import type { ServerResponse } from 'node:http'

import { apartments } from '../src/data/apartments'

import type {
  ApartmentsApiResponse,
  ApartmentApiErrorResponse
} from '../src/types/apartmentApi'

const HOST = '127.0.0.1'
const PORT = 3001

const sendJson = (
  response: ServerResponse,
  statusCode: number,
  data: ApartmentsApiResponse | ApartmentApiErrorResponse
): void => {
  response.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8'
  })

  response.end(JSON.stringify(data))
}

const server = createServer((request, response) => {
  const pathname = request.url?.split('?')[0]

  if (pathname !== '/api/apartments') {
    sendJson(response, 404, {
      error: 'Endpoint not found'
    })

    return
  }

  if (request.method !== 'GET') {
    response.setHeader('Allow', 'GET')

    sendJson(response, 405, {
      error: 'Method not allowed'
    })

    return
  }

  sendJson(response, 200, {
    data: apartments
  })
})

server.listen(PORT, HOST, () => {
  console.log(`API running at http://${HOST}:${PORT}`)
})
