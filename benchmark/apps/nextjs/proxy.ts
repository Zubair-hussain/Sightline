import { NextResponse } from 'next/server';

export function proxy() {
  const response = NextResponse.next();
  response.cookies.set('session', 'abc123');
  return response;
}
export const config = { matcher: '/' };
