# CloudVault - Telegram Cloud Storage Platform

## Overview

CloudVault is a cloud storage platform that leverages Telegram's infrastructure to provide unlimited file storage. Users can upload photos, videos, and documents which are stored in a Telegram channel, with metadata tracked in a PostgreSQL database. The application features a Google Photos-inspired gallery interface for browsing and managing uploaded files.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework**: React with TypeScript, using Vite as the build tool and development server.

**UI Framework**: shadcn/ui component library built on Radix UI primitives, styled with Tailwind CSS. The design system uses the "new-york" style variant with a neutral color scheme and CSS variables for theming.

**Routing**: wouter for lightweight client-side routing with two main routes:
- Landing page (pre-authentication) - marketing page with hero section and features
- Home page (authenticated) - main application with file gallery and upload functionality

**State Management**: 
- TanStack Query (React Query) for server state management, API calls, and caching
- React hooks for local component state

**Design Philosophy**: Media-centric, gallery-first design inspired by Google Photos. Uses Inter font family, consistent Tailwind spacing units (2, 4, 6, 8, 12, 16, 20, 24), and a comprehensive design system defined in `design_guidelines.md`.

### Backend Architecture

**Runtime**: Node.js with Express framework

**Language**: TypeScript with ES modules

**API Structure**: RESTful API with the following endpoints:
- `GET /api/auth/user` - Get current authenticated user
- `GET /api/files` - List all files for authenticated user
- `POST /api/files/upload` - Upload file to Telegram and save metadata
- `DELETE /api/files/:id` - Delete file from storage

**File Upload Flow**:
1. Client uploads file via multipart/form-data (handled by multer middleware)
2. Server sends file to Telegram Bot API
3. Telegram returns file_id and message_id
4. Metadata stored in PostgreSQL database
5. Client can retrieve files using Telegram file_id

**Authentication**: Replit Auth using OpenID Connect (OIDC) with passport.js strategy. Session management uses connect-pg-simple for PostgreSQL-backed sessions with 7-day TTL.

**Development vs Production**:
- Development: Vite dev server with HMR, runtime error overlay
- Production: Static file serving from pre-built dist directory

### Data Storage

**Database**: PostgreSQL via Neon serverless driver with WebSocket connections

**ORM**: Drizzle ORM for type-safe database operations

**Schema Design**:
- `sessions` table - Express session storage (required for authentication)
- `users` table - User profiles synced from Replit Auth (id, email, firstName, lastName, profileImageUrl)
- `files` table - File metadata with references to Telegram storage (userId, fileName, fileType, fileSize, telegramFileId, telegramMessageId, thumbnailUrl)

**Relationships**: Files belong to users with cascade delete - when a user is deleted, all their files are removed.

### Authentication & Authorization

**Provider**: Replit Auth (OpenID Connect)

**Session Management**: 
- PostgreSQL-backed sessions via connect-pg-simple
- HTTP-only secure cookies with 7-day expiration
- Session secret from environment variable

**Authorization Pattern**: `isAuthenticated` middleware checks for valid session before allowing access to protected routes. All file operations require authentication and are scoped to the authenticated user.

**User Sync**: On successful authentication, user profile data is upserted into the database to maintain local user records.

## External Dependencies

### Third-Party Services

**Telegram Bot API**: Core storage mechanism
- Used to upload and retrieve files (up to 2GB per file)
- Requires `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID` environment variables
- Files sent to a Telegram channel are stored on Telegram's infrastructure
- Returns `file_id` for retrieval and `message_id` for tracking

**Replit Auth**: Authentication provider
- OIDC-based authentication
- Requires `REPL_ID`, `ISSUER_URL`, and `SESSION_SECRET` environment variables
- Provides user profile data (email, name, profile image)

### Database

**Neon PostgreSQL**: Serverless PostgreSQL database
- Requires `DATABASE_URL` environment variable
- Uses WebSocket connections via @neondatabase/serverless driver
- Connection pooling enabled via Neon's Pool implementation

### Key npm Packages

**UI & Styling**:
- @radix-ui/* - Unstyled, accessible UI primitives
- tailwindcss - Utility-first CSS framework
- class-variance-authority - Component variant management
- lucide-react - Icon library

**API & State Management**:
- @tanstack/react-query - Server state management
- express - HTTP server framework
- multer - Multipart form data handling for file uploads

**Authentication**:
- openid-client - OIDC client with passport strategy
- express-session - Session middleware
- connect-pg-simple - PostgreSQL session store

**Telegram Integration**:
- node-telegram-bot-api - Telegram Bot API wrapper

**Database**:
- drizzle-orm - TypeScript ORM
- @neondatabase/serverless - Neon PostgreSQL driver
- drizzle-zod - Schema validation

**Development Tools**:
- vite - Build tool and dev server
- tsx - TypeScript execution for development
- esbuild - Production bundler for server code