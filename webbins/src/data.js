export const PACKAGES = [
 { id:"starter", name:"Starter", tag:"Perfect for personal websites and small projects", price:299, maint:10, pages:"Up to 5 pages", delivery:"3-5 day delivery",
   short:["Up to 5 pages","Responsive design","Basic SEO","3-5 day delivery"],
   all:["Up to 5 pages (Home, About, Services, Gallery/Portfolio, Contact)","Mobile, tablet and desktop responsive design","Contact form that sends to your email","Basic SEO (page titles, descriptions, sitemap)","Social media links","Free subdomain hosting setup","Delivered in 3-5 days","You see a live preview before paying"], best:"Personal sites, bio pages, small shops and portfolios." },
 { id:"business", name:"Business", tag:"Best for small businesses and growing companies", price:499, maint:20, pages:"Up to 10 pages", delivery:"5-10 day delivery",
   short:["Up to 10 pages","Custom design","SEO Optimized","5-10 day delivery"],
   all:["Up to 10 pages","Fully custom design that matches your brand","SEO optimized (meta tags, sitemap, speed tuning)","Services / products showcase with photos","Google Maps and social media integration","Contact and inquiry form","Image optimization for fast loading","Delivered in 5-10 days","Free subdomain hosting setup"], best:"Restaurants, cake shops, clinics, salons and local service businesses." },
 { id:"premium", name:"Premium", tag:"Advanced solution with additional features", price:999, maint:35, pages:"Up to 20 pages", delivery:"10-15 day delivery",
   short:["Up to 20 pages","Advanced features","Priority Support","10-15 day delivery"],
   all:["Up to 20 pages","Advanced features: customer login, booking or ordering, admin dashboard","Database setup for customers, orders or bookings","Live chat or messaging feature","Advanced SEO and analytics setup","Priority support via chat","Delivered in 10-15 days","Free subdomain hosting setup, custom domain on request"], best:"Businesses that need accounts, bookings, ordering or a dashboard." },
 { id:"custom", name:"Custom", tag:"Tailored for unique needs and complex projects", price:null, popular:true, delivery:"Flexible timeline",
   short:["Full customization","Dedicated support","Flexible timeline","Contact Us"],
   all:["Full customization of design and features","Dedicated one-on-one support","Flexible timeline that fits your project","Custom web applications and systems","Quotation made after we talk in chat","Payment method discussed with the owner in chat"], best:"Anything bigger or different than the three packages." }
];
export const SERVICES = [
 { id:"business", name:"Business Website", img:"svc-business.jpg", cat:"Websites", desc:"A professional website that presents your business, products and contact details.", feats:["Home, About, Services, Contact","Brand colors and logo","Inquiry form","SEO basics"] },
 { id:"ecommerce", name:"E-Commerce Website", img:"svc-ecommerce.jpg", cat:"E-Commerce", desc:"An online store where customers browse products and place orders.", feats:["Product catalog","Cart and order requests","Order management","Mobile friendly"] },
 { id:"portfolio", name:"Portfolio Website", img:"svc-portfolio.jpg", cat:"Websites", desc:"Show your work beautifully: photos, projects and a contact page.", feats:["Photo gallery","Project pages","About and resume","Contact form"] },
 { id:"landing", name:"Landing Page", img:"svc-landing.jpg", cat:"Websites", desc:"One focused page designed to promote an offer or event and get inquiries.", feats:["One-page layout","Strong call to action","Fast loading","Social links"] },
 { id:"webapp", name:"Custom Web Application", img:"svc-webapp.jpg", cat:"Design", desc:"Dashboards, booking systems and tools built around how you work.", feats:["Login and accounts","Database","Dashboard and charts","Custom features"] },
 { id:"redesign", name:"Website Redesign", img:"svc-redesign.jpg", cat:"Design", desc:"Give an old website a fresh, modern look and better performance.", feats:["New modern design","Improved layout","Faster loading","Content kept"] },
 { id:"responsive", name:"Responsive Design", img:"svc-responsive.jpg", cat:"Design", desc:"Make your site look right on phones, tablets and computers.", feats:["Mobile first","Tablet layouts","Touch friendly","Tested on devices"] },
 { id:"maintenance", name:"Website Maintenance", img:"svc-maintenance.jpg", cat:"Maintenance", desc:"Updates, fixes and backups so your site stays healthy.", feats:["Content updates","Bug fixes","Backups","Monthly check-ups"] }
];
export const PROJECTS = [
 {img:"t-cafe.jpg",name:"Moss & Oak",cat:"Restaurant",tech:"HTML, CSS, JavaScript",desc:"Cozy cafe website with menu highlights and table reservations."},
 {img:"t-dental.jpg",name:"SmileCare Dental",cat:"Business",tech:"HTML, CSS, JavaScript",desc:"Friendly clinic website with services and appointment booking."},
 {img:"t-estate.jpg",name:"Estate",cat:"Real Estate",tech:"HTML, CSS, JavaScript",desc:"Property listings with a search bar and featured homes."},
 {img:"t-skin.jpg",name:"Skin & Co",cat:"E-Commerce",tech:"HTML, CSS, JavaScript",desc:"Minimal online store with best sellers and a cart."},
 {img:"t-photo.jpg",name:"Alex Mori",cat:"Portfolio",tech:"HTML, CSS",desc:"Clean photographer portfolio with selected work."},
 {img:"t-wedding.jpg",name:"Evelyn & James",cat:"Wedding",tech:"HTML, CSS, JavaScript",desc:"Elegant wedding invitation website with RSVP."},
 {img:"proj1.jpg",name:"Alex Rivera",cat:"Portfolio",tech:"HTML, CSS, JavaScript",desc:"Dark photographer portfolio with a filterable project grid."},
 {img:"proj2.jpg",name:"Pastel & Green",cat:"Business",tech:"HTML, CSS, JavaScript",desc:"Cafe website with seasonal menu, specials and newsletter signup."},
 {img:"proj3.jpg",name:"Isla & Style",cat:"Blog",tech:"HTML, CSS, JavaScript",desc:"Fashion and lifestyle blog with featured posts and Instagram feed."},
 {img:"proj4.jpg",name:"Crumbs & Cream",cat:"Business",tech:"HTML, CSS, JavaScript",desc:"Bakery website with bestsellers, menu and an order button."},
 {img:"proj5.jpg",name:"Nord",cat:"Portfolio",tech:"HTML, CSS",desc:"Minimal interior design studio website."},
 {img:"proj6.jpg",name:"Nexora",cat:"Business",tech:"HTML, CSS, JavaScript",desc:"Corporate consulting website with services and testimonials."},
 {img:"proj7.jpg",name:"Pulse",cat:"Dashboard",tech:"HTML, CSS, JavaScript, Charts",desc:"Glass-style admin dashboard with traffic sources and recent activity."},
 {img:"proj8.jpg",name:"Analytica",cat:"Dashboard",tech:"HTML, CSS, JavaScript, Charts",desc:"Dark analytics dashboard with live revenue chart and project progress."}
];
export const BENEFITS = [["Budget friendly","Affordable one-time prices starting at $299, with no hidden fees and no monthly lock-in."],["Fully responsive","Every page is designed to look right on phones, tablets and computers."],["Built to be found","SEO basics are included in every package so customers can find you on search engines."],["Fast and light","Optimized images and clean code keep your site quick, even on slower connections."],["See before you pay","You get a live preview first and pay only after you are satisfied with the result."],["Direct chat with the developer","Share photos and files and ask questions anytime from your dashboard."]];
export const STATUSES = ["pending","approved","ongoing","completed","rejected","cancelled"];

// GRAND OPENING SALE (placeholder numbers - change them here, or in the owner dashboard: Website Content > homepage & settings)
export const SALE = { on: true, percent: 20, text: "Grand Opening Sale", ends: "" };

// Monthly maintenance ("Monthly care") plans. Prices are placeholders - edit them in the owner dashboard: Website Content > maintenance plans.
export const PLANS = [
  { id: "care-basic", name: "Basic Care", price: 10, tag: "Light upkeep for small websites", feats: ["Content and photo updates", "Bug fixes", "Monthly health check"] },
  { id: "care-standard", name: "Standard Care", price: 20, tag: "Regular care for growing businesses", feats: ["Everything in Basic Care", "Backups", "Speed and SEO check", "Priority replies in chat"] },
  { id: "care-premium", name: "Premium Care", price: 35, tag: "Full care for sites with accounts and bookings", feats: ["Everything in Standard Care", "Database and login checks", "Fast fixes (priority support)", "Monthly report"] }
];
