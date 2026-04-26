# My Reading Buddy - App Store Submission Guide

## App Information

### App Name
**My Reading Buddy**

### Subtitle (30 chars max)
**AI Reading Tutor for Kids**

### Bundle Identifier
- iOS: `com.myreadingbuddy.app`
- Android: `com.myreadingbuddy.app`

*(Update these in app.json before building)*

---

## App Store Description (4000 chars max)

**Short Description (Google Play - 80 chars):**
AI-powered reading tutor that helps kids read aloud with confidence!

**Full Description:**

Help your child become a confident, fluent reader with My Reading Buddy — the AI-powered reading tutor that listens, tracks, and encourages!

📖 HOW IT WORKS
My Reading Buddy uses advanced speech recognition to listen while your child reads aloud. The app provides real-time feedback on accuracy and fluency, making reading practice fun and rewarding.

✨ KEY FEATURES

• Read Aloud Practice — Children read leveled passages aloud while the app tracks their words in real-time
• AI Reading Tutor — A friendly AI tutor named Reedy provides encouragement, reading tips, and answers questions
• Progress Tracking — Beautiful dashboards show words per minute, accuracy rate, fluency scores, and reading streaks
• Leveled Library — 8+ curated reading passages from Grade 1-8, spanning fiction and nonfiction
• Vocabulary Help — Tap any word for a child-friendly definition, syllable breakdown, and pronunciation
• Comprehension Questions — AI-generated questions test understanding after each reading session
• Badges & Streaks — Keep kids motivated with achievements like Bookworm, Accuracy Star, and Reading Champion
• Parent & Teacher Dashboard — Monitor your child's reading progress and identify areas for improvement

📊 READING LEVELS
Passages are categorized by difficulty:
• Beginner (Grades 1-2)
• Intermediate (Grades 3-4)
• Advanced (Grades 5-8)

🎯 SUBSCRIPTION PLANS
• Free: 3 sessions/day, beginner passages, basic AI tutor
• Premium ($7.99/mo): Unlimited sessions, all passages, full AI features, progress reports
• Family ($14.99/mo): Everything in Premium for up to 5 family members

🔒 SAFE FOR KIDS
• COPPA compliant — we take children's privacy seriously
• No ads, ever
• Audio is processed in real-time and never stored
• No social features or external links

Perfect for students, parents, and teachers who want to make reading practice engaging and effective.

Download My Reading Buddy today and watch your child's reading skills soar! 🚀

---

## Keywords (100 chars total, comma-separated)
reading,tutor,kids,children,phonics,fluency,education,literacy,read aloud,speech,AI,learning

---

## Category
- **Primary**: Education
- **Secondary**: Kids (ages 5-8)

---

## Age Rating
- **Apple**: 4+ (No objectionable content)
- **Google Play**: Everyone (ESRB: E)
- **Made for Kids**: Yes
- **Target Age**: 5-14

---

## Content Rating Questionnaire Answers
- Violence: None
- Sexual Content: None
- Profanity: None
- Drugs/Alcohol: None
- Gambling: None
- Horror: None
- User-Generated Content: None (AI-generated educational content only)
- In-App Purchases: Yes (Subscriptions)
- Ads: No

---

## Required URLs
- **Privacy Policy**: In-app at /privacy (host at https://myreadingbuddy.app/privacy for store listing)
- **Terms of Service**: In-app at /terms (host at https://myreadingbuddy.app/terms for store listing)
- **Support URL**: In-app at /support (use mailto:support@myreadingbuddy.app)
- **Marketing Website**: https://myreadingbuddy.app (need to create)

---

## Promotional Text (170 chars - can be updated without new build)
New! AI-powered reading tutor for kids. Practice reading aloud, track progress, and earn badges. Try free today!

---

## What's New (Release Notes)
Version 1.0.0 - Initial Release
• Read aloud with AI-powered speech recognition
• 8 leveled reading passages (Grades 1-8)
• Real-time accuracy and fluency tracking
• AI tutor Reedy for encouragement and help
• Vocabulary help with tap-to-learn
• Progress dashboard with badges and streaks
• Parent & teacher monitoring
• Free, Premium, and Family subscription plans

---

## Screenshots Needed

### iPhone (6.7" - iPhone 15 Pro Max) — Required
1. **Landing Page** — "My Reading Buddy" with feature cards
2. **Reading Library** — Showing 8 passages with filters
3. **Reading Screen** — Active reading with word highlighting
4. **Progress Dashboard** — Stats, metrics, and badges
5. **AI Tutor** — Vocabulary help or tutor chat

### iPad (12.9" - iPad Pro) — If supporting tablets
Same 5 screenshots at iPad resolution

### Android — Google Play
Same 5 screenshots, minimum 2 required

---

## App Review Notes for Apple

**Demo Account:**
Email: testchild456@test.com
Password: password123

**Notes for Reviewer:**
- This app is designed for children ages 5-14 to practice reading aloud
- Speech recognition requires microphone permission (used only during active reading sessions)
- Audio is processed in real-time and never stored on our servers
- The app offers auto-renewable subscriptions managed through RevenueCat
- AI features use OpenAI for educational content generation only
- The app is COPPA compliant

---

## iOS Permissions Needed
| Permission | Usage Description |
|---|---|
| Microphone | Practice reading aloud with speech feedback |

## Android Permissions Needed
| Permission | Description |
|---|---|
| RECORD_AUDIO | Speech recognition for reading practice |
| INTERNET | Online features and AI tutor |

---

## Pre-Submission Checklist

- [ ] Update bundle identifier in app.json
- [ ] Set app version (currently 1.0.0)
- [ ] Add app icons (1024x1024 for iOS, 512x512 for Android)
- [ ] Add splash screen with brand colors
- [ ] Test on physical iPhone and Android device
- [ ] Take all required screenshots
- [ ] Host Privacy Policy at a public URL
- [ ] Host Terms of Service at a public URL
- [ ] Set up App Store Connect / Google Play Console
- [ ] Configure RevenueCat with production API keys
- [ ] Create production backend deployment
- [ ] Run `eas build` for production builds
- [ ] Submit for review

---

## Build Commands (EAS)
```bash
# Install EAS CLI
npm install -g eas-cli

# Login to Expo
eas login

# Configure project
eas build:configure

# Build for iOS
eas build --platform ios

# Build for Android
eas build --platform android

# Submit to App Store
eas submit --platform ios

# Submit to Play Store  
eas submit --platform android
```
