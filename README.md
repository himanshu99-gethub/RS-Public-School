# School Website

A modern, interactive school website built with HTML, CSS, and JavaScript, featuring an admin dashboard for managing school content.

**Live Site:** https://rspublicschool.netlify.app/

## Project Structure

```
school-website/
├── index.html              # Home page
├── about.html              # About the school
├── contact.html            # Contact information and form
├── gallery.html            # Photo gallery
├── teachers.html           # Teachers information
├── _headers                # Headers configuration
├── admin/                  # Admin dashboard directory
│   ├── dashboard.html      # Admin dashboard
│   ├── login.html          # Admin login page
│   ├── gallery.html        # Gallery management
│   ├── teachers.html       # Teachers management
│   └── admin.js            # Admin functionality
├── css/
│   └── style.css           # Styling for all pages
├── js/
│   ├── firebase-config.js  # Firebase configuration
│   └── script.js           # Main JavaScript functionality
└── images/                 # Image assets
```

## Features

- **Responsive Design** - Mobile-friendly layout using CSS
- **Admin Dashboard** - Secure admin panel for content management
- **Authentication** - Firebase-based login system
- **Photo Gallery** - Display school photos and events
- **Teacher Profiles** - Information about school staff
- **Contact Form** - Interactive contact page for visitors

## Pages

- **index.html** - Main landing page
- **about.html** - School information and overview
- **contact.html** - Contact form and location details
- **gallery.html** - Photo gallery showcase
- **teachers.html** - Staff profiles and information

## Admin Panel

The admin section allows authenticated users to:
- Access the dashboard (`admin/dashboard.html`)
- Login with credentials (`admin/login.html`)
- Manage gallery content (`admin/gallery.html`)
- Manage teacher information (`admin/teachers.html`)

## Technologies Used

- **HTML5** - Semantic markup
- **CSS3** - Styling and responsive design
- **JavaScript** - Client-side functionality
- **Firebase** - Backend services and authentication

## Setup & Installation

1. Clone or download this project
2. Ensure you have Firebase credentials configured in `js/firebase-config.js`
3. Open `index.html` in a web browser to view the site
4. Navigate to `admin/login.html` to access the admin panel

## Files Overview

| File | Purpose |
|------|---------|
| `style.css` | Main stylesheet for all pages |
| `firebase-config.js` | Firebase initialization and configuration |
| `script.js` | Global JavaScript functionality |
| `admin.js` | Admin-specific functionality |
| `_headers` | Server headers configuration |

## Getting Started

1. Start by opening `index.html` in your browser
2. Navigate through the site using the menu
3. Admin users can access the dashboard at `admin/dashboard.html`

## License

[Add your license information here]

## Contact

For more information, visit the contact page or email the school.
