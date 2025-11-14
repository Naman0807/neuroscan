# NeuroScan AI - Agent Guidelines

## Build Commands
```bash
cd neuroscan_frontend
npm run dev                    # Start development server (port 3000)
npm run build                  # Build for production
npm run start                  # Start production server
npm run lint                   # Run ESLint
npx tsc --noEmit             # TypeScript type check
```

## Test Commands
```bash
# Test single component (example)
npm run test -- --testPathPattern=Dashboard.test.tsx

# Test authentication flow
npm run test -- --testNamePattern="auth"

# Run tests with coverage
npm run test -- --coverage
```

## Code Style Guidelines

### Import Order
1. React imports (`import { useState } from "react"`)
2. Next.js imports (`import { useRouter } from "next/navigation"`)
3. Third-party libraries (`import axios from "axios"`)
4. Local modules (`import { useAuth } from "@/contexts/AuthContext"`)

### Component Structure
```typescript
// ✅ Correct
interface ComponentProps {
  title: string;
  onAction: () => void;
}

export default function Component({ title, onAction }: ComponentProps) {
  const [state, setState] = useState<Type>(initialValue);
  
  return (
    <div className="glass-card">
      {/* JSX */}
    </div>
  );
}
```

### Naming Conventions
- **Components**: PascalCase (`FuturisticButton.tsx`)
- **Files**: kebab-case (`scan-upload-page.tsx`)
- **Variables**: camelCase (`patientData`, `isLoading`)
- **Constants**: UPPER_SNAKE_CASE (`API_BASE_URL`)
- **Types**: PascalCase (`DashboardStats`, `ScanResult`)

### Error Handling
```typescript
// ✅ Correct pattern
try {
  const response = await apiCall();
  if (response.success) {
    setData(response.data);
  } else {
    setError(response.error || "Operation failed");
  }
} catch (error) {
  setError(error.message || "An unexpected error occurred");
} finally {
  setLoading(false);
}
```

### TypeScript Rules
- Always type props and state
- Use interfaces for object shapes
- Prefer `const` over `let`
- Use proper generic types
- Enable strict mode in tsconfig.json

### Styling Guidelines
- Use Tailwind classes only
- Prefer utility classes over custom CSS
- Use glass-card for main containers
- Use semantic color classes (text-primary-600)
- Apply responsive design mobile-first

### File Organization
```
src/
├── app/                    # Next.js App Router pages
├── components/
│   ├── ui/               # Reusable UI components
│   ├── layout/            # Layout components
│   └── forms/             # Form components
├── contexts/               # React contexts
├── lib/                   # Utilities and API
├── types/                 # TypeScript definitions
└── hooks/                 # Custom React hooks
```

### Security Guidelines
- Never commit secrets or API keys
- Validate all user inputs
- Use proper authentication checks
- Sanitize data before API calls
- Implement proper error boundaries

### Performance Guidelines
- Use React.memo for expensive components
- Implement proper loading states
- Optimize images and assets
- Use code splitting for large components
- Implement proper caching strategies