# Overview

This is a full-stack fitness tracking application built with React, TypeScript, Express, and Drizzle ORM. The app allows users to log workouts, view progress analytics, and manage their fitness journey through an intuitive dashboard interface. It features a modern UI built with Radix UI components and Tailwind CSS, following the shadcn/ui design system.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack React Query for server state and caching
- **UI Framework**: Radix UI primitives with shadcn/ui components
- **Styling**: Tailwind CSS with CSS variables for theming
- **Form Handling**: React Hook Form with Zod validation
- **Build Tool**: Vite with custom configuration for development and production

## Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **API Pattern**: RESTful API design with structured error handling
- **Middleware**: Custom logging middleware for API requests
- **Development**: Hot module replacement via Vite integration
- **Static Assets**: Served through Express in production, Vite dev server in development

## Data Layer
- **ORM**: Drizzle ORM for type-safe database operations
- **Database**: PostgreSQL with Neon serverless driver
- **Schema**: Centralized schema definition in shared directory
- **Migrations**: Drizzle Kit for database schema management
- **Storage Interface**: Abstract storage interface with in-memory implementation for development

## Component Architecture
- **Design System**: Consistent component library based on shadcn/ui
- **Layout**: Responsive design with sidebar navigation for desktop and mobile navigation
- **Forms**: Reusable form components with validation
- **Charts**: Progress visualization components
- **Calendar**: Custom workout calendar implementation

## Data Models
- **Users**: Authentication and profile management
- **Exercises**: Predefined exercise database with categories
- **Workouts**: User workout logs with metrics like duration, intensity, distance
- **Categories**: Exercise categorization (cardio, strength, yoga)

# External Dependencies

## Database & ORM
- **Neon Database**: Serverless PostgreSQL hosting
- **Drizzle ORM**: Type-safe database operations and migrations
- **connect-pg-simple**: PostgreSQL session store

## Frontend Libraries
- **TanStack React Query**: Server state management and caching
- **Radix UI**: Accessible component primitives
- **React Hook Form**: Form handling and validation
- **Zod**: Runtime type validation
- **Tailwind CSS**: Utility-first CSS framework
- **Lucide React**: Icon library

## Development Tools
- **Vite**: Build tool and development server
- **TypeScript**: Static type checking
- **ESLint**: Code linting
- **PostCSS**: CSS processing with Tailwind

## Build & Deployment
- **esbuild**: Server-side bundling for production
- **Replit**: Development environment integration