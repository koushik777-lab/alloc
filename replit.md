# Smart Internship Allocation System

## Overview

This is a full-stack web application that implements a Smart Internship Allocation System using AI-powered matching. The system connects students with industry internship opportunities through intelligent algorithms that analyze skills, requirements, and compatibility. It features role-based dashboards for students, industry partners, and administrators, with Google's Gemini AI providing smart matching and resume analysis capabilities.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **UI Library**: Shadcn/ui components built on Radix UI primitives
- **Styling**: Tailwind CSS with CSS variables for theming
- **Routing**: Wouter for client-side routing
- **State Management**: TanStack Query for server state, React Context for authentication
- **Forms**: React Hook Form with Zod validation

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Authentication**: Passport.js with local strategy using session-based auth
- **Session Storage**: PostgreSQL-compatible session store
- **File Uploads**: Multer middleware for resume uploads
- **API Design**: RESTful endpoints with role-based access control

### Database Design
- **ORM**: Drizzle ORM with PostgreSQL
- **Schema**: Five main entities - users, students, industries, internships, applications, and ATS reports
- **User Roles**: Three distinct roles (student, industry, admin) with separate profile tables
- **Relationships**: Foreign key relationships linking users to profiles and tracking application flows

### AI Integration
- **Provider**: Google Gemini AI (v2.5-pro model)
- **Features**: 
  - Student-internship compatibility scoring
  - Resume parsing and skill extraction
  - ATS (Applicant Tracking System) analysis
  - Structured JSON responses with detailed matching insights

### Authentication & Authorization
- **Strategy**: Session-based authentication with secure password hashing using scrypt
- **Session Management**: PostgreSQL session store with configurable expiration
- **Role-based Access**: Protected routes and API endpoints based on user roles
- **Security**: CSRF protection, secure session configuration, and input validation

### File Management
- **Resume Storage**: Local file system with size and type validation
- **Supported Formats**: PDF and Word documents (DOC/DOCX)
- **Processing**: AI-powered skill extraction from uploaded resumes

## External Dependencies

### Core Infrastructure
- **Database**: PostgreSQL via Neon Database serverless driver
- **AI Service**: Google Gemini API for intelligent matching and analysis
- **Session Store**: PostgreSQL-compatible session storage

### Development Tools
- **Build System**: Vite with React plugin and TypeScript support
- **Database Management**: Drizzle Kit for migrations and schema management
- **Development Environment**: Replit-specific plugins for debugging and development banner

### UI Components
- **Design System**: Radix UI primitives for accessible component foundation
- **Icons**: Lucide React for consistent iconography
- **Styling**: Tailwind CSS with PostCSS processing

### Validation & Forms
- **Schema Validation**: Zod for runtime type checking and form validation
- **Form Management**: React Hook Form with Zod resolvers for seamless integration