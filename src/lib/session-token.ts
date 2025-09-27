export function getSessionTokenHeader(request: Request) {
  return request.headers.get("authorization")?.replace("Bearer ", "")
}

export function getSessionTokenFromUrlParam(request: Request) {
  const searchParams = new URLSearchParams(request.url)
  return searchParams.get("id_token")
}
