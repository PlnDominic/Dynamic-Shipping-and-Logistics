 /**
 * This is a client-side shim to intercept any NextAuth API calls that might be
 * made by third-party libraries or code that hasn't been migrated yet.
 */

// Mock empty session data
const mockSession = {
  data: null,
  status: "unauthenticated",
  update: () => Promise.resolve(false),
};

// Apply this on the client-side only
if (typeof window !== 'undefined') {
  // Intercept fetch requests to NextAuth endpoints
  const originalFetch = window.fetch;
  window.fetch = function(url, options) {
    if (typeof url === 'string' && url.includes('/api/auth/')) {
      // For session endpoint, return mock session
      if (url.includes('/api/auth/session')) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({
            user: null,
            expires: new Date(Date.now() + 86400000).toISOString()
          }),
          text: () => Promise.resolve('{"user":null}'),
          status: 200,
          statusText: 'OK',
          headers: new Headers(),
        });
      }
      
      // For other auth endpoints, return empty success
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve({}),
        text: () => Promise.resolve('{}'),
        status: 200,
        statusText: 'OK',
        headers: new Headers(),
      });
    }
    
    // Pass through other requests
    return originalFetch.apply(this, arguments);
  };
  
  // Provide mock for any code trying to access next-auth/react
  window.nextAuthShim = {
    useSession: () => mockSession,
    getSession: () => Promise.resolve(null),
    getCsrfToken: () => Promise.resolve(''),
    getProviders: () => Promise.resolve({}),
    signIn: () => Promise.resolve({ ok: false, error: 'Auth migrated to Supabase' }),
    signOut: () => Promise.resolve({ ok: true }),
  };
  
  console.log('[Auth] NextAuth compatibility shim enabled');
} 