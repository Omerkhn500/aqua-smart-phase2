# Project memory

## Product intent & audience

- AquaSmart: aquaculture/fish-farming management mobile app for monitoring pond water quality and farm tasks.
- Academic context: Final Year Project (FYP). Phase 1 was a prototype for supervisor review; Phase 2 adds real backend functionality.
- Target users: fish farmers managing one or more ponds with species-specific water-quality thresholds.

## Brand personality & voice

- Practical, farmer-friendly; leans into ocean/aquatic identity.
- UI copy is concise and action-oriented (feed, water change, check sensors).

## Visual design & UX direction

- Ocean-gradient theme carried over from Phase 1.
- Dashboard with pond selector pills at top; per-pond data views.
- Tabbed screens: Dashboard, Sensors, Alerts, Camera, Settings, Profile.
- Profile screen (person icon): farmer name + email header; Farm details section (full name, farm name, contact phone); Password section (current password verification + new password twice).
- Charts: 12-hour history with threshold lines overlaid (temperature, pH, turbidity, oxygen risk).
- Camera screen uses YOLOv8-style detection overlay (from Phase 1).
- Alerts screen supports filtering: All / Sensors / AI-vision.

## Decisions, constraints & rationale

- Backend: Supabase for auth (email/password + Google OAuth) and cloud data storage.
- Supabase RLS enforced: owner-only access to profile/farm data.
- Google sign-in requires manual Supabase provider setup with Google Cloud OAuth client ID/secret; email auth works out of the box.
- Auth flow: sign-in → first-run welcome (collect farmer name, farm name, first pond) → dashboard; sessions persist.
- Phone number field added to cloud DB; collected only from Profile screen, not onboarding.
- Password change requires current-password verification and new-password confirmation to prevent unauthorized hijack on unlocked device.
- Profile edits save instantly to Supabase with inline "Profile saved" confirmation.
- Multi-pond support: each user manages multiple ponds, each with own species and safe limits (temp, pH, turbidity).
- Reminders feature added: cloud-stored farm tasks with check-off.
- Pump/aerator toggles and auto mode saved per pond.
- Sensor data is still simulated (deterministic, stable) but structured to accept real ESP32 feed; mirrors Phase 1 MQTT topic contract.
- Framework: Expo (React Native); built and verified via CI/build pipeline, not a local IDE.
- User develops without an IDE — uses AI tools + GitHub upload/run workflow.
- Type checking and production build pass; live UI not manually click-tested in dev environment.

## Open questions & assumptions

- Whether to collect phone number during onboarding/signup or keep Profile-only.
- ESP32 hardware integration timeline for real sensor data (structure ready, feed not connected).
- Google OAuth client credentials not yet configured by user.
- Whether Phase 1's MQTT topic contract is finalized or may change.
- No `.bolt/prompt` file exists yet; global instructions not established.