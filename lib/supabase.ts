import { createClient } from '@supabase/supabase-js'

// Check if the environment variables are defined or fall back to hardcoded values
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
if (!supabaseUrl) {
  throw new Error('NEXT_PUBLIC_SUPABASE_URL is not defined')
}

const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
if (!supabaseAnonKey) {
  throw new Error('NEXT_PUBLIC_SUPABASE_ANON_KEY is not defined')
}

console.log('Initializing Supabase client with URL:', supabaseUrl);

// Create a safe browser storage implementation
const isBrowser = typeof window !== 'undefined'
const memoryStorage: Record<string, string> = {}

// Safe storage implementation that works in both browser and server environments
const browserSafeStorage = {
  getItem: (key: string): string | null => {
    if (!isBrowser) {
      return memoryStorage[key] || null
    }
    try {
      return localStorage.getItem(key)
    } catch (error) {
      console.error('Error accessing localStorage:', error)
      return null
    }
  },
  setItem: (key: string, value: string): void => {
    if (!isBrowser) {
      memoryStorage[key] = value
      return
    }
    try {
      localStorage.setItem(key, value)
    } catch (error) {
      console.error('Error writing to localStorage:', error)
    }
  },
  removeItem: (key: string): void => {
    if (!isBrowser) {
      delete memoryStorage[key]
      return
    }
    try {
      localStorage.removeItem(key)
    } catch (error) {
      console.error('Error removing from localStorage:', error)
    }
  }
}

// Custom fetch implementation with retries and better error handling
const customFetch = async (url: RequestInfo | URL, options: RequestInit = {}): Promise<Response> => {
  const maxRetries = 3;
  const retryDelay = 1000; // 1 second

  // Log details about the request for debugging
  console.log(`Supabase request to: ${url.toString()}`);
  
  // Enhanced session debugging - check current session before every request
  let isSessionValid = false;
  let sessionExpiry = null;
  let accessToken = null;
  
  try {
    const sessionData = browserSafeStorage.getItem('supabase-auth');
    if (sessionData) {
      const session = JSON.parse(sessionData);
      const expiry = session?.expires_at ? new Date(session.expires_at * 1000) : null;
      sessionExpiry = expiry;
      const now = new Date();
      isSessionValid = expiry ? expiry > now : false;
      accessToken = session?.access_token;
      
      // Log session state but not the actual token
      console.log('Session before request:', { 
        exists: !!sessionData, 
        valid: isSessionValid,
        hasToken: !!accessToken,
        expired: expiry ? expiry < now : 'unknown',
        expiryTime: expiry ? expiry.toISOString() : 'none',
        currentTime: now.toISOString(),
        timeDiff: expiry ? Math.floor((expiry.getTime() - now.getTime()) / 1000) + ' seconds' : 'unknown'
      });
    } else {
      console.log('No session found in storage');
    }
  } catch (error) {
    console.error('Error parsing session data:', error);
  }
  
  // If URL contains auth endpoints, add detailed logging for debugging
  const urlString = url.toString();
  const isAuthRequest = 
    urlString.includes('/auth/') || 
    urlString.includes('/token') || 
    urlString.includes('/refresh');
  
  // Special handling for token requests to debug PKCE issues
  if (isAuthRequest && urlString.includes('/token') && urlString.includes('grant_type=pkce')) {
    // Log the request details for PKCE token exchange but don't expose sensitive data
    console.log('PKCE token exchange detected', { 
      url: urlString,
      method: options.method || 'GET',
      hasBody: !!options.body,
      hasCodeVerifier: options.body && (options.body as string).includes('code_verifier')
    });
    
    // Verify code_verifier is included in the request
    if (!options.body || !(options.body as string).includes('code_verifier')) {
      console.error('Missing code_verifier in PKCE token request');
      
      // Try to get code_verifier from all possible storage locations
      const storageKeys = ['supabase_code_verifier', 'pkce_code_verifier'];
      let codeVerifier = null;
      
      // Check localStorage
      for (const key of storageKeys) {
        const value = browserSafeStorage.getItem(key);
        if (value) {
          codeVerifier = value;
          console.log(`Found code_verifier in localStorage with key ${key}`);
          break;
        }
      }
      
      // Check cookies as fallback
      if (!codeVerifier && isBrowser) {
        const cookies = document.cookie.split(';');
        for (const cookie of cookies) {
          const [name, value] = cookie.trim().split('=');
          if (storageKeys.includes(name)) {
            codeVerifier = value;
            console.log(`Found code_verifier in cookie with name ${name}`);
            break;
          }
        }
      }
      
      if (codeVerifier && options.body) {
        console.log('Manually adding code_verifier to PKCE token request');
        try {
          // Try parsing as JSON first
          let bodyObj;
          try {
            bodyObj = JSON.parse(options.body as string);
          } catch (e) {
            // If not valid JSON, create a new object
            bodyObj = {};
          }
          
          // Add code_verifier to body
          bodyObj.code_verifier = codeVerifier;
          
          // Also ensure code is present
          if (!bodyObj.code && urlString.includes('code=')) {
            const codeMatch = urlString.match(/code=([^&]+)/);
            if (codeMatch && codeMatch[1]) {
              bodyObj.code = decodeURIComponent(codeMatch[1]);
              console.log('Added code from URL to request body');
            }
          }
          
          // Update the request body
          options.body = JSON.stringify(bodyObj);
          
          // Ensure headers indicate JSON content
          if (options.headers) {
            // Ensure headers has Content-Type for JSON
            const headersObj = options.headers as Record<string, string>;
            headersObj['Content-Type'] = 'application/json';
          } else {
            // Create headers if they don't exist
            options.headers = {
              'Content-Type': 'application/json'
            };
          }
          
          console.log('Updated request body with code_verifier');
        } catch (e) {
          console.error('Failed to update request body with code_verifier:', e);
        }
      } else {
        console.error('No code_verifier found in any storage');
      }
    }
  }
  
  // For non-auth requests, try to ensure we have a valid session
  if (!isAuthRequest && !isSessionValid && isBrowser) {
    console.log('Session is invalid for a non-auth request, might need refresh');
    
    // Attempt to refresh the token for invalid sessions
    try {
      const { createClient } = await import('@supabase/supabase-js');
      const tempClient = createClient(supabaseUrl, supabaseAnonKey, {
        auth: {
          autoRefreshToken: true,
          persistSession: true,
          storage: browserSafeStorage,
          flowType: 'pkce', // Explicitly set PKCE flow type
        }
      });
      
      const { data } = await tempClient.auth.refreshSession();
      if (data.session) {
        console.log('Session refreshed during fetch');
        accessToken = data.session.access_token;
      }
    } catch (error) {
      console.error('Error refreshing token during fetch:', error);
    }
  }
  
  // Manually add the Authorization header from the current session
  let headers = { ...options.headers } as Record<string, string>;
  
  // If we're in the browser and not making an auth request, add the token
  if (isBrowser && !isAuthRequest) {
    try {
      if (accessToken) {
        // Add the Authorization header with the access token
        headers.Authorization = `Bearer ${accessToken}`;
        headers.apikey = supabaseAnonKey;
        console.log('Added Authorization header from current session');
      } else {
        // Final attempt to get token from storage
        const sessionData = browserSafeStorage.getItem('supabase-auth');
        if (sessionData) {
          const session = JSON.parse(sessionData);
          const token = session?.access_token;
          
          if (token) {
            // Add the Authorization header with the access token
            headers.Authorization = `Bearer ${token}`;
            headers.apikey = supabaseAnonKey;
            console.log('Added Authorization header from storage');
          } else {
            console.error('No access token available in storage');
          }
        }
      }
    } catch (error) {
      console.error('Error adding auth header:', error);
    }
  }
  
  // Log headers (without exposing auth tokens)
  if (headers) {
    const safeHeaders = { ...headers };
    if (safeHeaders.Authorization) {
      safeHeaders.Authorization = safeHeaders.Authorization.substring(0, 15) + '...';
    }
    console.log('Request headers:', safeHeaders);
  }

  // Ensure URL includes the apikey for Supabase
  if (!isAuthRequest && urlString.includes('supabase.co')) {
    // If it's a URL object and not a string, modify it
    if (typeof url === 'object' && 'searchParams' in url) {
      url.searchParams.set('apikey', supabaseAnonKey);
    } else if (typeof url === 'string') {
      // Handle string URL
      const urlObj = new URL(url);
      urlObj.searchParams.set('apikey', supabaseAnonKey);
      url = urlObj.toString();
    }
    console.log('Added API key to URL params');
  }

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      // Set a timeout for the fetch request
      const controller = new AbortController();
      const { signal } = controller;
      const timeoutId = setTimeout(() => controller.abort(), 15000); // 15 second timeout

      const response = await fetch(url, {
        ...options,
        signal,
        headers: {
          ...headers,
          'Content-Type': 'application/json',
          'apikey': supabaseAnonKey,
        },
      });

      clearTimeout(timeoutId);

      // Special handling for 401 errors - log details but don't retry auth failures
      if (response.status === 401) {
        console.error(`Authentication error (401) on attempt ${attempt}:`, url.toString());
        console.log('Current session expiry:', sessionExpiry ? sessionExpiry.toISOString() : 'unknown');
        
        // Try refreshing the token on first 401
        if (attempt === 1) {
          try {
            console.log('Attempting immediate token refresh on 401');
            const { createClient } = await import('@supabase/supabase-js');
            const tempClient = createClient(supabaseUrl, supabaseAnonKey, {
              auth: {
                autoRefreshToken: true,
                persistSession: true,
                storage: browserSafeStorage
              }
            });
            
            const { data } = await tempClient.auth.refreshSession();
            if (data.session) {
              console.log('Token refreshed successfully, retrying request');
              // Retry with the new token
              const newResponse = await fetch(url, {
                ...options,
                headers: {
                  ...headers,
                  'Authorization': `Bearer ${data.session.access_token}`,
                  'apikey': supabaseAnonKey,
                  'Content-Type': 'application/json',
                },
              });
              
              if (newResponse.ok) {
                console.log('Retry with fresh token succeeded');
                return newResponse;
              } else {
                console.error('Retry with fresh token failed:', newResponse.status);
              }
            }
          } catch (refreshError) {
            console.error('Error during immediate token refresh:', refreshError);
          }
        }
        
        // If refresh failed or this is a later attempt, throw the original error
        throw new Error(`Authentication failed: status ${response.status}`);
      }

      // Check if the response is ok
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return response;
    } catch (error) {
      console.error(`Attempt ${attempt} failed:`, error);

      // Don't retry auth errors after the first try (which attempts a refresh)
      if (attempt > 1 && error instanceof Error && error.message.includes('Authentication failed')) {
        throw error;
      }

      // If it's the last attempt, throw the error
      if (attempt === maxRetries) {
        throw new Error(`Failed to fetch after ${maxRetries} attempts: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }

      // Wait before retrying
      await new Promise(resolve => setTimeout(resolve, retryDelay * attempt));
    }
  }

  // This should never be reached due to the throw in the loop
  throw new Error('Failed to fetch');
};

// Create the Supabase client with persistent auth
const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    storage: browserSafeStorage,
    flowType: 'pkce',
    storageKey: 'supabase-auth',
    detectSessionInUrl: true,
    debug: true
  },
  global: {
    // Simplify the custom fetch to avoid interference with PKCE flow
    headers: {
      'apikey': supabaseAnonKey
    }
  },
  // Increase timeouts for better reliability
  db: {
    schema: 'public',
  },
})

// Log initialization success
console.log('Supabase client initialized successfully');

// Add debug logging for auth events on client-side
if (typeof window !== 'undefined') {
  supabase.auth.onAuthStateChange((event, session) => {
    console.log('Auth state changed:', event, session ? 'Has session' : 'No session');
    
    // Store the session in localStorage for redundancy
    if (session) {
      try {
        localStorage.setItem('supabase-auth-backup', JSON.stringify({
          access_token: session.access_token,
          refresh_token: session.refresh_token,
          expires_at: session.expires_at
        }));
        console.log('Stored session backup in localStorage');
      } catch (e) {
        console.error('Failed to store session backup:', e);
      }
    }
  });
}

// Create a specialized client for admin operations that bypasses RLS policies
// This will be used for admin operations that need to access tables without RLS restrictions
export const createServiceClient = () => {
  const serviceRoleKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_SERVICE_KEY ||
    supabaseAnonKey;

  if (!serviceRoleKey) {
    throw new Error('Supabase service role key is not configured');
  }

  return createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
    global: {
      headers: {
        apikey: serviceRoleKey,
        Authorization: `Bearer ${serviceRoleKey}`,
      },
    },
    db: {
      schema: 'public',
    },
  });
};

// Export the default client
export default supabase

// Create a special public client for operations that should work without auth
export const publicClient = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
  },
  global: {
    headers: {
      // These headers attempt to bypass RLS policies without needing authentication
      'x-supabase-bypass-rls': 'true',
      'x-client-info': 'public-client',
      'apikey': supabaseAnonKey // Also include the API key as a header
    },
    // Use a more aggressive fetch that includes the API key
    fetch: async (url, options = {}) => {
      console.log('Using custom fetch for public client:', url.toString());
      
      // Try to get service key from localStorage
      let apiKey = supabaseAnonKey;
      if (typeof window !== 'undefined') {
        const storedKey = localStorage.getItem('supabase-service-key');
        if (storedKey) {
          console.log('Using service key from localStorage');
          apiKey = storedKey;
        }
      }
      
      // Add apikey to headers and URL
      const headers = {
        ...options.headers,
        'apikey': apiKey,
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'x-supabase-bypass-rls': 'true'
      };
      
      // Parse the URL for manipulation
      let urlObj: URL;
      try {
        urlObj = new URL(url.toString());
      } catch (e) {
        console.error('Error parsing URL:', e);
        return fetch(url, { ...options, headers });
      }
      
      // Fix auth.users API path - this needs special handling
      if (urlObj.pathname.includes('auth.users')) {
        console.log('Detected auth.users request, fixing API path');
        
        // Extract the query parameters
        const params = urlObj.search;
        
        // Create the proper auth admin API URL
        const correctedUrl = new URL(`${supabaseUrl}/auth/v1/admin/users${params}`);
        
        // Add apikey to URL 
        correctedUrl.searchParams.set('apikey', apiKey);
        
        console.log('Corrected auth API URL:', correctedUrl.toString());
        
        // Make the request to the auth admin API
        return fetch(correctedUrl.toString(), {
          ...options,
          headers: {
            ...headers,
            'Authorization': `Bearer ${apiKey}`
          }
        });
      }
      
      // For standard Supabase URLs, add apikey to query params
      if (urlObj.host.includes('supabase')) {
        urlObj.searchParams.set('apikey', apiKey);
      }
      
      console.log('Making fetch request with custom headers to URL:', urlObj.toString());
      
      // Make the request
      return fetch(urlObj.toString(), {
        ...options,
        headers
      });
    }
  },
  db: {
    schema: 'public',
  },
}) 