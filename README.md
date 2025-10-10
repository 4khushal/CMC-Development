# Carlsbad Manufacturing CRM

A production-ready CRM system for Carlsbad Manufacturing with optimized performance and modern React patterns.

## 🚀 Features

- **Dashboard** - Real-time analytics and quick actions
- **Lead Management** - Track and convert leads
- **Account Management** - Customer and prospect management
- **Opportunity Tracking** - Sales pipeline management
- **Quote Generation** - Create and manage quotes
- **Acumatica Integration** - ERP system integration
- **Salesforce Integration** - CRM synchronization

## ⚡ Performance Optimizations

- **React Query** - Intelligent caching and background refetching
- **Memoized Components** - Reduced unnecessary re-renders
- **Lazy Loading** - Heavy components load only when needed
- **Optimized APIs** - Efficient database queries and data fetching
- **Error Boundaries** - Graceful error handling and recovery

## 🛠️ Tech Stack

- **Frontend**: Next.js 14, React 18, TypeScript
- **UI**: Tailwind CSS, Radix UI components
- **State Management**: React Query (TanStack Query)
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth
- **Integration**: Acumatica ERP, Salesforce CRM

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn
- Git

### Installation

1. Clone the repository
```bash
git clone https://github.com/YOUR_USERNAME/carlsbad-crm.git
cd carlsbad-crm
```

2. Install dependencies
```bash
npm install
```

3. Set up environment variables
```bash
cp .env.example .env.local
# Edit .env.local with your configuration
```

4. Run the development server
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser

## 📁 Project Structure

```
├── app/                    # Next.js app directory
│   ├── api/               # API routes
│   ├── accounts/          # Account management pages
│   ├── leads/             # Lead management pages
│   ├── opportunities/     # Opportunity tracking pages
│   └── quotes/            # Quote management pages
├── components/            # Reusable React components
│   ├── ui/               # Base UI components
│   └── ...               # Feature-specific components
├── lib/                   # Utility libraries
│   ├── hooks/            # Custom React hooks
│   ├── acumatica.ts      # Acumatica integration
│   ├── supabase.ts       # Supabase client
│   └── ...               # Other utilities
└── prisma/               # Database schema and migrations
```

## 🔧 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run typecheck` - Run TypeScript type checking

## 🚀 Performance Features

### React Query Integration
- Automatic caching and background updates
- Optimistic updates for better UX
- Error handling and retry logic

### Component Optimization
- Memoized components to prevent unnecessary re-renders
- Lazy loading for heavy components
- Efficient state management

### API Optimization
- Optimized database queries
- Parallel data fetching
- Reduced API calls through intelligent caching

## 🔗 Integrations

### Acumatica ERP
- Customer synchronization
- Quote creation and management
- Inventory management
- Order processing

### Salesforce CRM
- Lead synchronization
- Account management
- Opportunity tracking
- Custom field mapping

## 📊 Dashboard Features

- Real-time analytics
- Lead conversion tracking
- Sales pipeline visualization
- Quick action buttons
- Performance metrics

## 🛡️ Error Handling

- Comprehensive error boundaries
- User-friendly error messages
- Automatic error recovery
- Development error details

## 📝 License

This project is proprietary software for Carlsbad Manufacturing.

## 🤝 Contributing

This is an internal project. Please contact the development team for contribution guidelines.

## 📞 Support

For technical support or questions, please contact the development team.