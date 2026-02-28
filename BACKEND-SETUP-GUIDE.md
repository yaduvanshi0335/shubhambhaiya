# My Eduविद्या - Backend Setup Guide

## 📋 Table of Contents
1. [Overview](#overview)
2. [Backend Options](#backend-options)
3. [Option 1: PHP Backend](#option-1-php-backend)
4. [Option 2: Node.js Backend](#option-2-nodejs-backend)
5. [Frontend Integration](#frontend-integration)
6. [Deployment](#deployment)
7. [Testing](#testing)
8. [Troubleshooting](#troubleshooting)

---

## 🎯 Overview

You have been provided with TWO backend solutions:

1. **PHP Backend** - Simple, works on most shared hosting
2. **Node.js Backend** - Modern, scalable, better features

Choose the one that fits your hosting environment.

---

## 🔧 Backend Options

### **Option 1: PHP Backend** ✅ RECOMMENDED FOR BEGINNERS

**Pros:**
- ✅ Works on most shared hosting (GoDaddy, Hostinger, Bluehost, etc.)
- ✅ No installation required
- ✅ Simple to setup
- ✅ Lower cost

**Cons:**
- ❌ Basic features
- ❌ Less scalable

**File:** `contact-handler.php`

---

### **Option 2: Node.js Backend** ✅ RECOMMENDED FOR ADVANCED

**Pros:**
- ✅ Modern and scalable
- ✅ Better performance
- ✅ More control
- ✅ Better error handling
- ✅ Rate limiting built-in

**Cons:**
- ❌ Requires Node.js hosting (VPS, Heroku, etc.)
- ❌ Slightly more complex setup
- ❌ May cost more

**Files:** `server.js`, `package.json`, `.env`

---

## 🚀 Option 1: PHP Backend Setup

### Step 1: Configure the PHP File

Open `contact-handler.php` and update these lines:

```php
// Line 5-7: Update email addresses
$to_email = "info@myeduvidya.in";        // Your main email
$cc_email = "support@myeduvidya.in";     // CC email (optional)
$from_email = "noreply@myeduvidya.in";   // Sender email
```

### Step 2: Upload to Server

Upload `contact-handler.php` to your web hosting:

```
public_html/
├── index.html
├── style.css
├── script.js
└── contact-handler.php
```

### Step 3: Update Frontend

In your `script.js`, update the API URL (around line 95):

```javascript
const API_URL = 'https://www.myeduvidya.in/contact-handler.php';
```

### Step 4: Test

1. Open your website
2. Fill out the contact form
3. Submit
4. Check your email inbox

**Done!** ✅

---

## 🚀 Option 2: Node.js Backend Setup

### Prerequisites

You need:
- Node.js 14+ installed
- npm (comes with Node.js)
- A VPS, cloud hosting, or Heroku account

### Step 1: Install Node.js

**On Ubuntu/Debian:**
```bash
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs
```

**On Windows/Mac:**
Download from https://nodejs.org

**Verify installation:**
```bash
node --version
npm --version
```

### Step 2: Setup Project

```bash
# Create project directory
mkdir myeduvidya-backend
cd myeduvidya-backend

# Copy the backend files
# - server.js
# - package.json
# - .env.example

# Rename .env.example to .env
cp .env.example .env
```

### Step 3: Configure Environment Variables

Edit `.env` file:

```env
PORT=3000
NODE_ENV=production

# Gmail SMTP Settings
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password

ADMIN_EMAIL=info@myeduvidya.in
CC_EMAIL=support@myeduvidya.in

ALLOWED_ORIGINS=https://www.myeduvidya.in,https://myeduvidya.in
```

### Step 4: Get Gmail App Password

1. Go to Google Account: https://myaccount.google.com
2. Navigate to Security → 2-Step Verification
3. Scroll to "App passwords"
4. Select app: "Mail"
5. Select device: "Other (Custom name)" → Type "My Eduvidya Backend"
6. Click "Generate"
7. Copy the 16-character password
8. Paste into `.env` as `EMAIL_PASSWORD`

### Step 5: Install Dependencies

```bash
npm install
```

This installs:
- express (web server)
- nodemailer (email sending)
- cors (cross-origin support)
- helmet (security)
- dotenv (environment variables)
- express-rate-limit (spam protection)

### Step 6: Run Server

**Development mode:**
```bash
npm run dev
```

**Production mode:**
```bash
npm start
```

You should see:
```
╔══════════════════════════════════════════════╗
║   🎓 My Eduविद्या Backend Server           ║
║   Server running on port 3000                ║
╚══════════════════════════════════════════════╝
```

### Step 7: Keep Server Running (Production)

Use PM2 process manager:

```bash
# Install PM2
npm install -g pm2

# Start server
pm2 start server.js --name myeduvidya-backend

# Save configuration
pm2 save

# Setup auto-restart on server reboot
pm2 startup
```

### Step 8: Update Frontend

In your `script.js`, update the API URL:

```javascript
const API_URL = window.location.hostname === 'localhost' 
  ? 'http://localhost:3000/api/contact'
  : 'https://api.myeduvidya.in/api/contact';
```

---

## 🔗 Frontend Integration

### Replace Your script.js

Replace your current `script.js` with `script-with-backend.js` provided.

The new script includes:
- ✅ Backend API connection
- ✅ Loading states
- ✅ Error handling
- ✅ Success notifications
- ✅ Form validation

### Update API URL

Edit line 95 in the new script.js:

**For PHP Backend:**
```javascript
const API_URL = 'https://www.myeduvidya.in/contact-handler.php';
```

**For Node.js Backend:**
```javascript
const API_URL = 'https://api.myeduvidya.in/api/contact';
```

---

## 🌐 Deployment

### Deploy PHP Backend

#### Shared Hosting (cPanel)

1. Login to cPanel
2. Go to File Manager
3. Upload `contact-handler.php` to `public_html`
4. Set permissions to 644
5. Test at: `https://yourdomain.com/contact-handler.php`

#### Common Hosts
- GoDaddy: Works ✅
- Hostinger: Works ✅
- Bluehost: Works ✅
- SiteGround: Works ✅

---

### Deploy Node.js Backend

#### Option A: Heroku (Free/Paid)

```bash
# Install Heroku CLI
npm install -g heroku

# Login
heroku login

# Create app
heroku create myeduvidya-api

# Set environment variables
heroku config:set EMAIL_USER=your-email@gmail.com
heroku config:set EMAIL_PASSWORD=your-app-password
heroku config:set ADMIN_EMAIL=info@myeduvidya.in

# Deploy
git init
git add .
git commit -m "Initial commit"
git push heroku master

# Open app
heroku open
```

Your API will be at: `https://myeduvidya-api.herokuapp.com/api/contact`

---

#### Option B: DigitalOcean (Paid, $5/month)

1. Create a Droplet (Ubuntu)
2. SSH into server
3. Install Node.js
4. Clone/upload your code
5. Install dependencies: `npm install`
6. Setup PM2: `pm2 start server.js`
7. Setup Nginx as reverse proxy
8. Setup SSL with Let's Encrypt

---

#### Option C: Vercel (Free)

```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
vercel

# Follow prompts
```

---

#### Option D: AWS EC2, Google Cloud, Azure

Similar to DigitalOcean setup.

---

## 🧪 Testing

### Test PHP Backend

1. **Direct test:**
   ```bash
   curl -X POST https://yourdomain.com/contact-handler.php \
     -H "Content-Type: application/json" \
     -d '{
       "name": "Test User",
       "email": "test@example.com",
       "phone": "1234567890",
       "service": "career-guidance",
       "message": "This is a test"
     }'
   ```

2. **Expected response:**
   ```json
   {
     "success": true,
     "message": "Thank you! Your message has been sent successfully."
   }
   ```

### Test Node.js Backend

1. **Health check:**
   ```bash
   curl https://api.myeduvidya.in/health
   ```

2. **Contact form test:**
   ```bash
   curl -X POST https://api.myeduvidya.in/api/contact \
     -H "Content-Type: application/json" \
     -d '{
       "name": "Test User",
       "email": "test@example.com",
       "phone": "1234567890",
       "service": "career-guidance",
       "message": "This is a test"
     }'
   ```

### Test from Website

1. Open browser console (F12)
2. Fill out contact form
3. Submit
4. Check console for:
   - Request sent
   - Response received
   - No errors

---

## 🔒 Security Features

Both backends include:

✅ **Input validation**
✅ **XSS prevention**
✅ **SQL injection prevention**
✅ **Rate limiting** (3 submissions per 5 minutes)
✅ **Spam protection** (honeypot field)
✅ **Email sanitization**
✅ **CORS protection**

---

## 📧 Email Configuration

### Gmail Settings

1. **Enable 2-Step Verification**
2. **Generate App Password**
3. **Use App Password in backend config**

### Alternative Email Services

#### SendGrid (Recommended for high volume)
```env
SMTP_HOST=smtp.sendgrid.net
SMTP_PORT=587
EMAIL_USER=apikey
EMAIL_PASSWORD=your-sendgrid-api-key
```

#### Mailgun
```env
SMTP_HOST=smtp.mailgun.org
SMTP_PORT=587
EMAIL_USER=postmaster@your-domain.mailgun.org
EMAIL_PASSWORD=your-mailgun-password
```

#### Your Domain Email (cPanel)
```env
SMTP_HOST=mail.yourdomain.com
SMTP_PORT=587
EMAIL_USER=noreply@yourdomain.com
EMAIL_PASSWORD=your-email-password
```

---

## 🐛 Troubleshooting

### Problem: Emails not sending

**Solution 1:** Check Gmail settings
- Enable "Less secure app access" (if not using app password)
- Use App Password instead of regular password

**Solution 2:** Check spam folder

**Solution 3:** Try different SMTP service (SendGrid, Mailgun)

### Problem: CORS error in browser

**PHP Solution:**
Uncomment these lines in `contact-handler.php`:
```php
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
```

**Node.js Solution:**
Update `ALLOWED_ORIGINS` in `.env`:
```env
ALLOWED_ORIGINS=https://www.myeduvidya.in,https://myeduvidya.in
```

### Problem: Rate limit hit too quickly

Edit rate limit settings:

**PHP:** Line 46
```php
$rate_limit_duration = 600; // 10 minutes instead of 5
```

**Node.js:** Line 31-33
```javascript
const limiter = rateLimit({
    windowMs: 10 * 60 * 1000, // 10 minutes
    max: 5 // 5 requests per windowMs
});
```

### Problem: Port already in use (Node.js)

```bash
# Find process on port 3000
lsof -i :3000

# Kill it
kill -9 PID

# Or use different port
PORT=3001 npm start
```

---

## 📊 Monitoring

### Check Logs (Node.js)

```bash
# PM2 logs
pm2 logs myeduvidya-backend

# Last 100 lines
pm2 logs myeduvidya-backend --lines 100

# Clear logs
pm2 flush
```

### Check Server Status

```bash
pm2 status
pm2 monit
```

---

## 🎯 Next Steps

After backend is working:

1. ✅ Test thoroughly
2. ✅ Setup monitoring (UptimeRobot, Pingdom)
3. ✅ Setup backups
4. ✅ Configure SSL certificate
5. ✅ Add Google reCAPTCHA (optional)
6. ✅ Setup database for storing submissions (optional)
7. ✅ Add SMS notifications (optional)

---

## 📞 Support

If you need help:

1. Check error logs
2. Review this documentation
3. Google the error message
4. Check StackOverflow
5. Contact your hosting support

---

## ✅ Checklist

### PHP Backend Setup
- [ ] Updated email addresses in contact-handler.php
- [ ] Uploaded to web hosting
- [ ] Updated API_URL in script.js
- [ ] Tested form submission
- [ ] Checked email inbox
- [ ] Checked spam folder

### Node.js Backend Setup
- [ ] Installed Node.js
- [ ] Created project directory
- [ ] Configured .env file
- [ ] Generated Gmail app password
- [ ] Installed dependencies (npm install)
- [ ] Started server (npm start)
- [ ] Setup PM2 for production
- [ ] Updated API_URL in script.js
- [ ] Tested API endpoint
- [ ] Configured domain/subdomain

---

## 🎉 Conclusion

Your backend is now ready! Users can submit the contact form and you'll receive emails with their inquiries.

**Remember to:**
- Test regularly
- Monitor email delivery
- Keep server updated
- Check logs for errors
- Respond to inquiries promptly

**Good luck with your website! 🎓**

---

**Created for:** My Eduविद्या
**Date:** February 2026
**Version:** 1.0.0
