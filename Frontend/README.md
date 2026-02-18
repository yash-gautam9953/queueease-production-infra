# Queue Ease Frontend

A modern React application built with Vite, Tailwind CSS, and Framer Motion for smooth animations.

## Tech Stack

- **React 18** - UI Framework
- **Vite** - Build tool and dev server
- **Tailwind CSS** - Utility-first CSS framework
- **React Router DOM** - Client-side routing
- **Framer Motion** - Animation library
- **Lucide React** - Beautiful icon set
- **Socket.IO Client** - Real-time communication

## Project Structure

```
Frontend/
├── src/
│   ├── components/       # Reusable components
│   │   ├── Navbar.jsx
│   │   └── Footer.jsx
│   ├── pages/           # Page components
│   │   ├── Home.jsx
│   │   ├── Login.jsx
│   │   ├── Register.jsx
│   │   ├── ShopDashboard.jsx
│   │   ├── CustomerView.jsx
│   │   └── NotFound.jsx
│   ├── App.jsx          # Main app component with routing
│   ├── main.jsx         # Entry point
│   └── GlobalStyles.css # Global styles and utilities
├── index.html           # HTML template
├── vite.config.js       # Vite configuration
├── tailwind.config.js   # Tailwind CSS configuration
├── postcss.config.js    # PostCSS configuration
└── package.json         # Dependencies and scripts
```

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Start Development Server

```bash
npm run dev
```

The app will open at `http://localhost:3000`

### 3. Build for Production

```bash
npm run build
```

### 4. Preview Production Build

```bash
npm run preview
```

## Available Routes

- `/` - Home page with features and CTA
- `/login` - Shop owner login
- `/register` - Shop registration
- `/dashboard` - Shop management dashboard
- `/queue/:shopId` - Customer queue view
- `*` - 404 Not Found page

## Features

### Design System

- **Minimalist Design** - Clean, modern interface
- **Custom Color Palette** - Primary, secondary, and accent colors
- **Smooth Animations** - Framer Motion powered transitions
- **Responsive Layout** - Mobile-first approach
- **Custom Components** - Reusable card, button, and input styles

### Pages

#### Home

- Hero section with CTA
- Features showcase
- How it works section
- Call-to-action footer

#### Login/Register

- Form validation
- Clean input fields with icons
- Responsive design

#### Shop Dashboard

- Real-time queue statistics
- Customer management
- Quick actions
- Token display

#### Customer View

- Live queue status
- Token number display
- Estimated wait time
- Real-time updates indicator

## Customization

### Colors

Edit `tailwind.config.js` to customize the color palette:

```javascript
colors: {
  primary: { /* Your colors */ },
  secondary: { /* Your colors */ },
  accent: { /* Your colors */ },
}
```

### Global Styles

Modify `src/GlobalStyles.css` to adjust:

- Typography
- Spacing
- Shadows
- Custom components
- Animations

### Animations

Framer Motion animations can be customized in individual components using:

- `initial` - Starting state
- `animate` - End state
- `transition` - Animation timing
- `whileHover` - Hover effects

## Development

### Adding New Pages

1. Create component in `src/pages/`
2. Add route in `src/App.jsx`
3. Add navigation link in `Navbar.jsx`

### Adding New Components

1. Create component in `src/components/`
2. Import and use in pages

### Icons

Using Lucide React for icons:

```javascript
import { IconName } from "lucide-react";

<IconName className="w-5 h-5" />;
```

Browse icons: [lucide.dev](https://lucide.dev)

## Performance

- **Code Splitting** - Automatic with Vite
- **Tree Shaking** - Removes unused code
- **Fast Refresh** - Instant updates during development
- **Optimized Build** - Minified and compressed

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Next Steps

1. Connect to backend API
2. Implement Socket.IO for real-time updates
3. Add authentication logic
4. Add form validation
5. Implement QR code generation
6. Add error handling
7. Add loading states
8. Implement protected routes

## Resources

- [React Documentation](https://react.dev)
- [Vite Documentation](https://vitejs.dev)
- [Tailwind CSS](https://tailwindcss.com)
- [Framer Motion](https://www.framer.com/motion)
- [Lucide Icons](https://lucide.dev)
