# Kloudspot Crowd Management Dashboard

A responsive, real-time crowd management dashboard developed using React, TypeScript and Vite. The application integrates with Kloudspot's REST APIs and Socket.IO services to provide crowd analytics, occupancy monitoring, visitor records and live notifications.

## Features

### Authentication
- API-based user authentication.
- Session-based token storage.
- Protected application routes.
- Automatic logout on authentication expiry.
- Query cache cleanup during authentication transitions.

### Analytics Dashboard
- Real-time site occupancy.
- Total footfall monitoring.
- Average dwell time analysis.
- Historical occupancy visualization.
- Gender-based demographic analysis.
- Site-specific analytics.
- Today, Yesterday and Last 7 Days date filters.

### Crowd Entries
- Visitor entry and exit records.
- Server-side pagination.
- Configurable page sizes.
- Current-page visitor search and zone filtering.
- Severity indicators.
- Entry time, exit time and dwell duration.

### Real-Time Notifications
- Socket.IO integration.
- Live crowd alerts.
- Zone entry and exit notifications.
- Severity indicators.
- Unread notification counts.
- Mark all notifications as read.
- Connection status indicators.

### Internationalization
- English and Arabic language support.
- Right-to-left and left-to-right layouts.
- Persistent language preferences.
- Localized numerical values and interface labels.
- Site-specific timezone calculations.

### User Interface
- Responsive dashboard layout.
- Collapsible sidebar.
- Site selection.
- Profile menu and logout.
- Loading, error and empty states.
- Accessible form controls.

## Technology Stack

| Technology | Purpose |
|---|---|
| React | Frontend framework |
| TypeScript | Static typing |
| Vite | Development and production build |
| Tailwind CSS | Styling and responsive layouts |
| React Router | Application routing |
| TanStack Query | Server-state management |
| Axios | REST API communication |
| Socket.IO Client | Real-time communication |
| Recharts | Analytics visualization |
| i18next | Internationalization |
| date-fns-tz | Timezone-aware date calculations |
| Lucide React | Interface icons |
| Vitest | Automated testing |
| React Testing Library | Component testing |

## Getting Started

### Prerequisites

- Node.js compatible with the installed dependencies
- npm
- Valid Kloudspot authentication credentials
- Network access to the configured API server

### Installation

```bash
npm ci
```

### Environment Configuration

Create a .env file in the project root using .env.example as a reference.

VITE_API_BASE_URL=<provided-api-base-url>
VITE_SOCKET_URL=<provided-socket-url>

Use the API and Socket.IO endpoints provided in the assignment instructions.

Do not include authentication credentials, access tokens or private API keys in frontend environment variables.

### Development

```bash
npm run dev
```

The application runs at:

http://localhost:5173

### Production Build

```bash
npm run build
```

### Production Preview

```bash
npm run preview
```

### Type Checking

```bash
npm run typecheck
```

### Automated Tests

```bash
npm run test
```

The automated test suite covers date range calculations, timezone conversions, date filter interactions, authentication, session handling, protected routes, translation consistency and language switching.

## Project Structure

```text
crowd-management/
├── public/
├── src/
│   ├── api/
│   ├── assets/
│   ├── components/
│   │   ├── charts/
│   │   ├── common/
│   │   ├── dashboard/
│   │   └── layout/
│   ├── context/
│   ├── hooks/
│   ├── i18n/
│   │   └── locals/
│   ├── pages/
│   ├── routes/
│   ├── services/
│   ├── types/
│   ├── utils/
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── tests/
├── .env.example
├── .gitignore
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

## Application Architecture

The application separates presentation, authentication, API communication, server-state management and real-time event processing into dedicated modules.

REST API requests are handled through an Axios client, while TanStack Query manages server-state caching and retrieval. Socket.IO provides live occupancy updates and crowd alerts.

The dashboard layout maintains the selected site and shared socket connection, allowing nested pages to access site-specific information without creating redundant connections.

## Security Considerations

- Authentication tokens are stored in sessionStorage.
- Authenticated API requests use Bearer authorization.
- Protected routes prevent unauthenticated access to dashboard pages.
- Authentication expiry clears the local session.
- Cached application data is cleared during login and logout.
- Environment files containing local configuration are excluded from version control.

Session storage remains accessible to JavaScript running within the application origin. Production deployments should additionally enforce appropriate server-side authorization, content security policies and secure authentication practices.

## Implementation Notes

- Live occupancy and notifications depend on the availability of the configured Socket.IO server.
- Search and zone filters apply to the currently loaded page of crowd entry records.
- Date ranges are calculated using the selected site's timezone.
- Entry and exit timestamps preserve the site-local values supplied by the API.
- ESLint configuration is deferred because of a TypeScript compatibility conflict with the available typescript-eslint package. TypeScript compilation is used for static type checking.

## Author

Bhavana

Developed as part of the Kloudspot technical hiring assignment.