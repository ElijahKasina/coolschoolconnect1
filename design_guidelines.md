# CoolSchoolClassroom Design Guidelines

## Design Approach
**Reference-Based**: Drawing inspiration from Google Classroom's clarity, ClassDojo's playful energy, and Notion's clean organization. Creating a vibrant, kid-friendly educational environment that feels welcoming and fun while maintaining usability.

## Core Design Principles
- **Playful Professionalism**: Friendly and colorful without sacrificing clarity
- **Age-Appropriate Joy**: Engaging visuals that encourage exploration
- **Clear Hierarchy**: Easy navigation for young users
- **Instant Feedback**: Visual confirmation for all actions

## Typography System
**Font Families**:
- Primary: 'Poppins' (headers, buttons) - rounded, friendly
- Secondary: 'Inter' (body text, forms) - clean, readable

**Scale**:
- Hero/Page Titles: text-4xl to text-5xl, font-bold
- Section Headers: text-2xl to text-3xl, font-semibold
- Card Titles: text-lg to text-xl, font-semibold
- Body Text: text-base, font-normal
- Captions/Meta: text-sm, font-medium

## Layout System
**Spacing Primitives**: Use Tailwind units of 3, 4, 6, 8, 12, 16
- Compact spacing: p-3, gap-3 (cards, buttons)
- Standard spacing: p-4, gap-4 (forms, lists)
- Generous spacing: p-8, p-12, p-16 (sections, pages)

**Container Strategy**:
- Max-width: max-w-6xl for main content
- Full-width: Class feeds and dashboards
- Centered: Login/registration forms (max-w-md)

## Component Library

### Authentication Pages (Login/Register)
- Centered card layout with rounded-2xl corners
- Illustrated header area with playful education-themed illustration
- Large, friendly input fields with rounded-lg borders
- Bold, rounded buttons (rounded-full)
- "Student" vs "Teacher" toggle switches with icons
- Soft shadow effects (shadow-lg) for depth

### Navigation
- Top navigation bar with logo, class selector dropdown, profile menu
- Sticky positioning for always-accessible navigation
- Large, touch-friendly clickable areas (min h-12)
- Badge indicators for new posts/messages

### Class Dashboard
- Grid layout of class cards (grid-cols-1 md:grid-cols-2 lg:grid-cols-3)
- Each card displays: class name, teacher name, member count, recent activity preview
- Prominent "Join Class" button with class code input
- "Create Class" CTA for teachers (generates class code)

### Class Feed (Main View)
- Two-column layout on desktop: Feed (70%) + Sidebar (30%)
- Single column on mobile
- Post composer at top: large text area, YouTube URL input, submit button
- Feed items: Card-based with rounded-xl, generous padding (p-6)
- Each post shows: author avatar, name, timestamp, content, embedded video player
- Reaction buttons at bottom of each post

### Class Code Join Flow
- Modal overlay with blurred backdrop
- Large input field for 6-character class code
- Instant validation with friendly error messages
- Success animation on joining

### YouTube Video Embeds
- 16:9 aspect ratio containers
- Rounded corners (rounded-lg)
- Responsive sizing with max-width constraints
- Placeholder thumbnail before embed loads

### User Profiles
- Circular avatars throughout (rounded-full)
- Size hierarchy: Small (w-8 h-8), Medium (w-12 h-12), Large (w-20 h-20)
- Colorful placeholder backgrounds for users without photos

### Forms & Inputs
- All inputs: rounded-lg, generous padding (py-3 px-4)
- Focus states with ring effects
- Label above input pattern
- Helper text below in muted styling

## Visual Enhancements
**Shadows**: Use shadow-sm for subtle depth, shadow-lg for elevated components
**Borders**: Minimal use - prefer shadows and background contrast
**Corners**: Generous rounding - rounded-lg standard, rounded-2xl for cards, rounded-full for avatars/buttons
**Spacing**: Breathing room between all elements - never cramped

## Animations
**Minimal & Purposeful**:
- Smooth transitions on hover (transition-all duration-200)
- Success confirmations: gentle scale + fade
- Loading states: simple spinner, no elaborate animations
- Page transitions: subtle fade-in only

## Images
**Hero Section**: No traditional hero - dive straight into functionality after login
**Illustrations**: 
- Login/Register page header: Friendly classroom scene with diverse cartoon students
- Empty states: Playful "no posts yet" illustration in class feed
- Class card backgrounds: Subtle geometric patterns or soft gradients
**Avatars**: Colorful placeholder initials when no photo uploaded

## Accessibility
- High contrast text on all backgrounds
- Touch-friendly targets (min 44x44px)
- Clear focus indicators on all interactive elements
- Semantic HTML structure for screen readers
- ARIA labels on icon-only buttons
- Form validation with clear error messaging

## Key Pages Layout

**Login Page**: Centered card (max-w-md), split visual header/form, background with subtle pattern

**Dashboard**: Header with "My Classes" title, grid of class cards, floating "Join/Create Class" action button

**Class Feed**: Top bar (class name, members), post composer, scrolling feed of posts with embedded videos, sidebar with class info and member list

**Mobile Considerations**: Stack all multi-column layouts, bottom tab navigation, swipe gestures for feed navigation