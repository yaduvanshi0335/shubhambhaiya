<?php
// ==================== CONFIGURATION ====================
// Email configuration
$to_email = "info@myeduvidya.in"; // Your email address
$cc_email = "support@myeduvidya.in"; // CC email (optional)
$website_name = "My Eduविद्या";
$from_email = "noreply@myeduvidya.in"; // Sender email

// CORS Headers (if needed for cross-origin requests)
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');
header('Content-Type: application/json');

// ==================== SECURITY & VALIDATION ====================

// Check if request method is POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode([
        'success' => false,
        'message' => 'Method not allowed. Please use POST.'
    ]);
    exit;
}

// Get POST data
$data = json_decode(file_get_contents('php://input'), true);

// If JSON decode fails, try regular POST
if (!$data) {
    $data = $_POST;
}

// Validate required fields
$required_fields = ['name', 'email', 'phone', 'service', 'message'];
$errors = [];

foreach ($required_fields as $field) {
    if (empty($data[$field])) {
        $errors[] = ucfirst($field) . ' is required';
    }
}

// Validate email format
if (!empty($data['email']) && !filter_var($data['email'], FILTER_VALIDATE_EMAIL)) {
    $errors[] = 'Invalid email format';
}

// Validate phone number (basic validation)
if (!empty($data['phone']) && !preg_match('/^[0-9+\-\s()]{10,}$/', $data['phone'])) {
    $errors[] = 'Invalid phone number format';
}

// Check for errors
if (!empty($errors)) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => 'Validation failed',
        'errors' => $errors
    ]);
    exit;
}

// ==================== SANITIZE INPUT ====================
$name = htmlspecialchars(strip_tags(trim($data['name'])));
$email = filter_var(trim($data['email']), FILTER_SANITIZE_EMAIL);
$phone = htmlspecialchars(strip_tags(trim($data['phone'])));
$service = htmlspecialchars(strip_tags(trim($data['service'])));
$message = htmlspecialchars(strip_tags(trim($data['message'])));

// ==================== SPAM PROTECTION ====================

// Simple honeypot check (add a hidden field in your form)
if (!empty($data['website'])) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => 'Spam detected'
    ]);
    exit;
}

// Rate limiting - check if IP has submitted recently
$ip_address = $_SERVER['REMOTE_ADDR'];
$rate_limit_file = 'rate_limit.json';
$rate_limit_duration = 300; // 5 minutes in seconds

if (file_exists($rate_limit_file)) {
    $rate_data = json_decode(file_get_contents($rate_limit_file), true);
    if (isset($rate_data[$ip_address])) {
        $time_diff = time() - $rate_data[$ip_address];
        if ($time_diff < $rate_limit_duration) {
            http_response_code(429);
            echo json_encode([
                'success' => false,
                'message' => 'Please wait ' . ($rate_limit_duration - $time_diff) . ' seconds before submitting again'
            ]);
            exit;
        }
    }
}

// Update rate limit data
$rate_data[$ip_address] = time();
file_put_contents($rate_limit_file, json_encode($rate_data));

// ==================== EMAIL CONTENT ====================

// Service name mapping
$service_names = [
    'career-guidance' => 'Career Guidance',
    'registration' => 'Registration Service',
    'allotment' => 'Allotment Service',
    'general' => 'General Inquiry'
];
$service_name = isset($service_names[$service]) ? $service_names[$service] : $service;

// Email subject
$subject = "New Contact Form Submission - $service_name";

// HTML email body
$email_body = "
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
    <div class='container'>
        <div class='header'>
            <h1>🎓 New Contact Form Submission</h1>
            <p>$website_name</p>
        </div>
        <div class='content'>
            <p>You have received a new message from your website contact form.</p>
            
            <div class='field'>
                <div class='label'>Name:</div>
                <div class='value'>$name</div>
            </div>
            
            <div class='field'>
                <div class='label'>Email:</div>
                <div class='value'><a href='mailto:$email'>$email</a></div>
            </div>
            
            <div class='field'>
                <div class='label'>Phone:</div>
                <div class='value'><a href='tel:$phone'>$phone</a></div>
            </div>
            
            <div class='field'>
                <div class='label'>Service Interested In:</div>
                <div class='value'>$service_name</div>
            </div>
            
            <div class='field'>
                <div class='label'>Message:</div>
                <div class='value'>$message</div>
            </div>
            
            <div class='field'>
                <div class='label'>Submitted From:</div>
                <div class='value'>IP: $ip_address</div>
            </div>
            
            <div class='field'>
                <div class='label'>Date & Time:</div>
                <div class='value'>" . date('F j, Y, g:i a') . "</div>
            </div>
        </div>
        <div class='footer'>
            <p>This email was sent from the contact form on $website_name</p>
            <p>© " . date('Y') . " My Eduविद्या. All rights reserved.</p>
        </div>
    </div>
</body>
</html>
";

// Plain text version for email clients that don't support HTML
$plain_text = "
New Contact Form Submission - $website_name

Name: $name
Email: $email
Phone: $phone
Service: $service_name
Message: $message

IP Address: $ip_address
Date: " . date('F j, Y, g:i a') . "
";

// ==================== SEND EMAIL ====================

// Email headers
$headers = [
    'MIME-Version: 1.0',
    'Content-Type: text/html; charset=UTF-8',
    'From: ' . $website_name . ' <' . $from_email . '>',
    'Reply-To: ' . $name . ' <' . $email . '>',
    'X-Mailer: PHP/' . phpversion()
];

// Add CC if provided
if (!empty($cc_email)) {
    $headers[] = 'Cc: ' . $cc_email;
}

$headers = implode("\r\n", $headers);

// Send email
$mail_sent = mail($to_email, $subject, $email_body, $headers);

// ==================== SAVE TO DATABASE (OPTIONAL) ====================
// Uncomment this section if you want to save submissions to a file or database

/*
$submission = [
    'name' => $name,
    'email' => $email,
    'phone' => $phone,
    'service' => $service,
    'message' => $message,
    'ip' => $ip_address,
    'timestamp' => date('Y-m-d H:i:s')
];

// Save to JSON file
$submissions_file = 'submissions.json';
$submissions = [];

if (file_exists($submissions_file)) {
    $submissions = json_decode(file_get_contents($submissions_file), true);
}

$submissions[] = $submission;
file_put_contents($submissions_file, json_encode($submissions, JSON_PRETTY_PRINT));
*/

// ==================== SEND AUTO-REPLY TO USER (OPTIONAL) ====================
$auto_reply_subject = "Thank you for contacting $website_name";
$auto_reply_body = "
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
    <div class='container'>
        <div class='header'>
            <h1>🎓 Thank You for Reaching Out!</h1>
        </div>
        <div class='content'>
            <p>Dear $name,</p>
            
            <p>Thank you for contacting <strong>My Eduविद्या</strong>!</p>
            
            <p>We have received your inquiry regarding <strong>$service_name</strong> and one of our expert counselors will get back to you within 24 hours.</p>
            
            <p><strong>What happens next?</strong></p>
            <ul>
                <li>Our team will review your query</li>
                <li>A dedicated counselor will contact you</li>
                <li>You'll receive personalized guidance for your career journey</li>
            </ul>
            
            <p>In the meantime, feel free to explore our website or call us at <strong>+91 73899 62193</strong> for immediate assistance.</p>
            
            <center>
                <a href='https://www.myeduvidya.in' class='button'>Visit Our Website</a>
            </center>
            
            <p style='margin-top: 30px;'>
                Best regards,<br>
                <strong>The My Eduविद्या Team</strong><br>
                23 Years of Excellence in Career Counseling
            </p>
        </div>
        <div class='footer'>
            <p><strong>Contact Us:</strong></p>
            <p>📞 +91 73899 62193 | 📧 info@myeduvidya.in</p>
            <p>📍 E-2/244 Arera Colony, Bhopal, 462016</p>
            <p>© " . date('Y') . " My Eduविद्या. All rights reserved.</p>
        </div>
    </div>
</body>
</html>
";

$auto_reply_headers = [
    'MIME-Version: 1.0',
    'Content-Type: text/html; charset=UTF-8',
    'From: ' . $website_name . ' <' . $from_email . '>',
    'X-Mailer: PHP/' . phpversion()
];

$auto_reply_headers = implode("\r\n", $auto_reply_headers);

// Send auto-reply
mail($email, $auto_reply_subject, $auto_reply_body, $auto_reply_headers);

// ==================== RESPONSE ====================

if ($mail_sent) {
    http_response_code(200);
    echo json_encode([
        'success' => true,
        'message' => 'Thank you! Your message has been sent successfully. We will contact you soon.'
    ]);
} else {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Sorry, there was an error sending your message. Please try again or call us directly.'
    ]);
}

// ==================== LOGGING (OPTIONAL) ====================
/*
$log_entry = date('Y-m-d H:i:s') . " - $name ($email) - $service - " . ($mail_sent ? 'SUCCESS' : 'FAILED') . "\n";
file_put_contents('contact_log.txt', $log_entry, FILE_APPEND);
*/
?>
