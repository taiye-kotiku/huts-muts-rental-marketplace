# Private Rental Marketplace MVP

A production-ready React + Supabase marketplace connecting property owners, renters, scouts, and admins.

## 🚀 Quick Start

**Setup time: < 30 minutes**

1. Get credentials from: Supabase, Stripe, Twilio, Mapbox, SendGrid
2. Create `.env.local` (copy from `.env.example`)
3. Run Supabase schema (`supabase-schema.sql`)
4. `npm install && npm run dev`
5. Deploy to Vercel

See `DEPLOYMENT_GUIDE.md` for complete setup instructions.

## 📋 Features by Role

### Owner
- ✓ Verify property ownership
- ✓ List unlimited properties
- ✓ Receive SMS notifications for new leads
- ✓ Manage subscription plans
- ✓ Track leads

### Renter
- ✓ Browse properties on interactive map
- ✓ View detailed property info
- ✓ Apply via TurboTenant link

### Scout
- ✓ Submit property leads
- ✓ Automatic duplicate detection
- ✓ Track lead status
- ✓ Triggers owner notifications

### Admin
- ✓ Approve/reject owners
- ✓ View all leads and listings
- ✓ System monitoring
- ✓ Full control dashboard

## 🛠 Tech Stack

- **Frontend:** React 18 + Vite + Tailwind CSS
- **Backend:** Supabase (PostgreSQL + RLS)
- **Auth:** Supabase Auth (email/password)
- **Payments:** Stripe
- **SMS:** Twilio
- **Maps:** Mapbox
- **Email:** SendGrid / Postmark
- **Hosting:** Vercel

## 📁 Project Structure

```
src/
├── pages/ (all user role dashboards)
├── components/ (reusable components)
├── lib/ (Supabase client)
└── App.jsx (routing)
```

## 🔌 Integrations

All integrations are configured and ready to use:

- ✅ Supabase with Row-Level Security
- ✅ Stripe for subscriptions
- ✅ Twilio for SMS notifications
- ✅ Mapbox for property maps
- ✅ Email service integration

## 📦 Installation

```bash
npm install
npm run dev        # Development
npm run build      # Production build
```

## 🚢 Deployment

Deploy to Vercel in 2 clicks:
1. Push to GitHub
2. Connect Vercel to repo
3. Add environment variables
4. Done!

## 🧪 Testing

Create test accounts with these roles:
- Owner: Can list properties
- Renter: Can browse and apply
- Scout: Can submit leads
- Admin: Full system access

## 📞 Support

30 days post-launch critical issue support included.

For help, check `DEPLOYMENT_GUIDE.md` for complete troubleshooting.

## 📄 License

Proprietary - All rights reserved
