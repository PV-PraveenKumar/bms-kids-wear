/**
 * ╔══════════════════════════════════════════════════════════════════╗
 * ║         BMS KIDS WEAR — v3.0                                    ║
 * ║  ✅ Phase 2: Firebase Firestore + Storage                        ║
 * ║  ✅ Phase 3: Google Sheets Enquiry Tracker (Apps Script)         ║
 * ║                                                                  ║
 * ║  HOW TO SWITCH TO FIREBASE:                                      ║
 * ║  1. Run:  npm install firebase                                   ║
 * ║  2. Fill in FIREBASE_CONFIG below with your project values       ║
 * ║  3. Set USE_FIREBASE = true                                      ║
 * ║  4. Set your GOOGLE_SHEET_URL (see setup guide at bottom)        ║
 * ║                                                                  ║
 * ║  If USE_FIREBASE = false → app uses localStorage (works offline) ║
 * ╚══════════════════════════════════════════════════════════════════╝
 */

import { useState, useEffect, useRef, useMemo, useCallback } from "react";

/* ══════════════════════════════════════════════════════════════════
   ⚙️  STEP 1 — SET THIS TO true AFTER npm install firebase
══════════════════════════════════════════════════════════════════ */
const USE_FIREBASE = true; // ✅ Firebase is now active

/* ══════════════════════════════════════════════════════════════════
   ⚙️  STEP 2 — PASTE YOUR FIREBASE CONFIG HERE
   Get this from: Firebase Console → Project Settings → Your Apps → Web
══════════════════════════════════════════════════════════════════ */
const FIREBASE_CONFIG = {
  apiKey:            "AIzaSyDi99DJE3a2BUllgi4F6rnODDtSY7tBGLg",
  authDomain:        "bms-kids-wear.firebaseapp.com",
  projectId:         "bms-kids-wear",
  storageBucket:     "bms-kids-wear.firebasestorage.app",
  messagingSenderId: "1084706058264",
  appId:             "1:1084706058264:web:884ee6203dc88b9668536d",
};

/* ══════════════════════════════════════════════════════════════════
   ⚙️  STEP 3 — PASTE YOUR GOOGLE APPS SCRIPT WEB APP URL HERE
   (See the Apps Script setup guide at the very bottom of this file)
══════════════════════════════════════════════════════════════════ */
const GOOGLE_SHEET_URL = "YOUR_APPS_SCRIPT_WEB_APP_URL";
// Example: "https://script.google.com/macros/s/AKfycbxXXX.../exec"

/* ══════════════════════════════════════════════════════════════════
   SHOP CONFIGURATION — Edit your shop details here
══════════════════════════════════════════════════════════════════ */
const SHOP_CONFIG = {
  name:          "BMS Kids Wear",
  tagline:       "Dress Your Family in Comfort & Style",
  phone:         "+91 98765 43210",
  whatsapp:      "919876543210",
  address:       "123, Main Bazaar Road, Your City - 560001",
  city:          "Bengaluru, Karnataka",
  mapsEmbed:     "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3888.0!2d77.5946!3d12.9716!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMTLCsDU4JzE4LjAiTiA3N8KwMzUnNDAuNiJF!5e0!3m2!1sen!2sin!4v1700000000000",
  openHours:     "Mon–Sat: 9:00 AM – 8:00 PM  |  Sun: 10:00 AM – 6:00 PM",
  instagram:     "https://instagram.com/bmskidswear",
  adminPassword: "BMS2026",
  year:          new Date().getFullYear(), // ← always shows current year automatically
};

/* ══════════════════════════════════════════════════════════════════
   SAMPLE PRODUCTS (shown when Firebase is not connected)
══════════════════════════════════════════════════════════════════ */
const SAMPLE_PRODUCTS = [
  { id: 1, name: "Classic Cotton Shirt", category: "men",    subcategory: "Shirts",   sizes: ["S","M","L","XL"],       price: 599,  image: "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=500&q=80", contact: SHOP_CONFIG.phone, whatsapp: SHOP_CONFIG.whatsapp, badge: "popular", featured: true,  inStock: true  },
  { id: 2, name: "Slim Fit Chinos",      category: "men",    subcategory: "Pants",    sizes: ["30","32","34","36"],     price: 899,  image: "https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=500&q=80", contact: SHOP_CONFIG.phone, whatsapp: SHOP_CONFIG.whatsapp, badge: "new",     featured: false, inStock: true  },
  { id: 3, name: "Floral Summer Dress",  category: "women",  subcategory: "Dresses",  sizes: ["XS","S","M","L"],       price: 1199, image: "https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=500&q=80", contact: SHOP_CONFIG.phone, whatsapp: SHOP_CONFIG.whatsapp, badge: "limited", featured: true,  inStock: true  },
  { id: 4, name: "Kids Dino Tee",        category: "kids",   subcategory: "T-Shirts", sizes: ["2Y","4Y","6Y","8Y"],    price: 349,  image: "https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?w=500&q=80", contact: SHOP_CONFIG.phone, whatsapp: SHOP_CONFIG.whatsapp, badge: "popular", featured: true,  inStock: true  },
  { id: 5, name: "Sports Cap",           category: "others", subcategory: "Caps",     sizes: ["Free Size"],            price: 299,  image: "https://images.unsplash.com/photo-1588850561407-ed78c282e89b?w=500&q=80", contact: SHOP_CONFIG.phone, whatsapp: SHOP_CONFIG.whatsapp, badge: "",        featured: false, inStock: true  },
  { id: 6, name: "Kids Pyjama Set",      category: "kids",   subcategory: "Sets",     sizes: ["3Y","5Y","7Y","9Y"],    price: 499,  image: "https://images.unsplash.com/photo-1622290291165-9f1fea54a6db?w=500&q=80", contact: SHOP_CONFIG.phone, whatsapp: SHOP_CONFIG.whatsapp, badge: "new",     featured: false, inStock: false },
  { id: 7, name: "Men's Vest Pack",      category: "men",    subcategory: "Vests",    sizes: ["S","M","L","XL","XXL"], price: 249,  image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500&q=80", contact: SHOP_CONFIG.phone, whatsapp: SHOP_CONFIG.whatsapp, badge: "",        featured: false, inStock: true  },
  { id: 8, name: "Soft Bath Towel",      category: "others", subcategory: "Towels",   sizes: ["Medium","Large"],       price: null, image: "https://images.unsplash.com/photo-1545173168-9f1947eebb7f?w=500&q=80", contact: SHOP_CONFIG.phone, whatsapp: SHOP_CONFIG.whatsapp, badge: "",        featured: false, inStock: true  },
];

const CATEGORIES = [
  { key: "all",    label: "All",    icon: "🛍️" },
  { key: "men",    label: "Men",    icon: "👔" },
  { key: "women",  label: "Women",  icon: "👗" },
  { key: "kids",   label: "Kids",   icon: "🧒" },
  { key: "others", label: "Others", icon: "🎩" },
];

const SUBCATEGORIES = {
  men:    ["Shirts","Pants","Underwear","Vests","T-Shirts","Other"],
  women:  ["Dresses","Tops","Skirts","Sarees","Leggings","Other"],
  kids:   ["T-Shirts","Sets","Frocks","Shorts","School Wear","Other"],
  others: ["Caps","Towels","Accessories","Bags","Other"],
};

const ALL_SIZES = ["XS","S","M","L","XL","XXL","Free Size","2Y","3Y","4Y","5Y","6Y","7Y","8Y","9Y","10Y","28","30","32","34","36","38"];

const BADGES = [
  { key: "",        label: "No Badge"      },
  { key: "new",     label: "New Arrival"   },
  { key: "popular", label: "Popular"       },
  { key: "limited", label: "Limited Stock" },
];

const BADGE_META = {
  new:     { label: "New",           cls: "cbadge-new"     },
  popular: { label: "Popular",       cls: "cbadge-popular" },
  limited: { label: "Limited Stock", cls: "cbadge-limited" },
};

const TESTIMONIALS = [
  { name: "Priya Sharma", text: "Amazing quality! My kids love the Dino Tee. Very affordable and durable. Will definitely come back!", stars: 5, location: "Bengaluru" },
  { name: "Ramesh Kumar", text: "Great collection for men. The cotton shirts are very comfortable. The staff is also very helpful.", stars: 5, location: "Mysuru"    },
  { name: "Anita Reddy",  text: "Best kids wear shop in the area! Good variety and reasonable prices. Highly recommend to everyone!", stars: 5, location: "Bengaluru" },
];

const WHY_US = [
  { icon: "✅", title: "Quality Guaranteed", desc: "Every product is hand-checked for quality before it hits our shelves."         },
  { icon: "💰", title: "Best Prices",        desc: "We source directly from manufacturers to give you the lowest prices."          },
  { icon: "🏪", title: "Wide Variety",       desc: "Men, Women, Kids and more — everything your family needs in one place."        },
  { icon: "📦", title: "New Stock Weekly",   desc: "Fresh collections every week. Visit us regularly to find the latest styles."   },
  { icon: "🤝", title: "Trusted Since 2015", desc: "Serving thousands of happy families in the city for over 9 years."            },
  { icon: "💬", title: "WhatsApp Support",   desc: "Enquire about any product anytime via WhatsApp before visiting our store."    },
];

/* ══════════════════════════════════════════════════════════════════
   STYLES
══════════════════════════════════════════════════════════════════ */
const injectStyles = () => {
  if (document.getElementById("bms-styles-v3")) return;
  const s = document.createElement("style");
  s.id = "bms-styles-v3";
  s.textContent = `
    @import url('https://fonts.googleapis.com/css2?family=Baloo+2:wght@400;600;700;800&family=Nunito:wght@400;500;600;700;800&display=swap');
    *,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}
    :root{
      --coral:#FF6B6B;--coral-dark:#e85555;--coral-light:#fff0f0;
      --teal:#2DD4BF;--teal-dark:#0ea5aa;
      --yellow:#FCD34D;--green:#22c55e;--red:#ef4444;
      --cream:#FFF8F0;--cream-dark:#FFE8D6;
      --text:#1a1a2e;--text-muted:#64748b;--text-light:#94a3b8;
      --card:#fff;--border:#f0f0f0;
      --shadow:0 4px 20px rgba(0,0,0,0.08);
      --shadow-hover:0 16px 48px rgba(255,107,107,0.18);
      --r:18px;--r-sm:10px;
    }
    html{scroll-behavior:smooth;}
    body{font-family:'Nunito',sans-serif;background:var(--cream);color:var(--text);-webkit-font-smoothing:antialiased;}

    /* ── NAV ── */
    .bms-nav{background:#fff;padding:0 20px;height:66px;display:flex;align-items:center;justify-content:space-between;box-shadow:0 2px 12px rgba(0,0,0,0.06);position:sticky;top:0;z-index:200;gap:12px;}
    .bms-logo{font-family:'Baloo 2',cursive;font-size:1.5rem;font-weight:800;color:var(--coral);white-space:nowrap;}
    .bms-logo span{color:var(--teal);}
    .bms-tagline{font-size:0.65rem;color:var(--text-muted);font-weight:600;margin-top:-4px;}
    .nav-search-wrap{flex:1;max-width:310px;position:relative;}
    .nav-search{width:100%;padding:9px 16px 9px 38px;border-radius:50px;border:2px solid var(--border);background:#f8fafc;font-family:'Nunito',sans-serif;font-size:0.88rem;outline:none;transition:all 0.2s;}
    .nav-search:focus{border-color:var(--coral);background:#fff;}
    .nav-search-icon{position:absolute;left:13px;top:50%;transform:translateY(-50%);font-size:0.88rem;}
    .nav-right{display:flex;gap:8px;align-items:center;flex-shrink:0;}
    .nav-call-btn{display:flex;align-items:center;gap:6px;background:var(--green);color:#fff;border:none;padding:8px 16px;border-radius:50px;font-family:'Nunito',sans-serif;font-size:0.82rem;font-weight:800;cursor:pointer;transition:all 0.2s;text-decoration:none;white-space:nowrap;}
    .nav-call-btn:hover{background:#16a34a;transform:scale(1.04);}
    .nav-admin-btn{padding:8px 14px;border-radius:50px;border:2px solid var(--teal);font-family:'Nunito',sans-serif;font-size:0.82rem;font-weight:800;cursor:pointer;color:var(--teal);background:transparent;transition:all 0.2s;}
    .nav-admin-btn:hover{background:var(--teal);color:#fff;}

    /* Firebase status badge */
    .fb-badge{display:inline-flex;align-items:center;gap:5px;padding:4px 10px;border-radius:50px;font-size:0.68rem;font-weight:800;}
    .fb-live{background:#dcfce7;color:#15803d;}
    .fb-local{background:#fef3c7;color:#b45309;}

    /* ── HERO ── */
    .bms-hero{background:linear-gradient(135deg,#FF6B6B 0%,#FF8E53 45%,#FCD34D 100%);padding:60px 24px 72px;text-align:center;position:relative;overflow:hidden;}
    .bms-hero::before{content:'';position:absolute;inset:0;opacity:0.05;background-image:radial-gradient(circle,#fff 1px,transparent 1px);background-size:28px 28px;}
    .bms-hero::after{content:'';position:absolute;bottom:-2px;left:0;right:0;height:40px;background:var(--cream);clip-path:ellipse(55% 100% at 50% 100%);}
    .hero-content{position:relative;z-index:1;max-width:640px;margin:0 auto;}
    .hero-pill{display:inline-flex;align-items:center;gap:6px;background:rgba(255,255,255,0.22);backdrop-filter:blur(8px);color:#fff;padding:6px 18px;border-radius:50px;font-size:0.78rem;font-weight:800;letter-spacing:1px;text-transform:uppercase;margin-bottom:18px;border:1px solid rgba(255,255,255,0.3);}
    .hero-title{font-family:'Baloo 2',cursive;font-size:clamp(2rem,6vw,3.6rem);font-weight:800;color:#fff;line-height:1.1;margin-bottom:14px;text-shadow:0 2px 12px rgba(0,0,0,0.1);}
    .hero-title em{font-style:normal;color:#fff9c4;}
    .hero-sub{color:rgba(255,255,255,0.92);font-size:1rem;margin-bottom:30px;font-weight:600;}
    .hero-btns{display:flex;gap:12px;justify-content:center;flex-wrap:wrap;}
    .hero-cta-primary{background:#fff;color:var(--coral);padding:13px 30px;border-radius:50px;border:none;font-family:'Nunito',sans-serif;font-size:0.95rem;font-weight:800;cursor:pointer;transition:all 0.25s;box-shadow:0 8px 24px rgba(0,0,0,0.15);}
    .hero-cta-primary:hover{transform:translateY(-3px);box-shadow:0 14px 36px rgba(0,0,0,0.2);}
    .hero-cta-secondary{background:rgba(255,255,255,0.18);color:#fff;padding:13px 26px;border-radius:50px;border:2px solid rgba(255,255,255,0.5);font-family:'Nunito',sans-serif;font-size:0.95rem;font-weight:800;cursor:pointer;transition:all 0.25s;text-decoration:none;display:inline-flex;align-items:center;gap:6px;}
    .hero-cta-secondary:hover{background:rgba(255,255,255,0.28);}
    .hero-stats{display:flex;gap:28px;justify-content:center;margin-top:36px;flex-wrap:wrap;}
    .hero-stat{text-align:center;}
    .hero-stat-num{font-family:'Baloo 2',cursive;font-size:1.55rem;font-weight:800;color:#fff;line-height:1;}
    .hero-stat-label{font-size:0.7rem;color:rgba(255,255,255,0.8);font-weight:700;text-transform:uppercase;letter-spacing:0.5px;}

    /* ── FEATURED ── */
    .featured-strip{padding:36px 24px 0;}
    .strip-title{font-family:'Baloo 2',cursive;font-size:1.45rem;font-weight:800;margin-bottom:16px;display:flex;align-items:center;gap:8px;}
    .strip-title span{color:var(--coral);}
    .featured-scroll{display:flex;gap:14px;overflow-x:auto;padding-bottom:10px;scrollbar-width:none;}
    .featured-scroll::-webkit-scrollbar{display:none;}
    .feat-card{min-width:160px;max-width:160px;background:var(--card);border-radius:14px;overflow:hidden;box-shadow:var(--shadow);flex-shrink:0;cursor:pointer;transition:all 0.25s;}
    .feat-card:hover{transform:translateY(-4px);box-shadow:var(--shadow-hover);}
    .feat-img{width:100%;height:120px;object-fit:cover;}
    .feat-body{padding:9px 11px;}
    .feat-name{font-family:'Baloo 2',cursive;font-size:0.84rem;font-weight:700;margin-bottom:3px;}
    .feat-price{font-size:0.78rem;font-weight:800;color:var(--coral);}

    /* ── CATEGORY BAR ── */
    .cat-section{background:#fff;padding:16px 20px;border-bottom:1px solid var(--border);position:sticky;top:66px;z-index:100;}
    .cat-bar{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;}
    .cat-bar::-webkit-scrollbar{display:none;}
    .cat-chip{display:flex;align-items:center;gap:7px;padding:9px 18px;border-radius:50px;border:2px solid var(--border);background:#fff;font-family:'Nunito',sans-serif;font-size:0.86rem;font-weight:800;cursor:pointer;transition:all 0.2s;white-space:nowrap;color:var(--text-muted);}
    .cat-chip:hover{border-color:var(--coral);color:var(--coral);background:var(--coral-light);}
    .cat-chip.active{background:var(--coral);border-color:var(--coral);color:#fff;box-shadow:0 4px 15px rgba(255,107,107,0.3);}
    .cat-count{font-size:0.68rem;background:rgba(0,0,0,0.1);padding:1px 7px;border-radius:50px;}
    .cat-chip.active .cat-count{background:rgba(255,255,255,0.25);}

    /* ── PRODUCTS ── */
    .products-section{padding:30px 20px 48px;}
    .section-header{display:flex;align-items:flex-start;justify-content:space-between;margin-bottom:20px;flex-wrap:wrap;gap:10px;}
    .section-title{font-family:'Baloo 2',cursive;font-size:1.45rem;font-weight:800;}
    .section-subtitle{font-size:0.8rem;color:var(--text-muted);margin-top:2px;}
    .item-count{background:var(--cream-dark);color:var(--coral);padding:5px 14px;border-radius:50px;font-size:0.8rem;font-weight:800;white-space:nowrap;}

    /* ── PRODUCT GRID ── */
    .product-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:20px;}

    /* ── PRODUCT CARD ── */
    .product-card{background:var(--card);border-radius:var(--r);overflow:hidden;box-shadow:var(--shadow);transition:all 0.32s cubic-bezier(0.34,1.56,0.64,1);position:relative;display:flex;flex-direction:column;}
    .product-card:hover{transform:translateY(-7px);box-shadow:var(--shadow-hover);}
    .product-card.oos{opacity:0.72;}
    .card-img-wrap{position:relative;height:225px;overflow:hidden;background:#f5f5f7;flex-shrink:0;}
    .card-img{width:100%;height:100%;object-fit:cover;transition:transform 0.45s ease;display:block;}
    .product-card:hover .card-img{transform:scale(1.08);}
    .card-badge-wrap{position:absolute;top:10px;left:10px;display:flex;flex-direction:column;gap:5px;}
    .cbadge{display:inline-flex;align-items:center;gap:4px;padding:4px 10px;border-radius:50px;font-size:0.68rem;font-weight:800;letter-spacing:0.3px;backdrop-filter:blur(6px);line-height:1;}
    .cbadge-new{background:#3b82f6;color:#fff;}
    .cbadge-popular{background:var(--coral);color:#fff;}
    .cbadge-limited{background:#f59e0b;color:#fff;}
    .cbadge-featured{background:rgba(255,255,255,0.92);color:var(--coral);border:1.5px solid var(--coral-light);}
    .cbadge-oos{background:rgba(0,0,0,0.62);color:#fff;}
    .card-body{padding:13px 15px;flex:1;}
    .card-cat-sub{font-size:0.68rem;font-weight:800;color:var(--teal);text-transform:uppercase;letter-spacing:1px;margin-bottom:5px;}
    .card-name{font-family:'Baloo 2',cursive;font-size:1rem;font-weight:700;line-height:1.25;margin-bottom:10px;}
    .card-sizes-label{font-size:0.68rem;font-weight:800;color:var(--text-light);text-transform:uppercase;letter-spacing:0.5px;margin-bottom:5px;}
    .card-sizes{display:flex;gap:5px;flex-wrap:wrap;}
    .size-pill{padding:3px 8px;border:1.5px solid #e2e8f0;border-radius:6px;font-size:0.68rem;font-weight:700;color:var(--text-muted);}
    .size-more{background:var(--cream-dark);border-color:var(--cream-dark);color:var(--coral);}
    .card-footer{padding:11px 15px;border-top:1px solid #f8f8f8;display:flex;align-items:center;justify-content:space-between;gap:8px;}
    .card-price{font-family:'Baloo 2',cursive;font-size:1.2rem;font-weight:800;color:var(--coral);}
    .card-price-req{font-size:0.74rem;color:var(--text-muted);font-weight:700;}
    .card-actions{display:flex;gap:6px;}
    .btn-wa{display:flex;align-items:center;gap:5px;background:#25D366;color:#fff;padding:8px 13px;border-radius:50px;border:none;font-family:'Nunito',sans-serif;font-size:0.76rem;font-weight:800;cursor:pointer;transition:all 0.2s;text-decoration:none;white-space:nowrap;}
    .btn-wa:hover{background:#1ebe57;transform:scale(1.05);}
    .btn-wa:disabled{background:#94a3b8;cursor:default;transform:none;}
    .btn-call-card{display:flex;align-items:center;justify-content:center;width:34px;height:34px;border-radius:50%;border:2px solid var(--green);color:var(--green);background:transparent;cursor:pointer;transition:all 0.2s;font-size:0.88rem;text-decoration:none;}
    .btn-call-card:hover{background:var(--green);color:#fff;}

    /* ── WHY US ── */
    .why-section{background:#fff;padding:52px 20px;}
    .section-heading{text-align:center;margin-bottom:36px;}
    .section-heading h2{font-family:'Baloo 2',cursive;font-size:clamp(1.5rem,4vw,2.1rem);font-weight:800;}
    .section-heading h2 span{color:var(--coral);}
    .section-heading p{color:var(--text-muted);margin-top:8px;font-size:0.92rem;}
    .why-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:18px;max-width:1000px;margin:0 auto;}
    .why-card{padding:22px;border-radius:var(--r);border:2px solid var(--border);transition:all 0.25s;}
    .why-card:hover{border-color:var(--coral);box-shadow:var(--shadow-hover);transform:translateY(-3px);}
    .why-icon{font-size:1.9rem;margin-bottom:10px;}
    .why-title{font-family:'Baloo 2',cursive;font-size:0.98rem;font-weight:800;margin-bottom:6px;}
    .why-desc{font-size:0.83rem;color:var(--text-muted);line-height:1.55;}

    /* ── TESTIMONIALS ── */
    .testimonials-section{padding:52px 20px;background:var(--cream);}
    .testi-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:18px;max-width:1000px;margin:0 auto;}
    .testi-card{background:#fff;border-radius:var(--r);padding:22px;box-shadow:var(--shadow);border-left:4px solid var(--coral);transition:all 0.25s;}
    .testi-card:hover{transform:translateY(-3px);box-shadow:var(--shadow-hover);}
    .testi-stars{color:#FCD34D;font-size:1rem;margin-bottom:10px;letter-spacing:2px;}
    .testi-text{font-size:0.88rem;color:var(--text-muted);line-height:1.65;font-style:italic;margin-bottom:14px;}
    .testi-author{display:flex;align-items:center;gap:10px;}
    .testi-avatar{width:36px;height:36px;border-radius:50%;background:linear-gradient(135deg,var(--coral),var(--teal));display:flex;align-items:center;justify-content:center;font-weight:800;color:#fff;font-size:0.88rem;flex-shrink:0;}
    .testi-name{font-weight:800;font-size:0.86rem;}
    .testi-loc{font-size:0.73rem;color:var(--text-muted);}

    /* ── VISIT STORE ── */
    .visit-section{background:linear-gradient(135deg,#1a1a2e 0%,#16213e 100%);padding:56px 20px;text-align:center;position:relative;overflow:hidden;}
    .visit-section::before{content:'';position:absolute;inset:0;opacity:0.04;background-image:radial-gradient(circle,#fff 1px,transparent 1px);background-size:24px 24px;}
    .visit-content{position:relative;z-index:1;max-width:680px;margin:0 auto;}
    .visit-title{font-family:'Baloo 2',cursive;font-size:clamp(1.7rem,4vw,2.5rem);font-weight:800;color:#fff;margin-bottom:10px;}
    .visit-title span{color:var(--yellow);}
    .visit-sub{color:rgba(255,255,255,0.75);font-size:0.92rem;margin-bottom:8px;}
    .visit-hours{display:inline-flex;align-items:center;gap:8px;background:rgba(255,255,255,0.1);color:rgba(255,255,255,0.9);padding:8px 18px;border-radius:50px;font-size:0.8rem;font-weight:700;margin-bottom:30px;border:1px solid rgba(255,255,255,0.15);}
    .visit-btns{display:flex;gap:14px;justify-content:center;flex-wrap:wrap;}
    .vbtn-wa{display:flex;align-items:center;gap:8px;background:#25D366;color:#fff;padding:14px 26px;border-radius:50px;border:none;font-family:'Nunito',sans-serif;font-size:0.92rem;font-weight:800;cursor:pointer;transition:all 0.25s;text-decoration:none;box-shadow:0 6px 20px rgba(37,211,102,0.3);}
    .vbtn-wa:hover{transform:translateY(-3px);box-shadow:0 10px 28px rgba(37,211,102,0.4);}
    .vbtn-call{display:flex;align-items:center;gap:8px;background:var(--yellow);color:var(--text);padding:14px 26px;border-radius:50px;border:none;font-family:'Nunito',sans-serif;font-size:0.92rem;font-weight:800;cursor:pointer;transition:all 0.25s;text-decoration:none;box-shadow:0 6px 20px rgba(252,211,77,0.3);}
    .vbtn-call:hover{transform:translateY(-3px);box-shadow:0 10px 28px rgba(252,211,77,0.4);}

    /* ── MAPS ── */
    .maps-section{padding:0 20px 52px;}
    .maps-card{border-radius:var(--r);overflow:hidden;box-shadow:var(--shadow);background:#fff;}
    .maps-header{padding:18px 22px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;border-bottom:1px solid var(--border);}
    .maps-title{font-family:'Baloo 2',cursive;font-size:1.15rem;font-weight:800;}
    .maps-address{font-size:0.82rem;color:var(--text-muted);margin-top:3px;}
    .maps-open-btn{background:var(--coral);color:#fff;padding:8px 18px;border-radius:50px;border:none;font-family:'Nunito',sans-serif;font-size:0.82rem;font-weight:800;cursor:pointer;text-decoration:none;transition:all 0.2s;white-space:nowrap;}
    .maps-open-btn:hover{background:var(--coral-dark);}
    .maps-iframe{width:100%;height:290px;border:none;display:block;}

    /* ── EMPTY STATE ── */
    .empty-state{text-align:center;padding:70px 20px;}
    .empty-state .ee{font-size:3.5rem;margin-bottom:14px;}
    .empty-state h3{font-family:'Baloo 2',cursive;font-size:1.4rem;margin-bottom:8px;}
    .empty-state p{color:var(--text-muted);font-size:0.88rem;}
    .empty-reset{margin-top:16px;background:var(--coral);color:#fff;border:none;padding:10px 24px;border-radius:50px;font-family:'Nunito',sans-serif;font-size:0.88rem;font-weight:800;cursor:pointer;}

    /* ── LOADING OVERLAY ── */
    .loading-overlay{position:fixed;inset:0;background:rgba(255,255,255,0.85);display:flex;flex-direction:column;align-items:center;justify-content:center;z-index:999;backdrop-filter:blur(4px);}
    .spinner{width:44px;height:44px;border:4px solid var(--coral-light);border-top-color:var(--coral);border-radius:50%;animation:spin 0.8s linear infinite;margin-bottom:14px;}
    @keyframes spin{to{transform:rotate(360deg);}}
    .loading-text{font-family:'Baloo 2',cursive;font-size:1rem;font-weight:700;color:var(--text-muted);}

    /* ── FOOTER ── */
    .bms-footer{background:var(--text);color:rgba(255,255,255,0.65);padding:40px 20px 24px;}
    .footer-top{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:28px;margin-bottom:28px;}
    .footer-brand-name{font-family:'Baloo 2',cursive;font-size:1.35rem;font-weight:800;color:var(--coral);margin-bottom:6px;}
    .footer-col-title{font-size:0.75rem;font-weight:800;color:#fff;text-transform:uppercase;letter-spacing:0.8px;margin-bottom:10px;}
    .footer-link{display:block;font-size:0.82rem;color:rgba(255,255,255,0.6);margin-bottom:7px;text-decoration:none;transition:color 0.2s;cursor:pointer;}
    .footer-link:hover{color:var(--coral);}
    .footer-divider{border:none;border-top:1px solid rgba(255,255,255,0.08);margin-bottom:18px;}
    .footer-bottom{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;font-size:0.78rem;}

    /* ── ADMIN ── */
    .admin-wrap{min-height:100vh;background:#f1f5f9;padding-bottom:48px;}
    .admin-nav{background:var(--text);padding:0 20px;height:60px;display:flex;align-items:center;justify-content:space-between;}
    .admin-logo{font-family:'Baloo 2',cursive;font-size:1.15rem;color:var(--coral);font-weight:800;}
    .admin-logo span{color:var(--teal);}
    .admin-nav-right{display:flex;gap:8px;align-items:center;}
    .abtn{padding:7px 15px;border-radius:8px;border:none;font-family:'Nunito',sans-serif;font-size:0.82rem;font-weight:800;cursor:pointer;transition:all 0.2s;}
    .abtn-coral{background:var(--coral);color:#fff;}
    .abtn-coral:hover{background:var(--coral-dark);}
    .abtn-outline{background:rgba(255,255,255,0.08);color:rgba(255,255,255,0.75);border:1.5px solid rgba(255,255,255,0.2);}
    .abtn-outline:hover{background:rgba(255,255,255,0.15);color:#fff;}
    .abtn:disabled{opacity:0.5;cursor:not-allowed;}
    .admin-content{max-width:1140px;margin:0 auto;padding:28px 18px;}
    .admin-page-title{font-family:'Baloo 2',cursive;font-size:1.65rem;font-weight:800;color:var(--text);margin-bottom:4px;}
    .admin-page-sub{color:var(--text-muted);font-size:0.84rem;margin-bottom:24px;}

    /* Enquiry tracker panel */
    .enquiry-panel{background:#fff;border-radius:var(--r);box-shadow:var(--shadow);padding:20px;margin-bottom:24px;}
    .enquiry-panel-title{font-family:'Baloo 2',cursive;font-size:1.1rem;font-weight:800;margin-bottom:16px;display:flex;align-items:center;gap:8px;}
    .enquiry-table-wrap{overflow-x:auto;}
    .enquiry-table{width:100%;border-collapse:collapse;min-width:500px;}
    .enquiry-table th{background:#f8fafc;padding:10px 14px;text-align:left;font-size:0.72rem;font-weight:800;color:var(--text-muted);text-transform:uppercase;border-bottom:2px solid #f0f0f0;}
    .enquiry-table td{padding:10px 14px;border-bottom:1px solid #f5f7fa;font-size:0.84rem;}
    .enquiry-table tr:last-child td{border-bottom:none;}
    .enquiry-table tr:hover td{background:#fafbfc;}
    .enquiry-clear{background:#fee2e2;color:#dc2626;border:none;padding:6px 14px;border-radius:8px;font-family:'Nunito',sans-serif;font-size:0.78rem;font-weight:800;cursor:pointer;}

    /* Analytics */
    .analytics-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(145px,1fr));gap:12px;margin-bottom:24px;}
    .analytics-card{background:#fff;border-radius:12px;padding:16px 18px;box-shadow:0 2px 10px rgba(0,0,0,0.05);}
    .analytics-label{font-size:0.7rem;font-weight:800;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.5px;margin-bottom:5px;}
    .analytics-value{font-family:'Baloo 2',cursive;font-size:1.9rem;font-weight:800;line-height:1;}
    .analytics-value.coral{color:var(--coral);}
    .analytics-value.teal{color:var(--teal);}
    .analytics-value.green{color:var(--green);}
    .analytics-value.red{color:var(--red);}
    .analytics-value.yellow{color:#d97706;}

    /* Admin filter */
    .admin-filter-bar{display:flex;gap:8px;margin-bottom:16px;flex-wrap:wrap;}
    .admin-filter-bar .cat-chip{font-size:0.8rem;padding:7px 15px;}

    /* Admin table */
    .admin-table-wrap{background:#fff;border-radius:var(--r);box-shadow:0 2px 10px rgba(0,0,0,0.05);overflow:auto;}
    .admin-table{width:100%;border-collapse:collapse;min-width:720px;}
    .admin-table th{background:#f8fafc;padding:12px 15px;text-align:left;font-size:0.72rem;font-weight:800;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.5px;border-bottom:2px solid #f0f0f0;white-space:nowrap;}
    .admin-table td{padding:12px 15px;border-bottom:1px solid #f5f7fa;vertical-align:middle;}
    .admin-table tr:last-child td{border-bottom:none;}
    .admin-table tr:hover td{background:#fafbfc;}
    .tbl-img{width:48px;height:48px;object-fit:cover;border-radius:10px;}
    .tbl-name{font-weight:800;font-size:0.86rem;}
    .tbl-sub{font-size:0.72rem;color:var(--text-muted);margin-top:2px;}
    .cat-pill{display:inline-block;padding:3px 10px;border-radius:50px;font-size:0.68rem;font-weight:800;text-transform:uppercase;}
    .cat-men{background:#dbeafe;color:#1d4ed8;}
    .cat-women{background:#fce7f3;color:#be185d;}
    .cat-kids{background:#dcfce7;color:#15803d;}
    .cat-others{background:#fef3c7;color:#b45309;}
    .stock-pill{display:inline-flex;align-items:center;gap:4px;padding:3px 10px;border-radius:50px;font-size:0.68rem;font-weight:800;}
    .stock-in{background:#dcfce7;color:#15803d;}
    .stock-out{background:#fee2e2;color:#dc2626;}
    .tbl-actions{display:flex;gap:6px;}
    .icon-btn{width:32px;height:32px;border-radius:7px;border:none;display:flex;align-items:center;justify-content:center;cursor:pointer;font-size:0.86rem;transition:all 0.2s;}
    .icon-btn-edit{background:#dbeafe;color:#1d4ed8;}
    .icon-btn-edit:hover{background:#1d4ed8;color:#fff;}
    .icon-btn-del{background:#fee2e2;color:#dc2626;}
    .icon-btn-del:hover{background:#dc2626;color:#fff;}

    /* Modal */
    .modal-overlay{position:fixed;inset:0;background:rgba(0,0,0,0.55);display:flex;align-items:center;justify-content:center;z-index:500;padding:16px;animation:fadeIn 0.2s;}
    @keyframes fadeIn{from{opacity:0}to{opacity:1}}
    .modal-box{background:#fff;border-radius:var(--r);width:100%;max-width:570px;max-height:92vh;overflow-y:auto;box-shadow:0 32px 80px rgba(0,0,0,0.25);animation:slideUp 0.3s cubic-bezier(0.34,1.56,0.64,1);}
    @keyframes slideUp{from{transform:translateY(40px);opacity:0}to{transform:translateY(0);opacity:1}}
    .modal-head{padding:17px 20px;border-bottom:1px solid #f0f0f0;display:flex;align-items:center;justify-content:space-between;position:sticky;top:0;background:#fff;z-index:1;}
    .modal-title{font-family:'Baloo 2',cursive;font-size:1.15rem;font-weight:800;}
    .modal-close{width:30px;height:30px;border-radius:50%;border:none;background:#f1f5f9;color:var(--text-muted);font-size:0.88rem;cursor:pointer;display:flex;align-items:center;justify-content:center;transition:all 0.2s;}
    .modal-close:hover{background:var(--coral);color:#fff;}
    .modal-body{padding:20px;}
    .fgroup{margin-bottom:15px;}
    .flabel{display:block;font-size:0.78rem;font-weight:800;color:var(--text);margin-bottom:5px;}
    .finput,.fselect{width:100%;padding:10px 13px;border-radius:var(--r-sm);border:2px solid #e5e7eb;font-family:'Nunito',sans-serif;font-size:0.88rem;color:var(--text);outline:none;transition:border-color 0.2s;background:#fff;}
    .finput:focus,.fselect:focus{border-color:var(--coral);box-shadow:0 0 0 3px rgba(255,107,107,0.1);}
    .fhint{font-size:0.7rem;color:var(--text-light);margin-top:4px;}
    .fgrid2{display:grid;grid-template-columns:1fr 1fr;gap:11px;}
    .size-checkboxes{display:flex;flex-wrap:wrap;gap:6px;}
    .scb{display:flex;align-items:center;padding:5px 10px;border-radius:7px;border:2px solid #e5e7eb;cursor:pointer;font-size:0.74rem;font-weight:800;color:var(--text-muted);transition:all 0.2s;user-select:none;}
    .scb.checked{border-color:var(--teal);background:var(--teal);color:#fff;}
    .toggle-row{display:flex;align-items:center;justify-content:space-between;padding:10px 0;border-bottom:1px solid #f5f5f5;}
    .toggle-row:last-child{border-bottom:none;}
    .toggle-label{font-size:0.84rem;font-weight:800;}
    .toggle-desc{font-size:0.73rem;color:var(--text-muted);margin-top:2px;}
    .toggle-switch{position:relative;width:42px;height:24px;flex-shrink:0;}
    .toggle-switch input{display:none;}
    .toggle-track{position:absolute;inset:0;border-radius:50px;background:#e2e8f0;cursor:pointer;transition:background 0.2s;}
    .toggle-track::after{content:'';position:absolute;left:3px;top:3px;width:18px;height:18px;border-radius:50%;background:#fff;box-shadow:0 1px 4px rgba(0,0,0,0.2);transition:transform 0.2s;}
    .toggle-switch input:checked + .toggle-track{background:var(--teal);}
    .toggle-switch input:checked + .toggle-track::after{transform:translateX(18px);}
    .img-preview{width:100%;height:148px;object-fit:cover;border-radius:10px;margin-top:8px;}
    .upload-progress{width:100%;height:6px;background:#f0f0f0;border-radius:50px;margin-top:8px;overflow:hidden;}
    .upload-progress-bar{height:100%;background:var(--teal);border-radius:50px;transition:width 0.3s;}
    .form-actions{display:flex;gap:10px;justify-content:flex-end;margin-top:8px;padding-top:14px;border-top:1px solid #f0f0f0;}
    .btn-save{padding:10px 26px;background:var(--coral);color:#fff;border:none;border-radius:10px;font-family:'Nunito',sans-serif;font-size:0.9rem;font-weight:800;cursor:pointer;transition:all 0.2s;}
    .btn-save:hover{background:var(--coral-dark);transform:translateY(-1px);}
    .btn-save:disabled{opacity:0.6;cursor:not-allowed;transform:none;}
    .btn-cancel{padding:10px 18px;background:#f1f5f9;color:var(--text-muted);border:none;border-radius:10px;font-family:'Nunito',sans-serif;font-size:0.9rem;font-weight:700;cursor:pointer;}

    /* Login */
    .login-wrap{min-height:100vh;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,#0f0c29,#302b63,#24243e);padding:24px;}
    .login-box{background:#fff;border-radius:24px;padding:42px 34px;width:100%;max-width:380px;text-align:center;box-shadow:0 32px 80px rgba(0,0,0,0.45);animation:slideUp 0.4s cubic-bezier(0.34,1.56,0.64,1);}
    .login-logo{font-family:'Baloo 2',cursive;font-size:1.85rem;font-weight:800;color:var(--coral);}
    .login-logo span{color:var(--teal);}
    .login-sub{font-size:0.8rem;color:var(--text-muted);margin-bottom:26px;}
    .login-heading{font-family:'Baloo 2',cursive;font-size:1.2rem;font-weight:800;margin-bottom:18px;}
    .login-err{color:var(--red);font-size:0.82rem;margin-bottom:12px;font-weight:700;background:#fee2e2;padding:8px 14px;border-radius:8px;}
    .login-input{width:100%;padding:12px 16px;border-radius:12px;border:2px solid #e5e7eb;font-family:'Nunito',sans-serif;font-size:1rem;margin-bottom:14px;outline:none;transition:all 0.2s;}
    .login-input:focus{border-color:var(--coral);box-shadow:0 0 0 4px rgba(255,107,107,0.1);}
    .login-btn{width:100%;padding:13px;background:var(--coral);color:#fff;border:none;border-radius:12px;font-family:'Nunito',sans-serif;font-size:1rem;font-weight:800;cursor:pointer;transition:all 0.2s;}
    .login-btn:hover{background:var(--coral-dark);transform:translateY(-2px);}
    .login-back{margin-top:14px;background:none;border:none;color:var(--text-muted);font-size:0.82rem;cursor:pointer;font-family:'Nunito',sans-serif;}
    .login-back:hover{color:var(--coral);text-decoration:underline;}

    /* Toast */
    .bms-toast{position:fixed;bottom:22px;right:22px;z-index:999;background:var(--text);color:#fff;padding:12px 20px;border-radius:12px;font-size:0.88rem;font-weight:700;box-shadow:0 8px 32px rgba(0,0,0,0.2);animation:toastIn 0.3s ease;display:flex;align-items:center;gap:8px;max-width:320px;}
    @keyframes toastIn{from{transform:translateY(20px);opacity:0}to{transform:translateY(0);opacity:1}}
    .bms-toast.success{border-left:4px solid var(--teal);}
    .bms-toast.error{border-left:4px solid var(--coral);}
    .bms-toast.info{border-left:4px solid var(--yellow);}

    /* Mobile */
    @media(max-width:640px){
      .bms-hero{padding:44px 14px 60px;}
      .hero-title{font-size:1.9rem;}
      .hero-stats{gap:18px;}
      .nav-search-wrap{display:none;}
      .product-grid{grid-template-columns:repeat(2,1fr);gap:10px;}
      .card-img-wrap{height:175px;}
      .card-body{padding:9px 11px;}
      .card-footer{padding:9px 11px;}
      .card-name{font-size:0.88rem;}
      .btn-wa{padding:7px 10px;font-size:0.7rem;}
      .visit-section{padding:38px 14px;}
      .maps-section{padding:0 14px 38px;}
      .admin-table th:nth-child(5),.admin-table td:nth-child(5),
      .admin-table th:nth-child(6),.admin-table td:nth-child(6){display:none;}
      .fgrid2{grid-template-columns:1fr;}
    }
    @media(max-width:380px){
      .product-grid{grid-template-columns:1fr 1fr;gap:8px;}
      .nav-call-btn span{display:none;}
    }
  `;
  document.head.appendChild(s);
};

/* ══════════════════════════════════════════════════════════════════
   FIREBASE LOADER — dynamically imported only when USE_FIREBASE=true
   This way the app works without firebase installed
══════════════════════════════════════════════════════════════════ */
let _db = null;
let _storage = null;
let _firebaseReady = false;

async function initFirebase() {
  if (_firebaseReady) return true;
  try {
    const { initializeApp, getApps } = await import("firebase/app");
    const { getFirestore, collection, getDocs, addDoc, updateDoc, deleteDoc, doc } = await import("firebase/firestore");
    const { getStorage } = await import("firebase/storage");
    const app = getApps().length ? getApps()[0] : initializeApp(FIREBASE_CONFIG);
    _db = getFirestore(app);
    _storage = getStorage(app);
    _firebaseReady = true;
    return true;
  } catch (e) {
    console.warn("Firebase init failed:", e.message);
    return false;
  }
}

/* ══════════════════════════════════════════════════════════════════
   PHASE 3 — LOG ENQUIRY TO GOOGLE SHEETS
   Called whenever a customer clicks the WhatsApp enquiry button
══════════════════════════════════════════════════════════════════ */
async function logEnquiryToSheet(product) {
  if (!GOOGLE_SHEET_URL || GOOGLE_SHEET_URL === "YOUR_APPS_SCRIPT_WEB_APP_URL") return;
  try {
    const data = {
      timestamp:   new Date().toLocaleString("en-IN"),
      productName: product.name,
      category:    product.subcategory || product.category,
      price:       product.price ? `Rs.${product.price}` : "Price on Request",
      sizes:       (product.sizes || []).join(", "),
      contact:     product.contact,
    };
    // Google Apps Script ignores CORS, use no-cors
    await fetch(GOOGLE_SHEET_URL, {
      method:  "POST",
      mode:    "no-cors",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify(data),
    });
  } catch (e) {
    // Silent fail — don't block the WhatsApp open
  }
}

/* ══════════════════════════════════════════════════════════════════
   PHASE 2 — DATA HOOK (Firebase + localStorage fallback)
══════════════════════════════════════════════════════════════════ */
function useProducts() {
  const [products,   setProducts]   = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [fbActive,   setFbActive]   = useState(false);

  // ── Load products on mount ──
  useEffect(() => {
    (async () => {
      setLoading(true);
      if (USE_FIREBASE) {
        const ok = await initFirebase();
        if (ok) {
          try {
            const { collection, getDocs } = await import("firebase/firestore");
            const snap = await getDocs(collection(_db, "bms_products"));
            if (snap.empty) {
              // First run: seed sample products into Firebase
              await seedFirebase();
            } else {
              setProducts(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
            }
            setFbActive(true);
          } catch (e) {
            console.warn("Firestore read failed, falling back:", e.message);
            loadLocal();
          }
        } else {
          loadLocal();
        }
      } else {
        loadLocal();
      }
      setLoading(false);
    })();
  }, []);

  const loadLocal = () => {
    try {
      const s = localStorage.getItem("bms_products_v3");
      setProducts(s ? JSON.parse(s) : SAMPLE_PRODUCTS);
    } catch { setProducts(SAMPLE_PRODUCTS); }
  };

  const seedFirebase = async () => {
    try {
      const { collection, addDoc } = await import("firebase/firestore");
      const added = [];
      for (const p of SAMPLE_PRODUCTS) {
        const { id: _id, ...data } = p;
        const ref = await addDoc(collection(_db, "bms_products"), data);
        added.push({ id: ref.id, ...data });
      }
      setProducts(added);
    } catch (e) { loadLocal(); }
  };

  const persistLocal = (next) => {
    setProducts(next);
    localStorage.setItem("bms_products_v3", JSON.stringify(next));
  };

  // ── ADD ──
  const addProduct = useCallback(async (p, imageFile) => {
    if (fbActive) {
      try {
        const { collection, addDoc } = await import("firebase/firestore");
        let imageUrl = p.image;
        if (imageFile) imageUrl = await uploadImage(imageFile);
        const data = { ...p, image: imageUrl };
        const ref = await addDoc(collection(_db, "bms_products"), data);
        setProducts((prev) => [...prev, { id: ref.id, ...data }]);
        return true;
      } catch (e) { return false; }
    } else {
      persistLocal([...products, { ...p, id: Date.now() }]);
      return true;
    }
  }, [fbActive, products]);

  // ── UPDATE ──
  const updateProduct = useCallback(async (p, imageFile) => {
    if (fbActive) {
      try {
        const { doc, updateDoc } = await import("firebase/firestore");
        let imageUrl = p.image;
        if (imageFile) imageUrl = await uploadImage(imageFile);
        const { id, ...data } = { ...p, image: imageUrl };
        await updateDoc(doc(_db, "bms_products", id), data);
        setProducts((prev) => prev.map((x) => (x.id === id ? { id, ...data } : x)));
        return true;
      } catch (e) { return false; }
    } else {
      persistLocal(products.map((x) => (x.id === p.id ? p : x)));
      return true;
    }
  }, [fbActive, products]);

  // ── DELETE ──
  const deleteProduct = useCallback(async (id) => {
    if (fbActive) {
      try {
        const { doc, deleteDoc } = await import("firebase/firestore");
        await deleteDoc(doc(_db, "bms_products", id));
        setProducts((prev) => prev.filter((x) => x.id !== id));
        return true;
      } catch (e) { return false; }
    } else {
      persistLocal(products.filter((x) => x.id !== id));
      return true;
    }
  }, [fbActive, products]);

  return { products, loading, fbActive, addProduct, updateProduct, deleteProduct };
}

/* ══════════════════════════════════════════════════════════════════
   FIREBASE STORAGE IMAGE UPLOAD
══════════════════════════════════════════════════════════════════ */
async function uploadImage(file, onProgress) {
  const { ref, uploadBytesResumable, getDownloadURL } = await import("firebase/storage");
  const storageRef = ref(_storage, `bms_products/${Date.now()}_${file.name}`);
  return new Promise((resolve, reject) => {
    const task = uploadBytesResumable(storageRef, file);
    task.on("state_changed",
      (snap) => onProgress && onProgress(Math.round((snap.bytesTransferred / snap.totalBytes) * 100)),
      reject,
      async () => resolve(await getDownloadURL(task.snapshot.ref))
    );
  });
}

/* ══════════════════════════════════════════════════════════════════
   TOAST HOOK
══════════════════════════════════════════════════════════════════ */
function useToast() {
  const [toast, setToast] = useState(null);
  const show = useCallback((msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  }, []);
  return { toast, show };
}

/* ══════════════════════════════════════════════════════════════════
   PHASE 3 — ENQUIRY TRACKER HOOK (localStorage)
   Saves a record every time someone clicks WhatsApp on a product
══════════════════════════════════════════════════════════════════ */
function useEnquiries() {
  const [enquiries, setEnquiries] = useState(() => {
    try { return JSON.parse(localStorage.getItem("bms_enquiries") || "[]"); }
    catch { return []; }
  });

  const logEnquiry = useCallback((product) => {
    const entry = {
      id:          Date.now(),
      time:        new Date().toLocaleString("en-IN"),
      productName: product.name,
      category:    product.subcategory || product.category,
      price:       product.price ? `Rs.${product.price}` : "On Request",
      sizes:       (product.sizes || []).join(", "),
    };
    const next = [entry, ...enquiries].slice(0, 50); // keep last 50
    setEnquiries(next);
    localStorage.setItem("bms_enquiries", JSON.stringify(next));
    logEnquiryToSheet(product); // also send to Google Sheets (silent)
  }, [enquiries]);

  const clearEnquiries = () => {
    setEnquiries([]);
    localStorage.removeItem("bms_enquiries");
  };

  return { enquiries, logEnquiry, clearEnquiries };
}

/* ══════════════════════════════════════════════════════════════════
   WHATSAPP LINK — rich message
══════════════════════════════════════════════════════════════════ */
function waLink(number, product) {
  const clean = (number || "").replace(/\D/g, "");
  const sizeLine = product.sizes?.length === 1 ? `Size: ${product.sizes[0]}\n` : "";
  const msg = encodeURIComponent(
    `Hello BMS Kids Wear! 👋\n\n` +
    `I'm interested in:\n` +
    `*${product.name}*\n` +
    `Category: ${product.subcategory || product.category}\n` +
    sizeLine +
    (product.price ? `Price: Rs.${product.price}\n` : "") +
    `\nKindly confirm availability. I would like to visit your store. 🙏`
  );
  return `https://wa.me/${clean}?text=${msg}`;
}

const WA_SVG = (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/>
    <path d="M12 0C5.373 0 0 5.373 0 12c0 2.138.564 4.139 1.54 5.877L.057 23.676a.75.75 0 00.92.92l5.8-1.483A11.952 11.952 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 22c-1.907 0-3.7-.503-5.252-1.383l-.376-.217-3.901.996.997-3.901-.217-.376A9.956 9.956 0 012 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10z"/>
  </svg>
);

/* ══════════════════════════════════════════════════════════════════
   PRODUCT CARD
══════════════════════════════════════════════════════════════════ */
function ProductCard({ product, onEnquiry }) {
  const badge = BADGE_META[product.badge];

  const handleWA = () => {
    onEnquiry(product);
    window.open(waLink(product.whatsapp, product), "_blank", "noopener,noreferrer");
  };

  return (
    <div className={`product-card${!product.inStock ? " oos" : ""}`}>
      <div className="card-img-wrap">
        <img src={product.image} alt={product.name} className="card-img" loading="lazy" decoding="async" />
        <div className="card-badge-wrap">
          {!product.inStock  && <span className="cbadge cbadge-oos">Out of Stock</span>}
          {product.inStock && badge && <span className={`cbadge ${badge.cls}`}>{badge.label}</span>}
          {product.featured && product.inStock && <span className="cbadge cbadge-featured">⭐ Featured</span>}
        </div>
      </div>
      <div className="card-body">
        <div className="card-cat-sub">{product.subcategory || product.category}</div>
        <div className="card-name">{product.name}</div>
        {product.sizes?.length > 0 && (
          <>
            <div className="card-sizes-label">Sizes Available</div>
            <div className="card-sizes">
              {product.sizes.slice(0, 4).map((s) => <span key={s} className="size-pill">{s}</span>)}
              {product.sizes.length > 4 && <span className="size-pill size-more">+{product.sizes.length - 4}</span>}
            </div>
          </>
        )}
      </div>
      <div className="card-footer">
        <div>
          {product.price
            ? <div className="card-price">Rs.{product.price.toLocaleString()}</div>
            : <div className="card-price-req">Price on Request</div>}
        </div>
        <div className="card-actions">
          <a href={`tel:${product.contact}`} className="btn-call-card" title="Call Now">📞</a>
          {product.inStock
            ? <button className="btn-wa" onClick={handleWA}>{WA_SVG} Enquire</button>
            : <button className="btn-wa" disabled>Unavailable</button>}
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   FEATURED MINI CARD
══════════════════════════════════════════════════════════════════ */
function FeaturedCard({ product }) {
  return (
    <div className="feat-card">
      <img src={product.image} alt={product.name} className="feat-img" loading="lazy" />
      <div className="feat-body">
        <div className="feat-name">{product.name}</div>
        {product.price && <div className="feat-price">Rs.{product.price}</div>}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   PRODUCT FORM (Admin) — supports Firebase Storage image upload
══════════════════════════════════════════════════════════════════ */
function ProductForm({ initial, onSave, onClose, fbActive }) {
  const blank = {
    name:"", category:"kids", subcategory:"", sizes:[], price:"", image:"",
    badge:"", contact:SHOP_CONFIG.phone, whatsapp:SHOP_CONFIG.whatsapp,
    featured:false, inStock:true,
  };
  const [form,       setForm]       = useState(initial || blank);
  const [imageFile,  setImageFile]  = useState(null);
  const [uploading,  setUploading]  = useState(false);
  const [uploadPct,  setUploadPct]  = useState(0);
  const [saving,     setSaving]     = useState(false);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const handleImg = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImageFile(file);
    const reader = new FileReader();
    reader.onload = (ev) => set("image", ev.target.result); // preview only
    reader.readAsDataURL(file);
  };

  const toggleSize = (s) =>
    set("sizes", form.sizes.includes(s) ? form.sizes.filter((x) => x !== s) : [...form.sizes, s]);

  const handleSubmit = async () => {
    if (!form.name.trim())  return alert("Enter a product name.");
    if (!form.image && !imageFile) return alert("Upload or paste an image URL.");
    if (!form.sizes.length) return alert("Select at least one size.");
    setSaving(true);
    try {
      let finalImage = form.image;
      if (imageFile && fbActive) {
        setUploading(true);
        finalImage = await uploadImage(imageFile, setUploadPct);
        setUploading(false);
      }
      await onSave({ ...form, image: finalImage, price: form.price !== "" ? Number(form.price) : null }, imageFile);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-box">
        <div className="modal-head">
          <span className="modal-title">{initial ? "✏️ Edit Product" : "➕ Add New Product"}</span>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          <div className="fgroup">
            <label className="flabel">Product Name *</label>
            <input className="finput" value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="e.g. Classic Cotton Shirt" />
          </div>
          <div className="fgrid2">
            <div className="fgroup">
              <label className="flabel">Category *</label>
              <select className="fselect" value={form.category} onChange={(e) => { set("category", e.target.value); set("subcategory", ""); }}>
                <option value="men">Men</option>
                <option value="women">Women</option>
                <option value="kids">Kids</option>
                <option value="others">Others</option>
              </select>
            </div>
            <div className="fgroup">
              <label className="flabel">Subcategory</label>
              <select className="fselect" value={form.subcategory} onChange={(e) => set("subcategory", e.target.value)}>
                <option value="">Select...</option>
                {(SUBCATEGORIES[form.category] || []).map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <div className="fgrid2">
            <div className="fgroup">
              <label className="flabel">Badge</label>
              <select className="fselect" value={form.badge} onChange={(e) => set("badge", e.target.value)}>
                {BADGES.map((b) => <option key={b.key} value={b.key}>{b.label}</option>)}
              </select>
            </div>
            <div className="fgroup">
              <label className="flabel">Price (Rs) — Optional</label>
              <input className="finput" type="number" value={form.price} onChange={(e) => set("price", e.target.value)} placeholder="Leave blank to hide" />
            </div>
          </div>
          <div className="fgroup">
            <label className="flabel">Available Sizes *</label>
            <div className="size-checkboxes">
              {ALL_SIZES.map((s) => (
                <div key={s} className={`scb ${form.sizes.includes(s) ? "checked" : ""}`} onClick={() => toggleSize(s)}>{s}</div>
              ))}
            </div>
          </div>
          <div className="fgroup">
            <label className="flabel">Product Image *</label>
            {!fbActive && (
              <input className="finput" style={{ marginBottom:8 }} type="url"
                value={form.image.startsWith("data:") ? "" : form.image}
                onChange={(e) => set("image", e.target.value)}
                placeholder="Paste image URL..." />
            )}
            {fbActive && (
              <div className="fhint" style={{ marginBottom:8, color:"var(--green)", fontWeight:700 }}>
                ✅ Firebase Storage active — upload directly from device
              </div>
            )}
            <input type="file" accept="image/*" onChange={handleImg} style={{ width:"100%", fontSize:"0.82rem" }} />
            {uploading && (
              <div className="upload-progress">
                <div className="upload-progress-bar" style={{ width:`${uploadPct}%` }} />
              </div>
            )}
            {uploading && <div className="fhint" style={{ color:"var(--teal)", fontWeight:700 }}>Uploading to Firebase... {uploadPct}%</div>}
            {form.image && <img src={form.image} alt="preview" className="img-preview" />}
          </div>
          <div className="fgroup">
            <label className="flabel">Product Settings</label>
            <div className="toggle-row">
              <div><div className="toggle-label">⭐ Featured Product</div><div className="toggle-desc">Show in Featured strip on homepage</div></div>
              <label className="toggle-switch">
                <input type="checkbox" checked={form.featured} onChange={(e) => set("featured", e.target.checked)} />
                <div className="toggle-track"></div>
              </label>
            </div>
            <div className="toggle-row">
              <div><div className="toggle-label">📦 In Stock</div><div className="toggle-desc">Uncheck to show "Out of Stock"</div></div>
              <label className="toggle-switch">
                <input type="checkbox" checked={form.inStock} onChange={(e) => set("inStock", e.target.checked)} />
                <div className="toggle-track"></div>
              </label>
            </div>
          </div>
          <div className="fgrid2">
            <div className="fgroup">
              <label className="flabel">Contact Number</label>
              <input className="finput" value={form.contact} onChange={(e) => set("contact", e.target.value)} />
            </div>
            <div className="fgroup">
              <label className="flabel">WhatsApp (with country code)</label>
              <input className="finput" value={form.whatsapp} onChange={(e) => set("whatsapp", e.target.value)} />
              <div className="fhint">e.g. 919876543210</div>
            </div>
          </div>
          <div className="form-actions">
            <button className="btn-cancel" onClick={onClose} disabled={saving}>Cancel</button>
            <button className="btn-save" onClick={handleSubmit} disabled={saving || uploading}>
              {saving ? "Saving..." : uploading ? "Uploading..." : initial ? "Save Changes" : "Add Product"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   ADMIN PANEL
══════════════════════════════════════════════════════════════════ */
function AdminPanel({ products, loading, fbActive, addProduct, updateProduct, deleteProduct, onLogout, showToast, enquiries, clearEnquiries }) {
  const [showForm,  setShowForm]  = useState(false);
  const [editing,   setEditing]   = useState(null);
  const [filterCat, setFilter]    = useState("all");
  const [tab,       setTab]       = useState("products"); // "products" | "enquiries"

  const analytics = useMemo(() => ({
    total:    products.length,
    inStock:  products.filter((p) => p.inStock).length,
    outStock: products.filter((p) => !p.inStock).length,
    featured: products.filter((p) => p.featured).length,
    men:      products.filter((p) => p.category === "men").length,
    women:    products.filter((p) => p.category === "women").length,
    kids:     products.filter((p) => p.category === "kids").length,
    others:   products.filter((p) => p.category === "others").length,
  }), [products]);

  const filtered = useMemo(() =>
    filterCat === "all" ? products : products.filter((p) => p.category === filterCat),
  [products, filterCat]);

  const handleSave = async (p, imageFile) => {
    const ok = editing
      ? await updateProduct(p, imageFile)
      : await addProduct(p, imageFile);
    if (ok) {
      showToast(editing ? "Product updated! ✅" : "Product added! ✅");
      setShowForm(false); setEditing(null);
    } else {
      showToast("Something went wrong. Please try again.", "error");
    }
  };

  const handleDelete = async (id, name) => {
    if (window.confirm(`Delete "${name}"? This cannot be undone.`)) {
      const ok = await deleteProduct(id);
      if (ok) showToast(`"${name}" removed.`, "error");
      else    showToast("Delete failed. Try again.", "error");
    }
  };

  const tabStyle = (t) => ({
    padding: "9px 20px", borderRadius: "8px", border: "none", cursor: "pointer",
    fontFamily: "'Nunito',sans-serif", fontSize: "0.86rem", fontWeight: 800,
    background: tab === t ? "var(--coral)" : "rgba(255,255,255,0.08)",
    color: tab === t ? "#fff" : "rgba(255,255,255,0.7)",
    transition: "all 0.2s",
  });

  return (
    <div className="admin-wrap">
      <nav className="admin-nav">
        <div>
          <div className="admin-logo">⚙️ BMS <span>Admin</span></div>
        </div>
        <div style={{ display:"flex", gap:6 }}>
          <button style={tabStyle("products")} onClick={() => setTab("products")}>📦 Products</button>
          <button style={tabStyle("enquiries")} onClick={() => setTab("enquiries")}>
            📊 Enquiries {enquiries.length > 0 && <span style={{ background:"var(--yellow)", color:"var(--text)", borderRadius:"50px", padding:"1px 7px", fontSize:"0.72rem", marginLeft:4 }}>{enquiries.length}</span>}
          </button>
        </div>
        <div className="admin-nav-right">
          <span className={`fb-badge ${fbActive ? "fb-live" : "fb-local"}`}>
            {fbActive ? "🔥 Firebase Live" : "💾 LocalStorage"}
          </span>
          {tab === "products" && (
            <button className="abtn abtn-coral" onClick={() => { setEditing(null); setShowForm(true); }}>+ Add Product</button>
          )}
          <button className="abtn abtn-outline" onClick={onLogout}>Logout</button>
        </div>
      </nav>

      <div className="admin-content">

        {/* ── PRODUCTS TAB ── */}
        {tab === "products" && (
          <>
            <div className="admin-page-title">Product Manager</div>
            <div className="admin-page-sub">
              {fbActive
                ? "🔥 Connected to Firebase — changes sync across all devices in real time."
                : "💾 Using local storage — set USE_FIREBASE = true to sync across devices."}
            </div>

            {loading ? (
              <div style={{ textAlign:"center", padding:"60px 20px", color:"var(--text-muted)" }}>
                <div className="spinner" style={{ margin:"0 auto 16px" }}></div>
                <div>Loading products from Firebase...</div>
              </div>
            ) : (
              <>
                <div className="analytics-grid">
                  <div className="analytics-card"><div className="analytics-label">Total</div><div className="analytics-value coral">{analytics.total}</div></div>
                  <div className="analytics-card"><div className="analytics-label">In Stock</div><div className="analytics-value green">{analytics.inStock}</div></div>
                  <div className="analytics-card"><div className="analytics-label">Out of Stock</div><div className="analytics-value red">{analytics.outStock}</div></div>
                  <div className="analytics-card"><div className="analytics-label">Featured</div><div className="analytics-value yellow">{analytics.featured}</div></div>
                  <div className="analytics-card"><div className="analytics-label">Men</div><div className="analytics-value teal">{analytics.men}</div></div>
                  <div className="analytics-card"><div className="analytics-label">Women</div><div className="analytics-value coral">{analytics.women}</div></div>
                  <div className="analytics-card"><div className="analytics-label">Kids</div><div className="analytics-value green">{analytics.kids}</div></div>
                  <div className="analytics-card"><div className="analytics-label">Others</div><div className="analytics-value yellow">{analytics.others}</div></div>
                </div>

                <div className="admin-filter-bar">
                  {CATEGORIES.map((c) => (
                    <button key={c.key} className={`cat-chip ${filterCat === c.key ? "active" : ""}`} onClick={() => setFilter(c.key)}>
                      {c.icon} {c.label}
                    </button>
                  ))}
                </div>

                <div className="admin-table-wrap">
                  <table className="admin-table">
                    <thead>
                      <tr><th>Image</th><th>Product</th><th>Category</th><th>Badge</th><th>Stock</th><th>Featured</th><th>Price</th><th>Actions</th></tr>
                    </thead>
                    <tbody>
                      {filtered.length === 0
                        ? <tr><td colSpan={8} style={{ textAlign:"center", padding:40, color:"var(--text-muted)" }}>No products here yet. Click "+ Add Product" to begin.</td></tr>
                        : filtered.map((p) => (
                          <tr key={p.id}>
                            <td><img src={p.image} alt={p.name} className="tbl-img" /></td>
                            <td><div className="tbl-name">{p.name}</div><div className="tbl-sub">{p.subcategory}</div></td>
                            <td><span className={`cat-pill cat-${p.category}`}>{p.category}</span></td>
                            <td style={{ fontSize:"0.78rem" }}>{p.badge ? BADGE_META[p.badge]?.label : "—"}</td>
                            <td><span className={`stock-pill ${p.inStock ? "stock-in" : "stock-out"}`}>{p.inStock ? "✅ In Stock" : "❌ Out"}</span></td>
                            <td style={{ fontSize:"1rem" }}>{p.featured ? "⭐" : "—"}</td>
                            <td style={{ fontWeight:800, color:"var(--coral)" }}>{p.price ? `Rs.${p.price}` : "—"}</td>
                            <td>
                              <div className="tbl-actions">
                                <button className="icon-btn icon-btn-edit" title="Edit" onClick={() => { setEditing(p); setShowForm(true); }}>✏️</button>
                                <button className="icon-btn icon-btn-del" title="Delete" onClick={() => handleDelete(p.id, p.name)}>🗑️</button>
                              </div>
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </>
        )}

        {/* ── ENQUIRIES TAB (Phase 3) ── */}
        {tab === "enquiries" && (
          <>
            <div className="admin-page-title">📊 Customer Enquiries</div>
            <div className="admin-page-sub">
              Every WhatsApp enquiry click is logged here automatically.
              {GOOGLE_SHEET_URL !== "YOUR_APPS_SCRIPT_WEB_APP_URL"
                ? " ✅ Also syncing to Google Sheets."
                : " ⚠️ Add your GOOGLE_SHEET_URL to also sync to Google Sheets."}
            </div>

            <div className="analytics-grid" style={{ gridTemplateColumns:"repeat(auto-fill,minmax(180px,1fr))" }}>
              <div className="analytics-card"><div className="analytics-label">Total Enquiries</div><div className="analytics-value coral">{enquiries.length}</div></div>
              <div className="analytics-card"><div className="analytics-label">Today</div><div className="analytics-value teal">{enquiries.filter((e) => e.time.startsWith(new Date().toLocaleDateString("en-IN"))).length}</div></div>
              <div className="analytics-card">
                <div className="analytics-label">Most Enquired</div>
                <div style={{ fontSize:"0.88rem", fontWeight:800, marginTop:4, color:"var(--text)" }}>
                  {enquiries.length === 0 ? "—" : (() => {
                    const counts = {};
                    enquiries.forEach((e) => counts[e.productName] = (counts[e.productName] || 0) + 1);
                    return Object.entries(counts).sort((a,b) => b[1]-a[1])[0]?.[0] || "—";
                  })()}
                </div>
              </div>
            </div>

            <div className="enquiry-panel">
              <div className="enquiry-panel-title">
                📋 Enquiry Log
                {enquiries.length > 0 && (
                  <button className="enquiry-clear" onClick={() => { if(window.confirm("Clear all enquiry records?")) clearEnquiries(); }}>
                    Clear All
                  </button>
                )}
              </div>
              {enquiries.length === 0 ? (
                <div style={{ textAlign:"center", padding:"40px 20px", color:"var(--text-muted)" }}>
                  <div style={{ fontSize:"2.5rem", marginBottom:10 }}>💬</div>
                  <div style={{ fontWeight:700 }}>No enquiries yet.</div>
                  <div style={{ fontSize:"0.82rem", marginTop:4 }}>When customers click WhatsApp on a product, it appears here.</div>
                </div>
              ) : (
                <div className="enquiry-table-wrap">
                  <table className="enquiry-table">
                    <thead>
                      <tr><th>#</th><th>Date & Time</th><th>Product</th><th>Category</th><th>Price</th><th>Sizes</th></tr>
                    </thead>
                    <tbody>
                      {enquiries.map((e, i) => (
                        <tr key={e.id}>
                          <td style={{ color:"var(--text-muted)", fontWeight:700 }}>{enquiries.length - i}</td>
                          <td style={{ fontSize:"0.78rem", color:"var(--text-muted)" }}>{e.time}</td>
                          <td style={{ fontWeight:800 }}>{e.productName}</td>
                          <td><span className={`cat-pill cat-${(e.category || "").toLowerCase()}`}>{e.category}</span></td>
                          <td style={{ fontWeight:800, color:"var(--coral)" }}>{e.price}</td>
                          <td style={{ fontSize:"0.78rem", color:"var(--text-muted)" }}>{e.sizes}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Google Sheets setup reminder */}
            {GOOGLE_SHEET_URL === "YOUR_APPS_SCRIPT_WEB_APP_URL" && (
              <div style={{ background:"#fef3c7", border:"2px solid #FCD34D", borderRadius:"14px", padding:"20px 24px" }}>
                <div style={{ fontFamily:"'Baloo 2',cursive", fontSize:"1rem", fontWeight:800, marginBottom:8 }}>
                  📊 Connect to Google Sheets (Free — 5 min setup)
                </div>
                <div style={{ fontSize:"0.85rem", color:"var(--text-muted)", lineHeight:1.65 }}>
                  <strong>Step 1:</strong> Create a new Google Sheet at sheets.google.com<br/>
                  <strong>Step 2:</strong> Click Extensions → Apps Script<br/>
                  <strong>Step 3:</strong> Paste the script from the bottom of BMSKidsWear.jsx<br/>
                  <strong>Step 4:</strong> Click Deploy → New Deployment → Web App → Anyone → Deploy<br/>
                  <strong>Step 5:</strong> Copy the Web App URL and paste it into GOOGLE_SHEET_URL at the top of this file<br/>
                  <strong>Done!</strong> Every WhatsApp enquiry will now automatically appear in your Google Sheet.
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {showForm && (
        <ProductForm initial={editing} onSave={handleSave} onClose={() => { setShowForm(false); setEditing(null); }} fbActive={fbActive} />
      )}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   ADMIN LOGIN
══════════════════════════════════════════════════════════════════ */
function AdminLogin({ onLogin, onBack }) {
  const [pw, setPw]   = useState("");
  const [err, setErr] = useState("");
  const attempt = () => {
    if (pw === SHOP_CONFIG.adminPassword) { onLogin(); setErr(""); }
    else { setErr("Incorrect password. Please try again."); setPw(""); }
  };
  return (
    <div className="login-wrap">
      <div className="login-box">
        <div className="login-logo">BMS <span>Kids</span> Wear</div>
        <div className="login-sub">Owner Admin Panel — Restricted Access</div>
        <div className="login-heading">🔐 Admin Login</div>
        {err && <div className="login-err">⚠️ {err}</div>}
        <input className="login-input" type="password" placeholder="Enter admin password..." value={pw}
          onChange={(e) => setPw(e.target.value)} onKeyDown={(e) => e.key === "Enter" && attempt()} autoFocus />
        <button className="login-btn" onClick={attempt}>Login to Admin Panel</button>
        <button className="login-back" onClick={onBack}>← Back to Store</button>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   STOREFRONT
══════════════════════════════════════════════════════════════════ */
function Storefront({ products, loading, onAdmin, onEnquiry }) {
  const [activeCat, setActiveCat] = useState("all");
  const [search, setSearch]       = useState("");
  const productRef = useRef(null);
  const visitRef   = useRef(null);

  const featured = useMemo(() =>
    products.filter((p) => p.featured && p.inStock).slice(0, 8),
  [products]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return products.filter((p) => {
      const matchCat    = activeCat === "all" || p.category === activeCat;
      const matchSearch = !q || p.name.toLowerCase().includes(q) || (p.subcategory || "").toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [products, activeCat, search]);

  const catCount = useCallback((k) =>
    k === "all" ? products.length : products.filter((p) => p.category === k).length,
  [products]);

  const scrollTo = (ref) => ref.current?.scrollIntoView({ behavior:"smooth", block:"start" });

  const storeWaLink = () => {
    const clean = SHOP_CONFIG.whatsapp.replace(/\D/g, "");
    const msg = encodeURIComponent("Hello BMS Kids Wear! 👋 I'd like to enquire about your products. Can you share more details?");
    return `https://wa.me/${clean}?text=${msg}`;
  };

  return (
    <div className="bms-root">
      {/* NAV */}
      <nav className="bms-nav">
        <div>
          <div className="bms-logo">BMS <span>Kids</span> Wear</div>
          <div className="bms-tagline">{SHOP_CONFIG.tagline}</div>
        </div>
        <div className="nav-search-wrap">
          <span className="nav-search-icon">🔍</span>
          <input className="nav-search" placeholder="Search products..."
            value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="nav-right">
          <a href={`tel:${SHOP_CONFIG.phone}`} className="nav-call-btn">📞 <span>Call Now</span></a>
          <button className="nav-admin-btn" onClick={onAdmin}>Admin</button>
        </div>
      </nav>

      {/* Loading */}
      {loading && (
        <div className="loading-overlay">
          <div className="spinner"></div>
          <div className="loading-text">Loading products...</div>
        </div>
      )}

      {/* HERO */}
      <section className="bms-hero">
        <div className="hero-content">
          {/* ✅ Fixed: uses dynamic year from SHOP_CONFIG */}
          <div className="hero-pill">✨ New Collection {SHOP_CONFIG.year}</div>
          <h1 className="hero-title">Dress Your Family<br />in <em>Comfort & Style</em></h1>
          <p className="hero-sub">Premium clothing for Men, Women & Kids — visit us today!</p>
          <div className="hero-btns">
            <button className="hero-cta-primary" onClick={() => scrollTo(productRef)}>Browse Products →</button>
            <button className="hero-cta-secondary" onClick={() => scrollTo(visitRef)}>📍 Visit Our Store</button>
          </div>
          <div className="hero-stats">
            <div className="hero-stat"><div className="hero-stat-num">500+</div><div className="hero-stat-label">Products</div></div>
            <div className="hero-stat"><div className="hero-stat-num">9+</div><div className="hero-stat-label">Years</div></div>
            <div className="hero-stat"><div className="hero-stat-num">5000+</div><div className="hero-stat-label">Customers</div></div>
            <div className="hero-stat"><div className="hero-stat-num">4.9 ⭐</div><div className="hero-stat-label">Rating</div></div>
          </div>
        </div>
      </section>

      {/* FEATURED */}
      {featured.length > 0 && (
        <div className="featured-strip">
          <div className="strip-title">⭐ <span>Featured</span> Products</div>
          <div className="featured-scroll">
            {featured.map((p) => <FeaturedCard key={p.id} product={p} />)}
          </div>
        </div>
      )}

      {/* CATEGORY BAR */}
      <div className="cat-section">
        <div className="cat-bar">
          {CATEGORIES.map((c) => (
            <button key={c.key} className={`cat-chip ${activeCat === c.key ? "active" : ""}`}
              onClick={() => { setActiveCat(c.key); setSearch(""); scrollTo(productRef); }}>
              {c.icon} {c.label}
              <span className="cat-count">{catCount(c.key)}</span>
            </button>
          ))}
        </div>
      </div>

      {/* PRODUCTS */}
      <section className="products-section" ref={productRef}>
        <div className="section-header">
          <div>
            <div className="section-title">
              {search ? `Search: "${search}"` : (CATEGORIES.find((c) => c.key === activeCat)?.label || "All Products")}
            </div>
            <div className="section-subtitle">
              {search ? "Results across all categories" : `All ${activeCat === "all" ? "" : activeCat + " "}products`}
            </div>
          </div>
          <div className="item-count">{filtered.length} items</div>
        </div>

        {filtered.length === 0 ? (
          <div className="empty-state">
            <div className="ee">🔍</div>
            <h3>Nothing found</h3>
            <p>Try a different keyword or browse a category.</p>
            <button className="empty-reset" onClick={() => { setSearch(""); setActiveCat("all"); }}>Clear Search</button>
          </div>
        ) : (
          <div className="product-grid">
            {filtered.map((p) => <ProductCard key={p.id} product={p} onEnquiry={onEnquiry} />)}
          </div>
        )}
      </section>

      {/* WHY CHOOSE US */}
      <section className="why-section">
        <div className="section-heading">
          <h2>Why Choose <span>BMS Kids Wear?</span></h2>
          <p>We are more than just a clothing shop — we are your family's style partner.</p>
        </div>
        <div className="why-grid">
          {WHY_US.map((w, i) => (
            <div className="why-card" key={i}>
              <div className="why-icon">{w.icon}</div>
              <div className="why-title">{w.title}</div>
              <div className="why-desc">{w.desc}</div>
            </div>
          ))}
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="testimonials-section">
        <div className="section-heading">
          <h2>What Our <span style={{ color:"var(--coral)" }}>Customers</span> Say</h2>
          <p>Real reviews from real families who love shopping with us.</p>
        </div>
        <div className="testi-grid">
          {TESTIMONIALS.map((t, i) => (
            <div className="testi-card" key={i}>
              <div className="testi-stars">{"★".repeat(t.stars)}</div>
              <div className="testi-text">"{t.text}"</div>
              <div className="testi-author">
                <div className="testi-avatar">{t.name[0]}</div>
                <div>
                  <div className="testi-name">{t.name}</div>
                  <div className="testi-loc">📍 {t.location}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* VISIT STORE */}
      <section className="visit-section" ref={visitRef}>
        <div className="visit-content">
          <div className="visit-title">Come Visit <span>Our Store!</span></div>
          <div className="visit-sub">📍 {SHOP_CONFIG.address}</div>
          <div className="visit-sub" style={{ marginBottom:12 }}>{SHOP_CONFIG.city}</div>
          <div className="visit-hours">🕐 {SHOP_CONFIG.openHours}</div>
          <div className="visit-btns">
            <a href={storeWaLink()} target="_blank" rel="noopener noreferrer" className="vbtn-wa">
              {WA_SVG} Chat on WhatsApp
            </a>
            <a href={`tel:${SHOP_CONFIG.phone}`} className="vbtn-call">📞 Call: {SHOP_CONFIG.phone}</a>
          </div>
        </div>
      </section>

      {/* GOOGLE MAPS */}
      <div className="maps-section">
        <div className="maps-card">
          <div className="maps-header">
            <div>
              <div className="maps-title">📍 Find Us Here</div>
              <div className="maps-address">{SHOP_CONFIG.address}, {SHOP_CONFIG.city}</div>
            </div>
            <a href={`https://www.google.com/maps/search/${encodeURIComponent(SHOP_CONFIG.name + " " + SHOP_CONFIG.address)}`}
              target="_blank" rel="noopener noreferrer" className="maps-open-btn">
              Open in Google Maps ↗
            </a>
          </div>
          <iframe title="Store Location" className="maps-iframe" src={SHOP_CONFIG.mapsEmbed}
            allowFullScreen loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
        </div>
      </div>

      {/* FOOTER */}
      <footer className="bms-footer">
        <div className="footer-top">
          <div>
            <div className="footer-brand-name">BMS Kids Wear</div>
            <div style={{ fontSize:"0.82rem", lineHeight:1.55 }}>
              {SHOP_CONFIG.tagline}<br />Serving families since 2015.
            </div>
          </div>
          <div>
            <div className="footer-col-title">Categories</div>
            {CATEGORIES.slice(1).map((c) => (
              <span key={c.key} className="footer-link">{c.icon} {c.label}</span>
            ))}
          </div>
          <div>
            <div className="footer-col-title">Contact</div>
            <a href={`tel:${SHOP_CONFIG.phone}`} className="footer-link">📞 {SHOP_CONFIG.phone}</a>
            <a href={`https://wa.me/${SHOP_CONFIG.whatsapp}`} target="_blank" rel="noopener noreferrer" className="footer-link">💬 WhatsApp Chat</a>
            <a href={SHOP_CONFIG.instagram} target="_blank" rel="noopener noreferrer" className="footer-link">📸 Instagram</a>
            <div className="footer-link" style={{ cursor:"default" }}>📍 {SHOP_CONFIG.city}</div>
          </div>
          <div>
            <div className="footer-col-title">Store Hours</div>
            <div className="footer-link" style={{ cursor:"default", lineHeight:1.7 }}>{SHOP_CONFIG.openHours}</div>
          </div>
        </div>
        <hr className="footer-divider" />
        <div className="footer-bottom">
          <span>© {SHOP_CONFIG.year} BMS Kids Wear. All rights reserved.</span>
          <span style={{ color:"var(--coral)", fontWeight:800 }}>Made with ❤️ for your family</span>
        </div>
      </footer>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   ROOT APP
══════════════════════════════════════════════════════════════════ */
export default function BMSKidsWear() {
  const [view,      setView]      = useState("store");
  const [adminAuth, setAdminAuth] = useState(false);
  const { products, loading, fbActive, addProduct, updateProduct, deleteProduct } = useProducts();
  const { toast, show: showToast } = useToast();
  const { enquiries, logEnquiry, clearEnquiries } = useEnquiries();

  useEffect(() => { injectStyles(); }, []);

  const goAdmin = () => adminAuth ? setView("admin") : setView("adminLogin");

  return (
    <>
      {view === "store" && (
        <Storefront products={products} loading={loading} onAdmin={goAdmin} onEnquiry={logEnquiry} />
      )}

      {view === "adminLogin" && (
        <AdminLogin
          onLogin={() => { setAdminAuth(true); setView("admin"); }}
          onBack={() => setView("store")}
        />
      )}

      {view === "admin" && (
        <AdminPanel
          products={products} loading={loading} fbActive={fbActive}
          addProduct={addProduct} updateProduct={updateProduct} deleteProduct={deleteProduct}
          onLogout={() => { setAdminAuth(false); setView("store"); }}
          showToast={showToast}
          enquiries={enquiries} clearEnquiries={clearEnquiries}
        />
      )}

      {toast && (
        <div className={`bms-toast ${toast.type}`}>
          {toast.type === "success" ? "✅" : toast.type === "info" ? "ℹ️" : "🗑️"} {toast.msg}
        </div>
      )}
    </>
  );
}

/*
════════════════════════════════════════════════════════════════════
  📊 PHASE 3 — GOOGLE APPS SCRIPT CODE
  Paste this into your Google Sheet's Apps Script editor

  Steps:
  1. Open your Google Sheet
  2. Click Extensions → Apps Script
  3. Delete all existing code
  4. Paste everything below this comment block
  5. Click Save (Ctrl+S)
  6. Click Deploy → New Deployment
  7. Type: Web App
  8. Execute as: Me
  9. Who has access: Anyone
  10. Click Deploy → Copy the Web App URL
  11. Paste that URL into GOOGLE_SHEET_URL at the top of this file

── COPY FROM HERE ──────────────────────────────────────────────────

function doPost(e) {
  try {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();

    // Add headers if sheet is empty
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(["#", "Date & Time", "Product Name", "Category", "Price", "Sizes", "Contact"]);
      sheet.getRange(1, 1, 1, 7).setFontWeight("bold").setBackground("#FF6B6B").setFontColor("#ffffff");
    }

    var data = JSON.parse(e.postData.contents);
    var rowNum = sheet.getLastRow();

    sheet.appendRow([
      rowNum,
      data.timestamp   || new Date().toLocaleString(),
      data.productName || "—",
      data.category    || "—",
      data.price       || "—",
      data.sizes       || "—",
      data.contact     || "—",
    ]);

    return ContentService
      .createTextOutput(JSON.stringify({ status: "success", row: rowNum }))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ status: "error", message: err.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet(e) {
  return ContentService
    .createTextOutput("BMS Kids Wear — Enquiry Tracker is running!")
    .setMimeType(ContentService.MimeType.TEXT);
}

── COPY UNTIL HERE ─────────────────────────────────────────────────
════════════════════════════════════════════════════════════════════
*/
