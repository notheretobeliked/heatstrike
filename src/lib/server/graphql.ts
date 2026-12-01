import { GRAPHQL_ENDPOINT } from '$env/static/private'
import { env } from '$env/dynamic/private'

import { error } from '@sveltejs/kit'

export function checkResponse(response: Response) {
  const { headers, ok } = response
  if (!ok) {
    error(502, 'Bad Gateway')
  }

  if (!headers.get('content-type')?.includes('application/json')) {
    error(502, 'Bad Gateway: expected JSON data from GraphQL backend')
  }
}

export async function graphqlQuery<TData = any, TVariables = any>(
  query: string,
  variables: TVariables
): Promise<Response> {
  return fetch(GRAPHQL_ENDPOINT, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      // The backend only answers GraphQL requests that carry the shared secret.
      ...(env.GRAPHQL_SECRET ? { 'X-GraphQL-Secret': env.GRAPHQL_SECRET } : {})
    },
    body: JSON.stringify({
      query,
      variables
    }),
    cache: 'no-cache'
  })
}
