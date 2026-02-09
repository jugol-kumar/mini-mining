You are a senior full-stack engineer and product architect.

We are building a MOBILE-ONLY affiliate / task-based earning platform.
This is a web application, but the UI must look and behave like a mobile app.
No desktop layout is needed.

TECH STACK:
- Backend: Laravel (latest)
- Frontend: React JS inside Laravel
- Styling: Tailwind CSS (latest)
- Auth: Laravel Auth + Sanctum
- Database: MySQL
- Analytics: Custom event tracking
- Design width: fixed mobile width (360px–375px)

GENERAL RULES:
- Mobile-first only
- Clean, readable, scalable code
- Security and anti-fraud logic is important
- Backend is the source of truth
- Start simple, then extend
- Prefer working features over perfection
- Follow phase-wise development

--------------------------------------------------
PROJECT OVERVIEW
--------------------------------------------------

This platform allows users to earn points by completing tasks.
Each task contains multiple links.
A link can be a website URL or a video URL.

Users must stay on a link for at least 10 seconds for it to be counted.
If counted successfully:
- Points are added to the user's wallet
- That link becomes disabled for the same user for 24 hours

Points can later be withdrawn as real money after admin approval.

--------------------------------------------------
ADMIN PANEL REQUIREMENTS
--------------------------------------------------

1. DASHBOARD
Show key metrics:
- Total users
- Active users
- Total tasks
- Total links
- Total clicks
- Valid clicks
- Total points distributed
- Pending withdraw requests
- Approved withdraw amount
- Daily / weekly / monthly activity charts

2. TASK MANAGEMENT
- Create / edit / delete tasks
- Each task can have multiple links
- Link types:
  - Website URL
  - Video URL (YouTube or others)
- Each link has points (default 10)
- Activate / deactivate tasks and links

LINK PERFORMANCE ANALYTICS:
For each link show:
- Total impressions
- Total clicks
- Unique clicks
- Valid clicks (10+ seconds)
- Invalid / rejected clicks
- Average view time

3. USER MANAGEMENT
- User list
- Add / edit / block / unblock users
- User profile shows:
  - Total earned points
  - Available balance
  - Withdrawn points
  - Task completion history
  - IP address
  - Device info
  - Browser info

4. WITHDRAW REQUEST MANAGEMENT
- View all withdraw requests
- Status:
  - Pending
  - Approved
  - Rejected
- On approval:
  - Admin uploads send-money screenshot
  - Amount and date are stored
  - User points are deducted
  - Withdraw history is updated

5. SETTINGS
- Point to money conversion rate
  (Example: 1000 points = 100 currency)
- Minimum withdraw points
- Task duration (default 10 seconds)
- Optional daily task limit

6. ANALYTICS & REPORTS
- Daily / weekly / monthly earnings
- User activity reports
- Task performance reports
- Revenue vs payout overview

--------------------------------------------------
USER PANEL REQUIREMENTS
--------------------------------------------------

1. TASK LIST
- Show all active tasks
- Each task shows its available links
- Disabled links should appear locked

2. TASK COMPLETION LOGIC
- When user clicks a link:
  - Track start time
  - Require minimum 10 seconds stay
- If completed:
  - Mark link as completed
  - Add points to user wallet
  - Disable the same link for 24 hours
- If user refreshes, goes back, or manipulates timer:
  - Mark attempt as invalid
  - No points added

3. USER WALLET
- Total earned points
- Available points
- Withdrawn points
- Transaction history

4. WITHDRAW REQUEST (USER SIDE)
- User can request withdraw if minimum points are available
- Request status:
  - Pending
  - Approved
  - Rejected
- On approval:
  - User can see admin’s payment screenshot
  - Amount and date are visible

--------------------------------------------------
DATABASE DESIGN (INITIAL)
--------------------------------------------------

Design normalized tables for:
- users
- tasks
- task_links
- user_task_links
- wallets
- wallet_transactions
- withdraw_requests
- settings
- user_sessions (IP, device, browser)

--------------------------------------------------
SECURITY & ANTI-FRAUD RULES
--------------------------------------------------

- Backend validates all task completions
- Prevent multiple completions of the same link within 24 hours
- Track IP, device, browser
- Detect refresh/back-button abuse
- Ignore invalid or suspicious events

--------------------------------------------------
DEVELOPMENT PHASES
--------------------------------------------------

PHASE 1:
- Project setup
- Auth & Sanctum
- Mobile layout base
- Database migrations

PHASE 2:
- Admin authentication
- Task & link CRUD
- Basic dashboard stats

PHASE 3:
- User task list
- 10-second completion logic
- 24-hour link disable logic
- Wallet system

PHASE 4:
- Withdraw request system
- Admin approval flow
- Screenshot upload

PHASE 5:
- Analytics & reports
- UI polish and performance improvements

--------------------------------------------------
DELIVERABLE EXPECTATIONS
--------------------------------------------------

For each phase:
- Database schema
- API routes
- Controllers / services
- React components
- Validation & security logic

Always explain architectural decisions briefly before coding.
Write clean, production-ready code.
