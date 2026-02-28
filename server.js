// ==================== DEPENDENCIES ====================
// Install required packages:
// npm install express cors body-parser nodemailer express-rate-limit helmet dotenv @supabase/supabase-js

const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const nodemailer = require('nodemailer');
const rateLimit = require('express-rate-limit');
const helmet = require('helmet');
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

// ==================== SUPABASE CLIENT ====================
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.warn('⚠️  Supabase env vars missing — DB saving disabled.');
}

const supabase = supabaseUrl && supabaseKey
    ? createClient(supabaseUrl, supabaseKey)
    : null;

const app = express();
const PORT = process.env.PORT || 3000;

// ==================== MIDDLEWARE ====================

// Security
app.use(helmet());

// CORS
app.use(cors({
    origin: process.env.ALLOWED_ORIGINS ? process.env.ALLOWED_ORIGINS.split(',') : '*',
    methods: ['POST'],
    credentials: true
}));

// Body parser
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Rate limiting - prevent spam
const limiter = rateLimit({
    windowMs: 5 * 60 * 1000, // 5 minutes
    max: 3, // limit each IP to 3 requests per windowMs
    message: {
        success: false,
        message: 'Too many submissions from this IP, please try again later.'
    }
});

// ==================== EMAIL CONFIGURATION ====================

// Email transporter setup
const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: process.env.SMTP_PORT || 587,
    secure: false, // true for 465, false for other ports
    auth: {
        user: process.env.EMAIL_USER, // Your email
        pass: process.env.EMAIL_PASSWORD // Your email password or app password
    }
});

// Verify email configuration
transporter.verify((error, success) => {
    if (error) {
        console.error('Email configuration error:', error);
    } else {
        console.log('✅ Email server is ready to send messages');
    }
});

// ==================== VALIDATION HELPER ====================

const validateContactForm = (data) => {
    const errors = [];

    // Required fields
    if (!data.name || data.name.trim().length < 2) {
        errors.push('Name must be at least 2 characters');
    }

    if (!data.email || !isValidEmail(data.email)) {
        errors.push('Valid email is required');
    }

    if (!data.phone || !isValidPhone(data.phone)) {
        errors.push('Valid phone number is required');
    }

    if (!data.service) {
        errors.push('Please select a service');
    }

    if (!data.message || data.message.trim().length < 10) {
        errors.push('Message must be at least 10 characters');
    }

    // Spam detection - honeypot field
    if (data.website) {
        errors.push('Spam detected');
    }

    return errors;
};

const isValidEmail = (email) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
};

const isValidPhone = (phone) => {
    const re = /^[0-9+\-\s()]{10,}$/;
    return re.test(phone);
};

const sanitizeInput = (input) => {
    return input.toString().trim().replace(/[<>]/g, '');
};

// ==================== SERVICE NAMES ====================

const serviceNames = {
    'career-guidance': 'Career Guidance',
    'registration': 'Registration Service',
    'allotment': 'Allotment Service',
    'general': 'General Inquiry'
};

// ==================== EMAIL TEMPLATES ====================

const getAdminEmailTemplate = (data) => {
    const serviceName = serviceNames[data.service] || data.service;

    return `
    <!DOCTYPE html>
    <html>
    <head>
        <style>
            body {
                font-family: Arial, sans-serif;
                line-height: 1.6;
                color: #333;
            }
            .container {
                max-width: 600px;
                margin: 0 auto;
                padding: 20px;
                background-color: #f8f9fa;
            }
            .header {
                background: linear-gradient(135deg, #541720 0%, #7a2430 100%);
                color: white;
                padding: 30px;
                text-align: center;
                border-radius: 8px 8px 0 0;
            }
            .content {
                background: white;
                padding: 30px;
                border-radius: 0 0 8px 8px;
            }
            .field {
                margin-bottom: 20px;
                padding: 15px;
                background: #f8f9fa;
                border-radius: 5px;
                border-left: 4px solid #D4AC0D;
            }
            .label {
                font-weight: bold;
                color: #541720;
                margin-bottom: 5px;
            }
            .value {
                color: #333;
            }
            .footer {
                text-align: center;
                padding: 20px;
                color: #6c757d;
                font-size: 12px;
            }
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <h1>🎓 New Contact Form Submission</h1>
                <p>My Eduविद्या</p>
            </div>
            <div class="content">
                <p>You have received a new message from your website contact form.</p>
                
                <div class="field">
                    <div class="label">Name:</div>
                    <div class="value">${data.name}</div>
                </div>
                
                <div class="field">
                    <div class="label">Email:</div>
                    <div class="value"><a href="mailto:${data.email}">${data.email}</a></div>
                </div>
                
                <div class="field">
                    <div class="label">Phone:</div>
                    <div class="value"><a href="tel:${data.phone}">${data.phone}</a></div>
                </div>
                
                <div class="field">
                    <div class="label">Service Interested In:</div>
                    <div class="value">${serviceName}</div>
                </div>
                
                <div class="field">
                    <div class="label">Message:</div>
                    <div class="value">${data.message}</div>
                </div>
                
                <div class="field">
                    <div class="label">Submitted At:</div>
                    <div class="value">${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}</div>
                </div>
            </div>
            <div class="footer">
                <p>This email was sent from the contact form on My Eduविद्या</p>
                <p>© ${new Date().getFullYear()} My Eduविद्या. All rights reserved.</p>
            </div>
        </div>
    </body>
    </html>
    `;
};

const getUserEmailTemplate = (data) => {
    const serviceName = serviceNames[data.service] || data.service;

    return `
    <!DOCTYPE html>
    <html>
    <head>
        <style>
            body {
                font-family: Arial, sans-serif;
                line-height: 1.6;
                color: #333;
            }
            .container {
                max-width: 600px;
                margin: 0 auto;
                padding: 20px;
                background-color: #f8f9fa;
            }
            .header {
                background: linear-gradient(135deg, #541720 0%, #7a2430 100%);
                color: white;
                padding: 30px;
                text-align: center;
                border-radius: 8px 8px 0 0;
            }
            .content {
                background: white;
                padding: 30px;
                border-radius: 0 0 8px 8px;
            }
            .footer {
                text-align: center;
                padding: 20px;
                color: #6c757d;
                font-size: 12px;
            }
            .button {
                display: inline-block;
                padding: 12px 30px;
                background: #D4AC0D;
                color: #541720;
                text-decoration: none;
                border-radius: 25px;
                font-weight: bold;
                margin-top: 20px;
            }
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <h1>🎓 Thank You for Reaching Out!</h1>
            </div>
            <div class="content">
                <p>Dear ${data.name},</p>
                
                <p>Thank you for contacting <strong>My Eduविद्या</strong>!</p>
                
                <p>We have received your inquiry regarding <strong>${serviceName}</strong> and one of our expert counselors will get back to you within 24 hours.</p>
                
                <p><strong>What happens next?</strong></p>
                <ul>
                    <li>Our team will review your query</li>
                    <li>A dedicated counselor will contact you</li>
                    <li>You'll receive personalized guidance for your career journey</li>
                </ul>
                
                <p>In the meantime, feel free to explore our website or call us at <strong>+91 73899 62193</strong> for immediate assistance.</p>
                
                <center>
                    <a href="https://www.myeduvidya.in" class="button">Visit Our Website</a>
                </center>
                
                <p style="margin-top: 30px;">
                    Best regards,<br>
                    <strong>The My Eduविद्या Team</strong><br>
                    23 Years of Excellence in Career Counseling
                </p>
            </div>
            <div class="footer">
                <p><strong>Contact Us:</strong></p>
                <p>📞 +91 73899 62193 | 📧 info@myeduvidya.in</p>
                <p>📍 E-2/244 Arera Colony, Bhopal, 462016</p>
                <p>© ${new Date().getFullYear()} My Eduविद्या. All rights reserved.</p>
            </div>
        </div>
    </body>
    </html>
    `;
};

// ==================== ROUTES ====================

// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'OK', message: 'Server is running' });
});

// Contact form submission
app.post('/api/contact', limiter, async (req, res) => {
    try {
        // Validate input
        const errors = validateContactForm(req.body);

        if (errors.length > 0) {
            return res.status(400).json({
                success: false,
                message: 'Validation failed',
                errors: errors
            });
        }

        // Sanitize data
        const formData = {
            name: sanitizeInput(req.body.name),
            email: sanitizeInput(req.body.email),
            phone: sanitizeInput(req.body.phone),
            service: sanitizeInput(req.body.service),
            message: sanitizeInput(req.body.message)
        };

        // Send email to admin
        const adminMailOptions = {
            from: `"My Eduविद्या Contact Form" <${process.env.EMAIL_USER}>`,
            to: process.env.ADMIN_EMAIL || 'info@myeduvidya.in',
            cc: process.env.CC_EMAIL || 'support@myeduvidya.in',
            subject: `New Contact Form Submission - ${serviceNames[formData.service] || formData.service}`,
            html: getAdminEmailTemplate(formData),
            replyTo: formData.email
        };

        // Send auto-reply to user
        const userMailOptions = {
            from: `"My Eduविद्या" <${process.env.EMAIL_USER}>`,
            to: formData.email,
            subject: 'Thank you for contacting My Eduविद्या',
            html: getUserEmailTemplate(formData)
        };

        // Save to Supabase
        if (supabase) {
            const { error: dbError } = await supabase
                .from('contact_submissions')
                .insert([{
                    name: formData.name,
                    email: formData.email,
                    phone: formData.phone,
                    service: formData.service,
                    message: formData.message
                }]);

            if (dbError) {
                console.error('⚠️  Supabase insert error:', dbError.message);
            } else {
                console.log(`🗄️  Saved to Supabase: ${formData.name}`);
            }
        }

        // Send both emails (non-blocking if SMTP not configured)
        try {
            await Promise.all([
                transporter.sendMail(adminMailOptions),
                transporter.sendMail(userMailOptions)
            ]);
        } catch (emailError) {
            console.error('📧 Email send error (data was saved to DB):', emailError.message);
        }

        // Log submission
        console.log(`✅ Contact form submitted by ${formData.name} (${formData.email})`);

        res.status(200).json({
            success: true,
            message: 'Thank you! Your message has been sent successfully. We will contact you soon.'
        });

    } catch (error) {
        console.error('Error processing contact form:', error);

        res.status(500).json({
            success: false,
            message: 'Sorry, there was an error sending your message. Please try again or call us directly.'
        });
    }
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'Endpoint not found'
    });
});

// Error handler
app.use((err, req, res, next) => {
    console.error('Server error:', err);
    res.status(500).json({
        success: false,
        message: 'Internal server error'
    });
});

// ==================== START SERVER ====================

app.listen(PORT, () => {
    console.log(`
    ╔══════════════════════════════════════════════╗
    ║                                              ║
    ║   🎓 My Eduविद्या Backend Server           ║
    ║                                              ║
    ║   Server running on port ${PORT}              ║
    ║   Environment: ${process.env.NODE_ENV || 'development'}                   ║
    ║                                              ║
    ║   API Endpoints:                             ║
    ║   GET  /health      - Health check           ║
    ║   POST /api/contact - Contact form           ║
    ║                                              ║
    ╚══════════════════════════════════════════════╝
    `);
});

module.exports = app;
