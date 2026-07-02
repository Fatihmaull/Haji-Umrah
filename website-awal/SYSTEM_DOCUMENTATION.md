
# SYSTEM DOCUMENTATION
## PT Nur Wisata Haramain (NWH) Platform

---

## Table of Contents
1. [Project Overview](#1-project-overview)
2. [Architecture & Tech Stack](#2-architecture--tech-stack)
3. [Project Structure](#3-project-structure)
4. [Database Schema](#4-database-schema)
5. [Entity Relationship Diagram](#5-entity-relationship-diagram)
6. [Authentication & Authorization](#6-authentication--authorization)
7. [Pages & Routes](#7-pages--routes)
8. [Features & Functionality](#8-features--functionality)
9. [API Endpoints](#9-api-endpoints)
10. [Components Structure](#10-components-structure)
11. [Data Flow & Services](#11-data-flow--services)
12. [Admin Flow](#12-admin-flow)
13. [Styling & Design System](#13-styling--design-system)
14. [Files Created](#14-files-created)
15. [Dependencies & Packages](#15-dependencies--packages)
16. [Environment Variables](#16-environment-variables)
17. [Setup & Installation](#17-setup--installation)
18. [Development Guidelines](#18-development-guidelines)
19. [Next Steps & Todo](#19-next-steps--todo)
20. [Notes & Important Info](#20-notes--important-info)

---

## 1. PROJECT OVERVIEW
PT Nur Wisata Haramain (NWH) is a comprehensive B2B2C travel and management platform dedicated to Umrah and Hajj operations. The system is designed to streamline agent management, jamaah (pilgrim) tracking, financial calculations, and journey monitoring.

**Development Status:** Active Development (Phase 2 - Admin Scaling & Agent Dashboards)

---

## 2. ARCHITECTURE & TECH STACK
*   **Frontend**: React 18.3.1, React Router 7.x, TailwindCSS 3.4.17, shadcn/ui (Radix Primitives).
*   **Backend**: Express.js (API Layer), PocketBase 0.25.x (Auth/DB/Storage).
*   **Database**: PocketBase (embedded SQLite).
*   **Build Tools**: Vite 7.x (with `@vitejs/plugin-react`).

---

## 3. PROJECT STRUCTURE
