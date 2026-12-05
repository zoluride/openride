# ZOLU Developer Hub Build Brief

## 1. Overview

The ZOLU Developer Hub is an internal testing console for developers to verify Driver, Rider, and Admin app functionality during local development. It runs on port 8084 as a Next.js 16 (App Router) web application and provides:

- Test identity sign-in (Driver, Rider, Admin personas)
- Test offer creation visible to the Driver app
- Document approval workflows visible to the Driver app
- Fee calculator for fare calculations
- Stabilisation simulator for earnings floors
- Environment panel showing configuration and port status
- Role-based access control via Supabase Auth

## 2. Launch Requirements

### 2.1 Refuse to Start

The hub **must refuse to start** if either condition is met:

1. `NODE_ENV=production` → error message
2. Supabase URL is not local (must start with `http://127.0.0.1:` or `http://localhost:`) → error message

This prevents accidental use in production environments.

### 2.2 Supabase Configuration

- Use **anon key only**, never service_role key
- Namespace all client-side session storage with prefix `zolu-dev-hub-`
- Reuse `@supabase/supabase-js` and `@supabase/ssr` from monorepo dependencies
- All server actions and API routes must check user role (do not let driver sessions call admin-only functions)

## 3. UI Pages & Features

### 3.1 Landing Page (/)

- **Route**: `/`
- **Display**: Test identity picker with options:
  - Sign in as **Test Driver** (auto-login via test driver account)
  - Sign in as **Test Rider** (auto-login via test rider account)
  - Sign in as **Test Admin** (auto-login via test admin account)
  - Sign out / Switch identity
- **Sessions**: Sessions created here should be usable by production apps on 8081/8082/8083
- **Styling**: Use ZOLU brand colors (Forest Green #0F4D3A, Ochre #F2A900, Cream #F6EFE0, Charcoal #1C1B18)

### 3.2 Driver Console (/driver)

- **Route**: `/driver`
- **Access**: Only accessible with driver role (401 if not authenticated as driver)
- **Display**:
  - Current driver identity (name, phone)
  - **Active Trips** section showing current trip data (if any)
  - **Pending Offers** section showing test offers created from /offer page
  - **Document Status** section showing current verification status (ID, License, Vehicle Inspection, Insurance)
- **Interactions**: None; read-only view of data visible to actual Driver app

### 3.3 Rider Console (/rider)

- **Route**: `/rider`
- **Access**: Only accessible with rider role (401 if not authenticated as rider)
- **Display**:
  - Current rider identity (name, phone)
  - **Active Trips** section showing current trip data (if any)
  - **Trip History** section showing past trips
- **Interactions**: None; read-only view of data visible to actual Rider app

### 3.4 Admin Console (/admin)

- **Route**: `/admin`
- **Access**: Only accessible with admin role (401 if not authenticated as admin)
- **Display**:
  - Admin identity (name, email)
  - **Driver Documents Pending** section listing drivers with pending document verifications
  - **Approve Document** action: button/form to approve a specific document type for a specific driver
    - Input: driver phone/ID, document type (id_proof, driver_license, vehicle_inspection, insurance)
    - Action: Updates document status in `document_verifications` table to `verified`
    - Feedback: Toast/alert showing success, then document disappears from pending list
  - Document status immediately reflects in Driver Console (/driver) on Driver app
- **API**: Uses server action with role check to ensure only admins can call

### 3.5 Fee Calculator (/fee)

- **Route**: `/fee`
- **Access**: Public (no auth required)
- **Display**:
  - Input field: "Gross Amount" (₦)
  - Display: "Platform Fee" (₦) calculated in real-time
  - Display: "Driver Amount" (₦) = Gross - Fee
- **Calculation Formula**:
  - If gross ≤ ₦4,000: Fee = ₦0
  - If gross > ₦4,000: Fee = 25% of (gross - ₦4,000), capped at ₦1,500
  - Formula: `fee = Math.min(0.25 * (gross - 4000), 1500)` for gross > 4000, else 0
- **Test Cases** (must verify exactly):
  - ₦3,999 → Fee ₦0, Driver ₦3,999
  - ₦4,000 → Fee ₦0, Driver ₦4,000
  - ₦7,000 → Fee ₦750, Driver ₦6,250
  - ₦10,000 → Fee ₦1,500, Driver ₦8,500
  - ₦13,000 → Fee ₦1,500 (capped), Driver ₦11,500

### 3.6 Stabilisation Simulator (/stabilisation)

- **Route**: `/stabilisation`
- **Access**: Public (no auth required)
- **Display**:
  - Input section:
    - "Total Earnings (₦)" input field
    - "Hours Online" input field (default 10)
    - "Trips Completed" input field (default 8)
    - "Acceptance Rate (%)" input field (default 60)
  - Output section (updated in real-time):
    - "Eligibility": Yes/No (based on rules below)
    - "Shortfall (₦)": Amount needed to reach floor
    - "Stabilisation Bonus (₦)": Amount paid by ZOLU
    - "Total Driver Payout (₦)": Earnings + Bonus
- **Stabilisation Rules**:
  - Minimum gross floor: ₦20,000 (earnings below this qualify for stabilisation)
  - Maximum bonus cap: ₦3,000 (bonus capped even if shortfall is larger)
  - Minimum requirements to qualify:
    - Minimum 10 hours online (threshold configurable)
    - Minimum 8 trips completed (threshold configurable)
    - Minimum 60% acceptance rate (threshold configurable)
  - Maximum uses: 5 per calendar month (counter configurable)
  - Shortfall calculation: `shortfall = max(0, 20000 - earnings)`
  - Bonus calculation: `bonus = min(shortfall, 3000)` if eligible, else 0

### 3.7 Environment Panel (/environment)

- **Route**: `/environment`
- **Access**: Public (no auth required)
- **Display** (read-only):
  - **Supabase Configuration**:
    - Project URL (full URL, e.g., http://127.0.0.1:54321)
    - Project Ref (e.g., local)
    - Status: "✓ Connected" or "✗ Connection failed"
  - **Current User**:
    - Identity (name, phone/email, role)
    - Session status (authenticated/not authenticated)
  - **Port Status**:
    - Dev Hub: 8084 (this app)
    - Driver: 8081 (Expo web)
    - Rider: 8082 (React Native web)
    - Admin: 8083 (Next.js web console)
    - Each port with working link that respects Codespaces forwarded hostnames
  - **No API Keys Displayed** (anon key, service_role key, etc. must never be shown)

### 3.8 Test Offer Creation (/offer)

- **Route**: `/offer` (accessible from driver console or separate page)
- **Access**: Admin-only (401 if not authenticated as admin)
- **Display**:
  - Form to create a test offer:
    - Rider phone/ID selector (dropdown of test riders or input)
    - Pickup location (address field or coordinates)
    - Dropoff location (address field or coordinates)
    - Fare amount (₦)
    - Create Offer button
  - Feedback: Toast showing "Offer created" with offer ID
  - Offer immediately appears in Driver Console pending offers section
  - Offer is visible to Driver app (retrieved via backend offers API endpoint)
- **Data**: Inserted into `offers` table with status `pending`

## 4. Data & Storage

### 4.1 Session Storage Namespace

All client-side session storage must use the `zolu-dev-hub-` prefix to avoid conflicts:

```javascript
// Example
localStorage.setItem('zolu-dev-hub-session', JSON.stringify(session))
```

### 4.2 Test Accounts

Pre-seed or auto-create test accounts during first login:

- **Test Driver**: Phone +2348012345678, OTP 123456
- **Test Rider**: Phone +2348012345679, OTP 123456
- **Test Admin**: Email admin@demo.openride, Password demo-password-change-me

Accounts must be valid Supabase Auth users with appropriate role claims in JWT.

### 4.3 Database Access

- Use only **anon key** for client initialization
- Server actions must enforce role checks before any privileged writes
- No direct service_role key exposure in client code
- Role enforcement examples:
  - Only admin role can call "approve document" action
  - Only driver role can see own driver console
  - Only rider role can see own rider console

## 5. Styling & Branding

### 5.1 ZOLU Colors

- **Forest Green**: #0F4D3A
- **Ochre**: #F2A900
- **Cream**: #F6EFE0
- **Charcoal**: #1C1B18

### 5.2 UI Framework

- Reuse components from `@openride/ui` package where sensible
- Keep design simpler than production apps (console aesthetic)
- Responsive design (mobile-friendly, works on 8084)
- No founder name or photo anywhere

### 5.3 Brand Compliance

- No ZOLU brand assets from external sources
- Use simple text and color blocks for branding
- Keep UI minimal and functional

## 6. Technical Constraints

### 6.1 Dependencies

- Use only existing monorepo dependencies:
  - `@supabase/supabase-js` (Supabase client)
  - `@supabase/ssr` (SSR utilities)
  - `@openride/ui` (shared components)
  - Standard Next.js 16, React 19, TypeScript 5
- Do **not** add new heavy dependencies without explicit justification
- Do **not** modify apps/driver, apps/rider, apps/admin

### 6.2 Server Actions & API Routes

- Use Next.js App Router server actions for Supabase writes
- Check user role in every server action that touches privileged data
- Example:
  ```typescript
  'use server'
  export async function approveDocument(driver_id, doc_type, user_role) {
    if (user_role !== 'admin') throw new Error('Unauthorized')
    // ... update database
  }
  ```

### 6.3 Port Configuration

- Dev Hub: 8084 (--port flag in dev script)
- Driver: 8081 (managed separately, do not start)
- Rider: 8082 (managed separately, do not start)
- Admin: 8083 (managed separately, do not start)
- Port links in environment panel must work via Codespaces forwarded hostnames (e.g., `${window.location.hostname}:8081`)

## 7. Validation & Testing

### 7.1 Automated Checks

```bash
# Type checking
pnpm --dir apps/dev typecheck

# Production build
pnpm --dir apps/dev build

# Dev server startup
pnpm --dir apps/dev dev
# Then: curl http://localhost:8084/ → 200
```

### 7.2 Verification

- [ ] Hub refuses to start if NODE_ENV=production
- [ ] Hub refuses to start if Supabase URL is not local
- [ ] Landing page loads and displays identity picker
- [ ] Can sign in as driver, rider, admin
- [ ] Sessions created are usable by apps on 8081/8082/8083
- [ ] Fee calculator matches all 5 test cases exactly
- [ ] Stabilisation simulator shows correct bonus calculation
- [ ] Environment panel displays correct configuration
- [ ] Port links work (manual browser test)
- [ ] Admin can approve documents
- [ ] Document status updates visible in driver console
- [ ] Admin can create test offers
- [ ] Offers visible in driver app
- [ ] No new heavy dependencies added
- [ ] No apps/driver, apps/rider, apps/admin modifications
- [ ] scripts/dev-hub.cjs still exists (not deleted)

## 8. Known Test Credentials

- **Driver Phone**: +2348012345678
- **Driver OTP**: 123456
- **Rider Phone**: +2348012345679
- **Rider OTP**: 123456
- **Admin Email**: admin@demo.openride
- **Admin Password**: demo-password-change-me

## 9. Deployment Notes

- This hub is **local development only**
- Requires local Supabase running on port 54321
- Uses anon key only (safe for development, not production)
- Must refuse to start if pointed at production Supabase
- Meant to be run alongside apps/driver, apps/rider, apps/admin for integrated testing
