# Velvetta CMS Admin Dashboard

Premium dark-themed admin dashboard for managing the Velvetta talent platform.

## Features

- 🔐 **JWT Authentication** - Secure admin login with role-based access
- 📊 **Dashboard** - Overview with statistics and quick actions
- 👥 **User Management** - View and manage user accounts, update VVIP status
- 📦 **Product Management** - Full CRUD for products with image upload
- ⭐ **Talent Management** - Full CRUD for talents with multiple image uploads
- 📝 **Blog Management** - Full CRUD for blog posts with WYSIWYG content
- ⚙️ **Home Configuration** - Configure featured talents and carousel images

## Tech Stack

- Vue 3 (Composition API)
- Vuetify 3
- Vue Router 4
- Pinia (State Management)
- Axios (HTTP Client)

## Setup

1. **Install dependencies:**
```bash
cd adminCms
npm install
```

2. **Configure API URL:**
Create a `.env` file:
```
VITE_API_URL=http://localhost:3000/api
```

3. **Start development server:**
```bash
npm run dev
```

The CMS will be available at `http://localhost:5174`

## Default Admin Credentials

- **Email:** `admin@velvetta.com`
- **Password:** `admin123`

⚠️ **Change the admin password immediately after first login!**

## Project Structure

```
adminCms/
├── src/
│   ├── components/      # Reusable components
│   ├── layouts/         # Layout components
│   ├── router/          # Vue Router configuration
│   ├── services/        # API service layer
│   ├── stores/          # Pinia stores
│   ├── styles/          # Global styles
│   ├── utils/           # Utility functions
│   ├── views/           # Page components
│   ├── App.vue          # Root component
│   └── main.js          # Entry point
├── index.html
├── package.json
└── vite.config.js
```

## Authentication Flow

1. User visits `/admin` → Redirected to `/admin/login`
2. User enters admin credentials
3. On successful login, JWT token is stored in localStorage
4. User is redirected to `/admin/dashboard`
5. All API requests include JWT token in Authorization header
6. Router guards check authentication and admin role

## API Integration

All API calls are made through service files in `src/services/`:
- `api.js` - Axios instance with interceptors
- `authService.js` - Authentication endpoints
- `productService.js` - Product CRUD
- `talentService.js` - Talent CRUD
- `blogService.js` - Blog CRUD
- `userService.js` - User management
- `homeConfigService.js` - Home configuration

## File Uploads

- **Products:** Single image (max 5MB)
- **Talents:** Multiple images (up to 10, max 5MB each)
- **Blogs:** Single thumbnail (max 5MB)
- **Carousel:** Multiple desktop/mobile images (up to 10 each)

All images are automatically compressed and optimized by the backend.

## Theme

The CMS uses a premium dark theme matching the main website:
- Background: `#0D0D0D` / `#111827`
- Primary: `#8B5CF6` (Purple)
- Clean typography, soft shadows, rounded corners
- Custom Vuetify component overrides

## Building for Production

```bash
npm run build
```

The built files will be in the `dist/` directory.

## Notes

- The CMS requires the backend API to be running
- All admin routes are protected by authentication guards
- Only users with `role: 'admin'` can access the CMS
- JWT tokens expire after 7 days (configurable in backend)

