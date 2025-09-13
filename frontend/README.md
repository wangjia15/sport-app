# Sport App Frontend

Next.js 14 application with TypeScript and Tailwind CSS for the sport tracking frontend.

## Tech Stack

- Next.js 14 with App Router
- TypeScript 5
- Tailwind CSS 3
- shadcn/ui components
- Zustand for state management
- React Hook Form with Zod validation

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Development Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Run development server:**
   ```bash
   npm run dev
   ```

3. **Build for production:**
   ```bash
   npm run build
   npm start
   ```

4. **Lint and type check:**
   ```bash
   npm run lint
   npm run type-check
   ```

### Environment Variables

Create a `.env.local` file:

```
NEXT_PUBLIC_API_URL=http://localhost:8080/api
```

## Features

### Planned Features
- **User Authentication** - Registration, login, password reset
- **Exercise Tracking** - Log workouts, view history, GPS tracking
- **Health Metrics** - Monitor weight, heart rate, sleep, etc.
- **Data Visualization** - Charts and graphs for progress tracking
- **PWA Support** - Offline functionality and mobile app experience

### Current Implementation
- ✅ Project setup with Next.js 14
- ✅ TypeScript configuration
- ✅ Tailwind CSS with shadcn/ui
- ✅ Zustand store for authentication
- ✅ Basic routing structure
- ✅ Responsive landing page

## Project Structure

```
frontend/
├── app/                # Next.js App Router
│   ├── layout.tsx     # Root layout
│   ├── page.tsx       # Homepage
│   └── globals.css    # Global styles
├── components/         # Reusable components
│   ├── ui/            # shadcn/ui components
│   ├── forms/         # Form components
│   └── charts/        # Data visualization
├── lib/               # Utilities and helpers
├── hooks/             # Custom React hooks
├── store/             # Zustand stores
├── types/             # TypeScript definitions
└── public/            # Static assets
```

## Styling

- **Tailwind CSS** - Utility-first CSS framework
- **CSS Variables** - Theme customization support
- **Dark Mode** - Built-in dark mode support
- **shadcn/ui** - High-quality, accessible components

## State Management

Using Zustand for:
- Authentication state
- User preferences
- Application data
- Form state (where needed)

## API Integration

- Configured to proxy requests to backend at `/api/*`
- Environment-based API URL configuration
- JWT token handling in Zustand store

## Development

### Adding Components

Use shadcn/ui CLI to add components:

```bash
npx shadcn-ui@latest add button
npx shadcn-ui@latest add form
```

### Styling Guidelines

- Use Tailwind CSS classes
- Follow mobile-first responsive design
- Use CSS variables for theme colors
- Maintain consistent spacing and typography

### TypeScript

- Strict mode enabled
- Path mapping configured for clean imports
- Type definitions in `/types` directory

## Building for Production

The app is configured for standalone output, optimized for Docker deployment:

```bash
npm run build
```

Built files will be in `.next/` directory, ready for containerization.