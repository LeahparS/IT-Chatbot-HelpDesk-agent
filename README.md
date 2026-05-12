# IT Helpdesk AI 🖥

An AI-powered IT helpdesk app for hardware troubleshooting, software support (Microsoft 365, Google Workspace, Slack, Zoom, RingCentral), and hardware purchase recommendations.

---

## 🚀 Quick Start (Local Development)

### Prerequisites
- [Node.js](https://nodejs.org/) v18 or higher
- An [Anthropic API key](https://console.anthropic.com)

### Steps

```bash
# 1. Install dependencies
npm install

# 2. Start the dev server
npm run dev

# 3. Open your browser at http://localhost:5173
```

Enter your Anthropic API key when prompted. It's stored only in your browser's localStorage.

---

## ☁️ Deploy to Vercel (Recommended — Free)

1. Push this folder to a GitHub repository
2. Go to [vercel.com](https://vercel.com) and sign in with GitHub
3. Click **"Add New Project"** → import your repo
4. Leave all settings as default — Vercel auto-detects Vite
5. Click **Deploy**
6. Your app is live at `https://your-app-name.vercel.app` in ~60 seconds

---

## ☁️ Deploy to Netlify (Alternative — Free)

1. Push this folder to a GitHub repository
2. Go to [netlify.com](https://netlify.com) and sign in
3. Click **"Add new site"** → **"Import an existing project"**
4. Connect your GitHub repo
5. Build command: `npm run build` | Publish directory: `dist`
6. Click **Deploy site**

---

## 🏗 Project Structure

```
it-helpdesk/
├── index.html                  # HTML entry point
├── vite.config.js              # Vite configuration
├── package.json                # Dependencies
├── vercel.json                 # Vercel deployment config
├── netlify.toml                # Netlify deployment config
└── src/
    ├── main.jsx                # React entry point
    ├── App.jsx                 # Root component (API key gate)
    ├── index.css               # Global styles
    └── components/
        ├── ApiKeyGate.jsx      # API key entry screen
        └── ITHelpdesk.jsx      # Main chat interface
```

---

## 💡 For a SaaS Product (Next Steps)

If you want to charge users instead of having them bring their own API key:

1. **Move the API key to a backend** — Create a simple Express or Next.js API route that holds your Anthropic key server-side
2. **Add authentication** — Use [Clerk](https://clerk.dev) or [Auth0](https://auth0.com) for user login
3. **Add billing** — Use [Stripe](https://stripe.com) or [Lemon Squeezy](https://lemonsqueezy.com) for subscriptions
4. **Upgrade to Next.js** — Better for server-side API key handling

---

## 📄 License

MIT — free to use, modify, and sell.
