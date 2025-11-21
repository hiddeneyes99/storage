# Design Guidelines: Telegram Cloud Storage Platform

## Design Approach
**Reference-Based: Google Photos Inspiration**

This application requires a media-centric, gallery-first design that mirrors Google Photos' intuitive interface while maintaining its own identity. The focus is on visual content display, seamless upload experiences, and effortless media browsing.

## Typography System
- **Primary Font**: Inter (Google Fonts) - clean, modern, optimized for UI
- **Headings**: Font weights 600-700, sizes from text-2xl to text-4xl
- **Body Text**: Font weight 400-500, text-base to text-lg
- **UI Elements**: Font weight 500, text-sm to text-base
- **Captions/Meta**: Font weight 400, text-xs to text-sm

## Layout & Spacing System
**Tailwind Spacing Units**: Consistently use 2, 4, 6, 8, 12, 16, 20, 24 units
- **Component Padding**: p-4, p-6, p-8
- **Section Spacing**: py-12, py-16, py-20
- **Element Gaps**: gap-2, gap-4, gap-6, gap-8
- **Margins**: m-2, m-4, m-6, m-8

## Core Layouts

### Landing Page (Pre-Authentication)
**Hero Section** (h-screen):
- Full-viewport hero with striking visual background showcasing cloud storage concept
- Centered content with bold headline (text-5xl lg:text-6xl font-bold)
- Subheading explaining unlimited storage via Telegram (text-xl lg:text-2xl)
- Dual CTA buttons: "Get Started Free" (primary) and "Learn More" (secondary)
- Floating preview cards showing sample media uploads with subtle shadows

**Features Grid** (3-column on desktop, stacked mobile):
- Icon + Title + Description cards with hover lift effect
- Highlight: Unlimited Storage, Fast Uploads, Secure Access, Cross-Device Sync
- Each card: p-8, rounded-2xl, with icon at top (h-12 w-12)

**How It Works Section**:
- 3-step visual process flow with connecting lines/arrows
- Step cards: numbered badge + illustration + description
- Steps: Create Account → Upload Files → Access Anywhere

**Social Proof Section**:
- Stats counter: "X Files Uploaded", "X GB Stored", "X Active Users"
- Display in 3-column grid with large numbers (text-4xl font-bold)

**Final CTA Section**:
- Full-width section with gradient background treatment
- Centered CTA with supporting text
- Quick signup form (email input + button inline)

### Dashboard (Post-Authentication)

**Top Navigation Bar** (sticky, h-16):
- Left: Logo + App name
- Center: Search bar (w-full max-w-2xl) with upload button integrated
- Right: User profile dropdown + settings icon
- Border bottom with subtle shadow

**Main Upload Interface**:
- Prominent drag-and-drop zone (min-h-64, rounded-xl, border-dashed)
- "Drag files here or click to browse" with upload icon (h-16 w-16)
- Supported formats list below
- Upload progress indicators with file thumbnails during upload

**Media Gallery Grid**:
- Masonry/grid layout inspired by Google Photos
- Responsive columns: grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5
- Square thumbnails with aspect-ratio-square, rounded-lg
- Hover state: overlay with file name, size, date
- Multi-select checkboxes (appear on hover)
- Infinite scroll with lazy loading

**Filter/Sort Bar** (sticky below nav):
- Date range selector
- File type filters (All, Photos, Videos, Documents)
- Sort options (Newest, Oldest, Name, Size)
- View toggle: Grid vs List view

**Sidebar (Optional Toggle)**:
- Storage usage meter (circular progress or bar)
- Quick stats dashboard
- Recent uploads list
- Folder/album organization

### Media Viewer (Lightbox)
- Full-screen overlay with backdrop blur
- Centered media with max dimensions
- Navigation arrows (left/right) for gallery browsing
- Top bar: File name, download button, share button, delete button
- Bottom: Thumbnail strip for quick navigation
- Close button (top-right, h-10 w-10)
- Swipe gestures support for mobile

### Account Management
- Clean form layouts with consistent input styling
- Input fields: h-12, rounded-lg, px-4, border focus states
- Section cards for different settings (Profile, Security, Storage, API Keys)
- Telegram integration status card showing connected bot/channel

## Component Library

### Buttons
- **Primary**: px-6 py-3, rounded-lg, font-medium
- **Secondary**: Same size, border style
- **Icon Buttons**: h-10 w-10, rounded-full, centered icon
- **Upload Button**: Emphasized with icon + text

### Cards
- Standard: p-6, rounded-xl, shadow-sm hover:shadow-md transition
- Media Cards: Minimal padding, focus on image
- Info Cards: p-8, rounded-2xl for landing page features

### Forms
- Input fields: h-12, rounded-lg, px-4, text-base
- Labels: text-sm font-medium, mb-2
- Error states: border treatment with text-sm error message below
- Success states: subtle indication

### Navigation
- Horizontal nav with hover states
- Active page indicator (border-b or background treatment)
- Mobile: Hamburger menu transforming to full-screen overlay

### Modals/Dialogs
- Centered overlay with max-w-md to max-w-2xl depending on content
- Rounded-xl, p-6 to p-8
- Header with title + close button
- Footer with action buttons aligned right

## Animations
**Minimal & Purposeful**:
- Upload progress animations (linear progress bars)
- Image fade-in on gallery load
- Hover lift on cards (translate-y-1 transition)
- Modal/lightbox entrance (fade + scale)
- NO complex scroll animations or excessive motion

## Images Strategy

**Hero Section**: 
- Large background image showcasing cloud concept (abstract cloud data visualization or floating files in space)
- Overlay gradient for text readability
- Modern, tech-forward aesthetic

**Feature Icons**: Use Heroicons via CDN for all interface icons

**Gallery Thumbnails**: User-uploaded media displayed in optimized grid

**Empty States**: Simple illustrations for "No files uploaded yet" scenarios

## Accessibility & Responsiveness
- All interactive elements keyboard navigable
- Focus states clearly visible on all inputs and buttons
- Screen reader labels for icon-only buttons
- Mobile-first responsive breakpoints (sm, md, lg, xl)
- Touch-friendly targets (min h-12 w-12 for buttons)
- Semantic HTML structure throughout

## Key Design Principles
1. **Media-First**: Gallery and visual content always prioritized
2. **Speed Perception**: Fast loading states, optimistic UI updates
3. **Familiar Patterns**: Google Photos-inspired interactions users already know
4. **Clean Hierarchy**: Clear information architecture with intuitive navigation
5. **Trustworthy**: Professional polish to inspire confidence in storage security