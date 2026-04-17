# Agrisense Admin System

Agrisense Admin System is a React + Vite web dashboard built for managing agriculture-related data for the Agrisense mobile application. This admin panel connects to the same Supabase backend used by the mobile app and allows admins to manage news, crops, diseases, contacts, and user profiles.

## Features

### Admin Authentication

* Secure admin login with Supabase Authentication
* Protected routes for admin-only access
* Role-based access using the `profiles` table

### Dashboard

* Live statistics loaded from Supabase
* Overview of total news, crops, diseases, and users
* Desktop-style admin layout with sidebar and topbar

### News Management

* Add, edit, delete news
* Draft / published workflow
* Search and filter by status
* Image upload with Supabase Storage

### Crop Management

* Add and edit crop guides
* Upload crop image
* Store cultivation guide details such as:

  * planting time
  * spacing
  * watering
* Add dynamic growing steps with:

  * icon
  * title
  * description
* Add crop-specific diseases with:

  * disease name
  * severity
  * symptoms
  * treatment

### Disease Management

* Add, edit, and delete disease records
* Link diseases to crops
* Store severity, symptoms, and treatment
* Image upload support
* Search and filter by severity

### Contacts Management

* Add, edit, and delete important contact records
* Manage support offices, hotline numbers, and district-based contacts

### Users Management

* View and manage profile records
* Edit user role, district, and status
* Search and filter users

## Tech Stack

* **Frontend:** React, Vite, React Router
* **Backend:** Supabase
* **Database:** PostgreSQL (via Supabase)
* **Storage:** Supabase Storage
* **Styling:** Custom CSS
* **Icons:** React Icons

## Project Structure

```bash
src/
  components/
    Layout.jsx
    Sidebar.jsx
    Topbar.jsx
    StatCard.jsx
    TableCard.jsx
    ProtectedRoute.jsx
  lib/
    supabase.js
  pages/
    LoginPage.jsx
    DashboardPage.jsx
    NewsPage.jsx
    CropsPage.jsx
    DiseasesPage.jsx
    ContactsPage.jsx
    UsersPage.jsx
  App.jsx
  main.jsx
  index.css
```

## Supabase Setup

Create a `.env` file in the project root:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

## Installation

```bash
npm install
npm install react-router-dom @supabase/supabase-js react-icons
```

## Run the Project

```bash
npm run dev
```

The app will start locally at:

```bash
http://localhost:5173/
```

## Database Tables Used

Main tables used in this project:

* `profiles`
* `news`
* `crops`
* `crop_growing_steps`
* `crop_diseases`
* `diseases`
* `contacts`

## Admin Login Logic

The system checks:

1. user is authenticated with Supabase
2. matching row exists in `profiles`
3. `role = 'admin'`

Only then the user can access the admin dashboard.

## Storage Buckets Used

* `news-images`
* `crop-images`
* `disease-images`

## Purpose of the System

This admin system was developed to support the Agrisense mobile application by providing a centralized dashboard for maintaining agricultural content and user-related data. It helps ensure that updates added by administrators are reflected in the mobile app through the shared Supabase backend.

## Future Improvements

* Rich text editor for news content
* Toast notifications
* Better activity tracking
* Charts and analytics widgets
* Pagination for large datasets
* User creation flow from admin panel
* Preview pages for crop and disease guides

## Author

Final Year Project - Agrisense Admin System
