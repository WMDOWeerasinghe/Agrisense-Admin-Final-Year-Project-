# AgriSense Admin Dashboard

[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://reactjs.org/)
[![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.io/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org/)

> A powerful, premium administrative command center for the AgriSense ecosystem. Manage crops, diseases, news, and community data with precision and ease.

---

## Overview

AgriSense Admin is a sophisticated web-based dashboard designed to empower agricultural administrators. Built with a modern tech stack and a focus on visual excellence, it serves as the backbone for the AgriSense mobile application, providing real-time data management through a shared Supabase infrastructure.

---

## Key Features

### Intelligent Dashboard
- **Real-time Analytics:** Instant overview of system-wide statistics including total news, crops, diseases, and user growth.
- **Visual Insights:** Interactive charts and activity feeds to track platform engagement.
- **Premium UI:** A clean, desktop-optimized layout featuring a dynamic sidebar and responsive design.

### Content Management (News)
- **Full CRUD Support:** Create, update, and manage agricultural news with ease.
- **Workflow Optimization:** Manage drafts, publication status, and featured content.
- **Media Integration:** Seamless image uploads handled via Supabase Storage.

### Crop & Disease Intelligence
- **Cultivation Guides:** Detailed management of planting times, spacing, and watering requirements.
- **Interactive Growing Steps:** Dynamic creation of icon-based cultivation milestones.
- **Disease Diagnostics:** Comprehensive database linking symptoms and treatments to specific crops.

### User & Community Management
- **Profile Moderation:** View and manage user roles, districts, and account statuses.
- **Contact Directory:** Maintain a curated list of support offices and hotline numbers for farmer assistance.

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Framework** | [React 18](https://reactjs.org/) |
| **Build Tool** | [Vite](https://vitejs.dev/) |
| **Backend / Auth** | [Supabase](https://supabase.io/) |
| **Database** | [PostgreSQL](https://www.postgresql.org/) |
| **Styling** | Custom CSS (Modern Aesthetic) |
| **Icons** | [React Icons](https://react-icons.github.io/react-icons/) |
| **Charts** | [Recharts](https://recharts.org/) |

---

## Project Structure

```bash
src/
├── components/          # Reusable UI components (Sidebar, Topbar, StatCard)
├── lib/                 # Core libraries and Supabase client
├── pages/               # Functional pages (Dashboard, Crops, News, etc.)
├── App.jsx              # Main routing and application logic
└── index.css            # Global design system and premium styles
```

---

## Quick Start

### Prerequisites
- Node.js (Latest LTS recommended)
- A Supabase Project

### 1. Clone & Install
```bash
git clone <repository-url>
cd agrisense-admin
npm install
```

### 2. Environment Configuration
Create a `.env` file in the root directory:
```env
VITE_SUPABASE_URL=your_project_url
VITE_SUPABASE_ANON_KEY=your_anon_key
```

### 3. Launch Development Server
```bash
npm run dev
```
Visit `http://localhost:5173` to view the dashboard.

---

## Security & Access
Access is restricted to authorized personnel. The system implements a robust three-tier validation:
1. **Authentication:** Valid Supabase credentials required.
2. **Profile Mapping:** User must exist in the `profiles` table.
3. **Role Authorization:** `role` field must be set to `admin`.

---

## Future Roadmap
- [ ] **Rich Text Editing:** Implementation of a WYSIWYG editor for news.
- [ ] **Advanced Analytics:** Deeper data visualization for regional crop health.
- [ ] **Toast Notifications:** Enhanced user feedback for all administrative actions.
- [ ] **Pagination:** Optimized loading for large-scale data management.

---

## Author
**AgriSense Development Team**
*Final Year Research Project*

---

<p align="center">
  Built for a Smarter Agricultural Future
</p>
