# Clear Lakes Photo Storage

A photo storage app with role-based access control built with Nuxt 3, TypeScript, and Supabase.

**Live Demo**: https://clearlakephotos.vercel.app

---

## Features

- **Authentication** - Register, login, email confirmation
- **Photo Upload** - Upload images with optional captions
- **Role System** - Basic users see own photos, admins see all
- **User Management** - Admins can add users, ban/unban, promote/demote
- **Server-Side Safety** - All Supabase operations via Nuxt server APIs

---

## Pages

| Page | Description |
|------|-------------|
| `/` | Photo gallery |
| `/upload` | Upload new photos |
| `/admin` | User management (admin only) |

---

## Test Credentials

**Admin Account:**
- Email: `pulluri.sa@northeastern.edu`
- Password: `admin@123`

**Or register a new account** at `/register`

---

## How to Test

1. Visit https://clearlakephotos.vercel.app
2. Login or register a new account
3. Upload a photo from the Upload page
4. View your photos in the Gallery
5. (Admin only) Go to Admin page to manage users

---

## Tech Stack

Nuxt 3  TypeScript  Supabase  Tailwind CSS  Vercel
