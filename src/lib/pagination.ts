export function getPaginationVariableFromUrl(request: Request) {
  const url = new URL(request.url)
  const after = url.searchParams.get("after")
  const first = Number(url.searchParams.get("first")) || 25
  const before = url.searchParams.get("before")
  const last = Number(url.searchParams.get("last") || 25)
  let variables = {}
  if (first !== undefined) {
    variables = {
      after,
      first: first ? Number(first) : undefined,
    }
  } else if (last !== undefined) {
    variables = {
      last: last ? Number(last) : undefined,
      before,
    }
  } else {
    variables = { first: 25 }
  }
  return variables
}
