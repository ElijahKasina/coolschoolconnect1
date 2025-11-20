# CoolSchoolClassroom

## Overview

CoolSchoolClassroom is a kid-friendly educational platform inspired by Google Classroom, ClassDojo, and Notion. It enables teachers to create virtual classrooms where students can join, share messages, post YouTube videos, and engage in educational discussions. The application emphasizes a playful, colorful design with clear navigation suitable for young users while maintaining professional functionality.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework**: React with TypeScript using Vite as the build tool and development server.

**Routing**: Wouter for client-side routing, providing a lightweight alternative to React Router.

**State Management**: TanStack Query (React Query) for server state management, caching, and data synchronization. No global client state management library is used, keeping state local to components.

**UI Components**: Shadcn UI component library built on Radix UI primitives with Tailwind CSS for styling. Components follow the "new-york" style variant with custom theming for educational aesthetics.

**Design System**: 
- Custom color scheme with CSS variables for theming
- Typography using Poppins (headings) and Inter (body text) for friendly, readable appearance
- Spacing system based on Tailwind units (3, 4, 6, 8, 12, 16)
- Playful animations and hover effects ("hover-elevate", "active-elevate-2")
- Rounded corners (rounded-xl, rounded-2xl) for softer appearance

**Form Handling**: React Hook Form with Zod validation resolvers for type-safe form validation.

### Backend Architecture

**Runtime**: Node.js with Express.js server framework using TypeScript and ES modules.

**API Design**: RESTful API with endpoints for authentication, class management, and post creation. All routes require authentication except the landing page.

**Session Management**: Express sessions stored in PostgreSQL using connect-pg-simple, with 7-day session TTL.

**Authentication**: Replit Auth using OpenID Connect (OIDC) via Passport.js strategy. User information is automatically synced from Replit profile data.

**Data Layer**: 
- Drizzle ORM for type-safe database queries
- Repository pattern via `IStorage` interface with `DatabaseStorage` implementation
- Separation of concerns between route handlers and data access

### Database Architecture

**Provider**: Neon serverless PostgreSQL with WebSocket connections for optimal Replit integration.

**Schema Design**:
- `users`: Stores user profiles synced from Replit Auth (id, email, firstName, lastName, profileImageUrl)
- `classes`: Teacher-created classrooms with unique 6-character codes for joining
- `classMemberships`: Junction table linking users to classes
- `posts`: Messages/content shared within classes, supports text and YouTube URLs
- `sessions`: Express session storage for Replit Auth

**Relationships**:
- Users can teach multiple classes (one-to-many)
- Users can join multiple classes as members (many-to-many via classMemberships)
- Posts belong to both a class and a user (many-to-one relationships)
- Drizzle relations configured for easy query joins

**Data Validation**: Zod schemas defined in shared folder, exported from Drizzle schema for consistent validation across client and server.

### Code Organization

**Monorepo Structure**:
- `/client`: React frontend application
- `/server`: Express backend application
- `/shared`: Shared TypeScript types and Zod schemas
- Path aliases configured (@/, @shared/) for clean imports

**Build Process**:
- Frontend: Vite builds to `dist/public`
- Backend: esbuild bundles server code to `dist/index.js`
- Development: tsx for TypeScript execution with hot reload
- Production: Compiled JavaScript execution

## External Dependencies

### Authentication Service
- **Replit Auth (OIDC)**: Primary authentication provider using OpenID Connect protocol via `replit.com/oidc` endpoint. Handles user identity, profile data, and session management.

### Database
- **Neon Serverless PostgreSQL**: Cloud PostgreSQL database with WebSocket connection support. Requires `DATABASE_URL` environment variable. Uses connection pooling via `@neondatabase/serverless` package.

### Development Tools
- **Replit-specific plugins**: 
  - `@replit/vite-plugin-runtime-error-modal`: Error overlay for development
  - `@replit/vite-plugin-cartographer`: Development tooling integration
  - `@replit/vite-plugin-dev-banner`: Development environment indicator

### UI Component Libraries
- **Radix UI**: Headless component primitives for accessibility (Dialog, Dropdown, Popover, Toast, etc.)
- **Shadcn UI**: Pre-styled components built on Radix UI
- **Lucide React**: Icon library for consistent iconography

### Third-Party Content
- **YouTube**: Embedded video support via iframe embeds. URL parsing and validation utilities extract video IDs from various YouTube URL formats.

### Utility Libraries
- **date-fns**: Date formatting and relative time display
- **class-variance-authority & clsx**: Dynamic className generation
- **zod**: Runtime type validation and schema definition
- **nanoid**: Unique identifier generation for class codes