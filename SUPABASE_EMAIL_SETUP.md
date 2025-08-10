# Supabase Email Authentication Setup

This guide will help you set up email authentication with Supabase for the Utah Justice Hub application.

## Prerequisites

- A Supabase project created at [supabase.com](https://supabase.com)
- Access to your Supabase dashboard

## Step 1: Configure Authentication Settings

1. **Go to your Supabase Dashboard**
   - Navigate to [supabase.com/dashboard](https://supabase.com/dashboard)
   - Select your Utah Justice Hub project

2. **Access Authentication Settings**
   - Click on "Authentication" in the left sidebar
   - Go to "Settings" tab

3. **Configure Site URL**
   - Set your Site URL to your domain:
     - For development: `http://localhost:3000`
     - For production: `https://your-domain.com`

4. **Set Redirect URLs**
   - Add these redirect URLs:
     - `http://localhost:3000/auth/callback` (development)
     - `https://your-domain.com/auth/callback` (production)

## Step 2: Email Templates (Optional)

1. **Customize Email Templates**
   - Go to Authentication > Email Templates
   - Customize the "Confirm signup" template
   - Customize the "Magic Link" template
   - Customize the "Change Email Address" template

## Step 3: Environment Variables

Make sure your `.env.local` file contains:

\`\`\`env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
\`\`\`

## Step 4: Test Authentication

1. **Start your development server**
   \`\`\`bash
   npm run dev
   \`\`\`

2. **Test Sign Up**
   - Go to `/login`
   - Try creating a new account
   - Check your email for confirmation

3. **Test Sign In**
   - Try signing in with your credentials
   - Verify you're redirected properly

## Step 5: Email Provider (Production)

For production, you may want to configure a custom email provider:

1. **Go to Authentication > Settings**
2. **Scroll to "SMTP Settings"**
3. **Configure your email provider** (SendGrid, Mailgun, etc.)

### Example SMTP Configuration:

\`\`\`
Host: smtp.sendgrid.net
Port: 587
Username: apikey
Password: your_sendgrid_api_key
\`\`\`

## Troubleshooting

### Common Issues:

1. **Email not sending**
   - Check your SMTP configuration
   - Verify your email provider settings
   - Check Supabase logs in the dashboard

2. **Redirect not working**
   - Verify your redirect URLs are correct
   - Check that your callback route exists at `/auth/callback`

3. **Authentication errors**
   - Verify your environment variables
   - Check the browser console for errors
   - Review Supabase dashboard logs

### Debug Steps:

1. **Check Supabase Logs**
   - Go to your Supabase dashboard
   - Click on "Logs" in the sidebar
   - Look for authentication-related errors

2. **Verify Environment Variables**
   \`\`\`bash
   # Check if variables are loaded
   console.log(process.env.NEXT_PUBLIC_SUPABASE_URL)
   \`\`\`

3. **Test Connection**
   \`\`\`javascript
   // Test Supabase connection
   import { supabase } from '@/lib/supabase'
   
   const testConnection = async () => {
     const { data, error } = await supabase.auth.getSession()
     console.log('Session:', data, error)
   }
   \`\`\`

## Security Considerations

1. **Row Level Security (RLS)**
   - Enable RLS on all tables
   - Create appropriate policies for user data

2. **Environment Variables**
   - Never commit `.env.local` to version control
   - Use different keys for development and production

3. **Email Verification**
   - Always require email verification for new accounts
   - Consider implementing additional security measures

## Support

If you encounter issues:

1. Check the [Supabase Documentation](https://supabase.com/docs/guides/auth)
2. Review the [Next.js Auth Guide](https://supabase.com/docs/guides/auth/auth-helpers/nextjs)
3. Check the Supabase community forums
4. Contact Supabase support if needed

## Next Steps

After setting up authentication:

1. Test all authentication flows
2. Set up user profiles and permissions
3. Configure email templates for your brand
4. Set up monitoring and analytics
5. Plan for user onboarding flow

Remember to test thoroughly in both development and production environments!
