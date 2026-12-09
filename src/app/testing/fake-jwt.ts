/** Tests only: a token the app can read (the payload is plain base64url JSON). minutes < 0 → already expired. */
export function fakeJwt(minutes: number): string {
  const b64 = (o: object) => btoa(JSON.stringify(o)).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
  const now = Math.floor(Date.now() / 1000);
  return `${b64({ alg: 'HS256' })}.${b64({ username: 'test', iat: now, exp: now + minutes * 60 })}.sig`;
}
