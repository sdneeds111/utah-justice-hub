# Utah Justice Hub

An AI-powered legal assistance platform for Utah residents, providing instant legal guidance, forms, and case law research.

## Features

- **AI Legal Assistant**: Get instant answers to legal questions
- **Legal Forms**: Access and fill out Utah legal forms interactively
- **Case Law Search**: Search Utah Supreme Court and Court of Appeals decisions
- **Case Management**: Track your legal matters and next steps
- **User Authentication**: Secure user accounts with Supabase

## Tech Stack

- **Frontend**: Next.js 15, React 19, TypeScript
- **Styling**: Tailwind CSS, shadcn/ui components
- **Database**: Supabase (PostgreSQL)
- **AI**: OpenAI GPT-4 via AI SDK
- **Authentication**: Supabase Auth
- **Deployment**: Vercel

## Getting Started

1. **Clone the repository**
   \`\`\`bash
   git clone <repository-url>
   cd utah-justice-hub
   \`\`\`

2. **Install dependencies**
   \`\`\`bash
   npm install
   \`\`\`

3. **Set up environment variables**
   \`\`\`bash
   cp .env.local.example .env.local
   \`\`\`
   Fill in your Supabase and OpenAI API keys.

4. **Set up the database**
   Run the SQL scripts in the `scripts/` folder in your Supabase SQL editor:
   - `001_initial_schema.sql`
   - `002_rls_policies.sql`
   - `003_sample_data.sql`
   - `004_additional_sample_data.sql`
   - `005_search_functions.sql`
   - `006_create_find_relevant_cases.sql`

5. **Run the development server**
   \`\`\`bash
   npm run dev
   \`\`\`

6. **Open your browser**
   Navigate to `http://localhost:3000`

## Project Structure

\`\`\`
utah-justice-hub/
├── app/                    # Next.js app directory
│   ├── api/               # API routes
│   ├── ask-ai/            # AI assistant page
│   ├── auth/              # Authentication pages
│   ├── begin-case/        # Case creation
│   ├── case-next-steps/   # Case guidance
│   ├── caselaw/           # Case law search
│   ├── forms/             # Legal forms
│   ├── forms-resources/   # Forms listing
│   ├── login/             # Login page
│   ├── my-portal/         # User dashboard
│   └── page.tsx           # Homepage
├── components/            # Reusable components
│   ├── ui/               # shadcn/ui components
│   ├── ai-chat.tsx       # AI chat interface
│   ├── case-viewer.tsx   # Case law viewer
│   ├── footer.tsx        # Site footer
│   └── ...
├── hooks/                # Custom React hooks
├── lib/                  # Utility libraries
│   ├── database.ts       # Database operations
│   ├── supabase.ts       # Supabase client
│   └── mock-data.ts      # Mock data for development
├── scripts/              # Database setup scripts
└── public/               # Static assets
\`\`\`

## Key Features

### AI Legal Assistant
- Powered by OpenAI GPT-4
- Trained on Utah legal information
- Provides relevant forms and case law
- Contextual follow-up questions

### Legal Forms System
- Interactive form filling
- PDF generation
- Progress tracking
- AI-assisted completion

### Case Law Database
- Utah Supreme Court decisions
- Court of Appeals cases
- Full-text search
- Relevance scoring

### User Management
- Supabase authentication
- Case tracking
- Form history
- Progress saving

## Environment Variables

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anonymous key |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key |
| `OPENAI_API_KEY` | OpenAI API key for AI features |

## Deployment

The app is designed to deploy easily on Vercel:

1. Connect your GitHub repository to Vercel
2. Set environment variables in Vercel dashboard
3. Deploy automatically on push to main branch

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.
