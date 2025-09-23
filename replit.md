# Overview

This is a full-stack web application for QR code and barcode scanning/generation built with React, Express, and TypeScript. The application provides a modern Progressive Web App (PWA) experience with offline capabilities, allowing users to scan QR codes and barcodes using their device camera, generate QR codes from text or URLs, and maintain a history of all scanning and generation activities.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript using Vite as the build tool
- **UI Components**: shadcn/ui component library built on Radix UI primitives for accessible, customizable components
- **Styling**: Tailwind CSS with CSS variables for theming, supporting both light and dark modes
- **State Management**: TanStack Query (React Query) for server state management and caching
- **Routing**: Wouter for lightweight client-side routing
- **Camera Integration**: html5-qrcode library for QR/barcode scanning functionality
- **QR Generation**: qrcode library for generating QR codes on canvas elements
- **Progressive Web App**: Service worker implementation with caching strategies and offline support

## Backend Architecture
- **Framework**: Express.js with TypeScript
- **Database ORM**: Drizzle ORM with PostgreSQL as the database
- **API Design**: RESTful API with proper HTTP status codes and error handling
- **Data Validation**: Zod schemas for runtime type validation and API request/response validation
- **Session Management**: Session-based storage using connect-pg-simple for PostgreSQL session store
- **Development Tools**: Vite integration for hot module replacement in development

## Data Storage Solutions
- **Primary Database**: PostgreSQL with Neon serverless database for scalability
- **Schema Design**: Two main entities - scans and generations tables with timestamps and content tracking
- **Local Storage**: Browser localStorage as fallback for offline functionality with 50-item limit
- **Session Storage**: PostgreSQL-backed sessions for user state management

## Key Features Implementation
- **Camera Scanner**: Live camera feed with overlay for QR/barcode detection
- **QR Generator**: Canvas-based QR code generation with download capabilities
- **History Management**: Unified history view combining scans and generations with search and filtering
- **Theme System**: Context-based theme provider with system preference detection
- **Mobile-First Design**: Responsive design with bottom navigation for mobile devices
- **Offline Support**: Service worker with cache-first strategies for core functionality

## Development Environment
- **Build System**: Vite with TypeScript compilation and hot reload
- **Code Quality**: Strict TypeScript configuration with proper module resolution
- **Asset Management**: Static asset serving with proper MIME types and caching headers
- **Error Handling**: Comprehensive error boundaries and API error responses
- **Logging**: Request/response logging with performance metrics

# External Dependencies

## Core Runtime Dependencies
- **@neondatabase/serverless**: Neon PostgreSQL serverless database driver
- **drizzle-orm**: Type-safe database ORM with automatic migrations
- **express**: Web application framework for Node.js backend
- **@tanstack/react-query**: Server state management and caching library
- **html5-qrcode**: Camera-based QR code and barcode scanning library
- **qrcode**: QR code generation library for canvas rendering

## UI and Styling
- **@radix-ui/react-***: Collection of low-level UI primitives for accessibility
- **tailwindcss**: Utility-first CSS framework with design system
- **class-variance-authority**: Type-safe variant API for component styling
- **lucide-react**: Icon library with consistent design language

## Development and Build Tools
- **vite**: Fast build tool with hot module replacement
- **typescript**: Type checking and compilation
- **@replit/vite-plugin-***: Replit-specific development plugins for debugging and deployment
- **drizzle-kit**: Database migration and schema management tools

## Validation and Type Safety
- **zod**: Runtime type validation and schema definition
- **drizzle-zod**: Integration between Drizzle ORM and Zod validation

## Session and Storage
- **connect-pg-simple**: PostgreSQL session store for Express sessions
- **nanoid**: Secure URL-friendly unique ID generator