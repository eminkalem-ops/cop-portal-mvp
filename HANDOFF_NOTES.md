# COP Portal MVP - Handoff Notes

## Project Summary
This project is a working MVP of a role-based COP simulation portal.

The system was designed to support:
- country-based user accounts
- presidency/admin account
- bilateral meeting request workflow
- target country approval
- final presidency/admin approval
- announcements
- document sharing

The portal is intended for COP simulation use first, but it can later be adapted for sustainathons, hackathons, and other academic event formats.

---

## Current Status

### Completed and Working
- Login system
- Role-based access control
- Admin dashboard
- Country dashboard
- Seeded users
- Announcement creation by admin
- Document link sharing by admin
- Meeting request creation by country users
- Approval/rejection by target country
- Final approval/rejection by admin
- SQLite-based local database setup
- Local development environment working successfully

### Tested
The following have been tested successfully:
- admin login
- multiple country logins
- sending meeting requests
- target country approval flow
- admin final approval flow
- announcement publishing

---

## Technical Stack
- Node.js
- Express
- Prisma
- SQLite for local development
- Basic server-rendered frontend

---

## Important Notes
- The backend logic is the core value of the project and is already functioning.
- The project is currently in MVP stage.
- The remaining work is mainly related to UI/UX, visual improvements, and portal polishing.
- Backend logic should not be carelessly refactored unless necessary.

---

## What Needs to Be Improved Next

### Priority Frontend / UX Improvements
1. Improve overall visual design
2. Create a clearer dashboard layout
3. Add a table/grid-based meeting schedule view
4. Add country-based timetable visualization
5. Improve responsiveness for different screen sizes
6. Improve forms and spacing for easier use during event day

### Possible Next Features
1. Better slot visualization with 13-country schedule grid
2. Dashboard summary cards for admin
3. Better document categorization
4. Meeting history view
5. Search/filter tools for users or requests
6. Better event-day notification structure

---

## Request to the Next Developer
Please continue the project primarily from the frontend and user experience side.

Focus areas:
- UI polishing
- usability
- schedule visualization
- responsive layout
- clarity of panels

Please preserve the current working backend flow unless there is a strong technical reason to change it.

Do not break:
- authentication
- role system
- meeting workflow
- admin approval logic

---

## Final Note
This MVP is already functional and the hardest part of the system has been completed.
The next stage is turning this working prototype into a cleaner and more polished product.