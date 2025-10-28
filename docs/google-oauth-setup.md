# Setting Up Google OAuth for Shipping Dashboard

This guide will walk you through the process of setting up Google OAuth authentication with Supabase for the Shipping Dashboard application.

## Prerequisites

1. A Google Cloud Platform account
2. Access to the Supabase dashboard for your project
3. Your application's URL (development and production environments)

## Step 1: Create a Google OAuth Client

1. Go to the [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Navigate to "APIs & Services" > "Credentials"
4. Click "Create Credentials" and select "OAuth client ID"
5. Select "Web application" as the application type
6. Add a name for your OAuth client (e.g., "Shipping Dashboard")
7. Under "Authorized JavaScript origins", add your application URLs:
   - Development: `http://localhost:3000`
   - Production: `https://your-production-domain.com`
8. Under "Authorized redirect URIs", add:
   - Development: `http://localhost:3000/auth-complete`
   - Production: `https://your-production-domain.com/auth-complete`
9. Click "Create"
10. Note down the generated Client ID and Client Secret

## Step 2: Configure Supabase Auth Settings

1. Go to your [Supabase Dashboard](https://app.supabase.com/)
2. Select your project
3. Navigate to "Authentication" > "Providers"
4. Find "Google" in the list of providers and click "Enable"
5. Enter the Client ID and Client Secret you obtained from Google Cloud Console
6. Save the settings

## Step 3: Update Environment Variables

1. Update your `.env.local` file with the Google OAuth credentials:

```
# Google OAuth credentials
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
```

2. If you're deploying to production, make sure to add these environment variables to your hosting environment.

## Step 4: Testing the Integration

1. Run your application locally: `npm run dev`
2. Navigate to the sign-in page
3. Click the "Sign in with Google" button
4. You should be redirected to Google's authentication page
5. After successful authentication, you should be redirected back to your application's dashboard

## Troubleshooting

### Common Issues:

1. **Redirect URI Mismatch**: Ensure that the redirect URI configured in Google Cloud Console exactly matches your application's callback URL.

2. **CORS Errors**: If you're experiencing CORS errors, verify that your application's domain is correctly listed in the Authorized JavaScript origins in Google Cloud Console.

3. **Auth Flow Errors**: Check the browser console for any errors during the authentication flow. Make sure all necessary environment variables are correctly set.

4. **Supabase Configuration**: Verify that the Google provider is enabled in Supabase and that the Client ID and Client Secret are correctly entered.

### Testing in Development:

- During development, make sure to use `http://localhost:3000` as your origin and redirect URI in the Google Cloud Console.
- You may need to add additional development URLs if you're using different ports or domains for development.

## Additional Resources

- [Supabase Authentication Docs](https://supabase.com/docs/guides/auth)
- [Google OAuth Setup Guide](https://developers.google.com/identity/protocols/oauth2/web-server)
- [Next.js Authentication Patterns](https://nextjs.org/docs/authentication) 