# Pranathi Kiara — Premium Landing Page

High-performance landing page for **Pranathi Kiara** (Tellapur, Hyderabad).

## Stack

- HTML5 + CSS3 + **Bootstrap 5**
- **GSAP** + ScrollTrigger (motion)
- **Lenis** (smooth scroll)
- **PhotoSwipe 5** (gallery)
- **OGL** WebGL hero (progressive enhancement)
- **PHP 8** enquiry API + PHPMailer SMTP

## Local setup (XAMPP)

1. Ensure this folder is at `E:\xampp\htdocs\kiara`
2. Start Apache in XAMPP
3. Open `http://localhost/kiara/`
4. Copy `api/config.sample.php` → `api/config.php` and set SMTP + reCAPTCHA secret
5. Place brochure PDF at `brochure/kiara-brochure.pdf`

## Lead flow

Forms POST JSON to `api/enquiry.php`:

- Validates name, Indian mobile, email, configuration
- Honeypot + IP rate limit
- reCAPTCHA v3 (skippable in local `config.php`)
- Emails `sales@` / CC `salesmanager@` via SMTP when password is set
- Always appends a backup row to `leads/leads.csv`

## Deploy

Upload the project to the host folder or subdomain.  
After go-live, enable the 301 from `kiara.php` in `.htaccess`.
