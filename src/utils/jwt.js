// JWT handling layer.
//
// Firebase Auth already issues a signed JWT (the ID token) for every signed-in
// user. Rather than re-inventing token signing on the client (which would be
// insecure -- secrets can't live in browser code), ChronoHub uses that ID token
// as its JWT and augments it with a `role` custom claim (customer | seller |
// admin) set server-side via a Cloud Function (see functions/src/setUserRole.js).
//
// This gives real JWT semantics:
//  - Signed & verifiable (Google's public keys, RS256)
//  - Short-lived (1hr) + silently refreshed by the SDK
//  - Carries the role claim so Firestore rules AND the client can both trust it
//  - Sent as `Authorization: Bearer <token>` to any custom backend/Cloud Function
import { jwtDecode } from 'jwt-decode'

export async function getIdToken(user, forceRefresh = false) {
  if (!user) return null
  return user.getIdToken(forceRefresh)
}

export async function getDecodedClaims(user) {
  if (!user) return null
  const token = await user.getIdTokenResult()
  return token.claims
}

export function decodeJwt(token) {
  try {
    return jwtDecode(token)
  } catch {
    return null
  }
}

export async function authFetch(user, url, options = {}) {
  const token = await getIdToken(user)
  return fetch(url, {
    ...options,
    headers: {
      ...(options.headers || {}),
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  })
}
