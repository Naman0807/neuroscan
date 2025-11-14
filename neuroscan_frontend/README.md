# NeuroScan AI - Frontend

A modern Next.js application for brain tumor detection from MRI scans, built with TypeScript and Tailwind CSS.

## 🚀 Features

- **Authentication System**: Secure JWT-based authentication with role-based access control
- **Dashboard**: Real-time analytics and scan management
- **Scan Upload**: Drag-and-drop MRI scan upload with progress tracking
- **AI Analysis**: Integration with TensorFlow/PyTorch models for tumor detection
- **Patient Management**: Comprehensive patient records and history
- **Responsive Design**: Mobile-first design with Tailwind CSS
- **Real-time Updates**: Cross-tab synchronization and live state management
- **Error Handling**: Comprehensive error boundaries and user feedback

## 🛠️ Tech Stack

- **Framework**: Next.js 14 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **State Management**: React Context API with useReducer
- **HTTP Client**: Axios with interceptors
- **Authentication**: JWT tokens with refresh mechanism
- **UI Components**: Custom components with accessibility
- **Icons**: Lucide React
- **Forms**: React Hook Form with Zod validation

## 📁 Project Structure

```
neuroscan_frontend/
├── src/
│   ├── app/                    # Next.js App Router pages
│   │   ├── (auth)/           # Authentication routes group
│   │   │   ├── login/
│   │   │   └── register/
│   │   ├── dashboard/
│   │   ├── scans/
│   │   └── layout.tsx
│   ├── components/              # Reusable UI components
│   │   ├── ui/               # Base UI components
│   │   ├── forms/             # Form components
│   │   └── layout/            # Layout components
│   ├── contexts/               # React contexts
│   │   └── AuthContext.tsx
│   ├── lib/                   # Utilities and configurations
│   │   ├── api/              # API services
│   │   ├── cookies.ts         # Cookie utilities
│   │   └── utils.ts          # Helper functions
│   ├── types/                  # TypeScript type definitions
│   │   └── index.ts
│   └── hooks/                  # Custom React hooks
├── public/                    # Static assets
├── package.json
└── tailwind.config.js
```

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ and npm
- Backend server running on http://localhost:5000

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd neuroscan_frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env.local
   ```
   
   Edit `.env.local`:
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:5000
   NEXT_PUBLIC_APP_NAME=NeuroScan AI
   ```

4. **Start development server**
   ```bash
   npm run dev
   ```

5. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 📜 Available Scripts

```bash
# Development
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
npm run type-check   # TypeScript type checking

# Testing (when implemented)
npm run test         # Run tests
npm run test:watch   # Run tests in watch mode
```

## 🔐 Authentication

The app uses JWT-based authentication with the following features:

- **Secure Cookie Storage**: Tokens stored in httpOnly cookies
- **Cross-tab Sync**: Authentication state synchronized across browser tabs
- **Session Management**: 7-day session expiration with automatic cleanup
- **Role-based Access**: Different UI for Doctors vs Laboratory Technicians
- **Token Refresh**: Automatic token refresh before expiration

### User Roles

- **Doctor**: Full access to patient records, scan reviews, and analytics
- **Laboratory Technician**: Upload scans, manage patient information

## 📊 Core Features

### Dashboard
- Real-time statistics and analytics
- Recent scans overview
- Quick actions for common tasks
- Role-based widget display

### Scan Management
- Upload MRI scans with drag-and-drop
- Real-time upload progress
- AI-powered tumor detection
- Confidence scores and results
- Scan history and filtering

### Patient Management
- Create and edit patient records
- View scan history per patient
- Search and filter patients
- Export patient data

### AI Integration
- TensorFlow/Keras model support
- PyTorch/YOLO model support
- Fallback predictions when models unavailable
- Confidence scoring and result visualization

## 🎨 UI/UX Features

- **Responsive Design**: Mobile-first approach
- **Dark Mode Support**: Easy on the eyes
- **Accessibility**: WCAG 2.1 compliant
- **Loading States**: Skeleton loaders and progress indicators
- **Error Boundaries**: Graceful error handling
- **Toast Notifications**: Non-intrusive user feedback

## 🔧 Configuration

### Environment Variables

```env
# API Configuration
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_APP_NAME=NeuroScan AI

# Feature Flags (optional)
NEXT_PUBLIC_ENABLE_ANALYTICS=true
NEXT_PUBLIC_ENABLE_DARK_MODE=true
```

### Tailwind Configuration

The app uses Tailwind CSS with custom configuration:
- Extended color palette for medical theme
- Custom animations and transitions
- Responsive breakpoints
- Dark mode support

## 🧪 Development

### Code Style

- **TypeScript**: Strict type checking enabled
- **ESLint**: Airbnb style guide with custom rules
- **Prettier**: Consistent code formatting
- **Husky**: Pre-commit hooks for code quality

### Component Patterns

```typescript
// Example component structure
interface ComponentProps {
  title: string;
  onAction: () => void;
}

export default function Component({ title, onAction }: ComponentProps) {
  const [isLoading, setIsLoading] = useState(false);
  
  return (
    <div className="p-4 bg-white rounded-lg shadow">
      {/* Component JSX */}
    </div>
  );
}
```

### API Integration

```typescript
// Example API usage
import { authService } from '@/lib/api';

const handleLogin = async (credentials: LoginCredentials) => {
  try {
    const response = await authService.login(credentials);
    if (response.success) {
      // Handle successful login
      router.push('/dashboard');
    }
  } catch (error) {
    // Handle error
  }
};
```

## 🚀 Deployment

### Production Build

```bash
# Build the application
npm run build

# Start production server
npm run start
```

### Environment Setup

1. **Development**: Uses local backend at localhost:5000
2. **Staging**: Uses staging API endpoint
3. **Production**: Uses production API with HTTPS

### Docker Deployment

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

## 🔍 Debugging

### Common Issues

1. **Authentication not persisting**
   - Check browser cookie settings
   - Verify API_URL is correct
   - Check browser console for errors

2. **Upload failures**
   - Verify file size limits (max 100MB)
   - Check supported formats (jpg, png, dicom)
   - Ensure backend is running

3. **Build errors**
   - Run `npm run type-check` for TypeScript errors
   - Check `npm run lint` for style issues
   - Verify all environment variables are set

### Debug Mode

Enable debug logging by setting:
```env
NEXT_PUBLIC_DEBUG=true
```

## 📚 API Documentation

The frontend integrates with the following API endpoints:

### Authentication
- `POST /auth/login` - User login
- `POST /auth/register` - User registration
- `POST /auth/logout` - User logout
- `GET /auth/me` - Get current user

### Scans
- `POST /analyze` - Upload and analyze scan
- `GET /scans` - Get user scans
- `GET /scans/{id}` - Get specific scan
- `GET /scans/{id}/download` - Download scan file

### Patients
- `GET /patients` - Get patients
- `POST /patients` - Create patient
- `PUT /patients/{id}` - Update patient
- `DELETE /patients/{id}` - Delete patient

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

### Development Guidelines

- Follow the existing code style
- Add TypeScript types for new features
- Include tests for new functionality
- Update documentation for API changes
- Ensure mobile responsiveness

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Check the [Wiki](../../wiki) for documentation
- Review existing issues for solutions

## 🔄 Version History

- **v1.0.0** - Initial release with core functionality
- **v1.1.0** - Added cross-tab authentication sync
- **v1.2.0** - Enhanced AI model integration
- **v1.3.0** - Improved mobile responsiveness

---

Built with ❤️ for medical professionals and researchers.