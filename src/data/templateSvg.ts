/**
 * Authentic SVG Template replicating "Untitled design.svg"
 * Dimensions: 1080 x 1620
 * Contains the complete frame, top header with Tirupati Balaji & Dr. Edupuganti Padmaja Rani,
 * date pill container, cream parchment card with central golden divider, all 13 icons,
 * and the complete astrologer branding footer.
 */

export function getPanchangamSvgTemplate(): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1620" width="1080" height="1620">
  <defs>
    <!-- Background Gradient -->
    <linearGradient id="bgGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#081432"/>
      <stop offset="25%" stop-color="#040B1D"/>
      <stop offset="70%" stop-color="#030814"/>
      <stop offset="100%" stop-color="#01040A"/>
    </linearGradient>

    <!-- Gold Gradients -->
    <linearGradient id="goldGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#FFE885"/>
      <stop offset="35%" stop-color="#D4AF37"/>
      <stop offset="70%" stop-color="#FFF3A8"/>
      <stop offset="100%" stop-color="#AA820A"/>
    </linearGradient>

    <linearGradient id="titleGoldGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#FFFCE6"/>
      <stop offset="30%" stop-color="#FFDD55"/>
      <stop offset="70%" stop-color="#FFAA00"/>
      <stop offset="100%" stop-color="#D48800"/>
    </linearGradient>

    <!-- Date Bar Maroon Gradient -->
    <linearGradient id="dateBarGrad" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#420606"/>
      <stop offset="20%" stop-color="#6B0F0F"/>
      <stop offset="50%" stop-color="#881515"/>
      <stop offset="80%" stop-color="#6B0F0F"/>
      <stop offset="100%" stop-color="#420606"/>
    </linearGradient>

    <!-- Cream Card Gradient -->
    <linearGradient id="creamCardGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#FFFDF7"/>
      <stop offset="50%" stop-color="#FFF8EA"/>
      <stop offset="100%" stop-color="#FFF2D6"/>
    </linearGradient>

    <!-- Footer Gradient -->
    <linearGradient id="footerGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#2D0606"/>
      <stop offset="40%" stop-color="#1F0404"/>
      <stop offset="100%" stop-color="#120101"/>
    </linearGradient>

    <!-- Filters for Glow & Shadows -->
    <filter id="goldGlow" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="4" result="blur"/>
      <feComposite in="SourceGraphic" in2="blur" operator="over"/>
    </filter>

    <filter id="softShadow" x="-10%" y="-10%" width="120%" height="120%">
      <feDropShadow dx="0" dy="4" stdDeviation="5" flood-color="#000000" flood-opacity="0.6"/>
    </filter>
  </defs>

  <!-- 1. BASE BACKGROUND -->
  <rect width="1080" height="1620" fill="url(#bgGrad)"/>

  <!-- Ornate Golden Outer Border -->
  <rect x="12" y="12" width="1056" height="1596" fill="none" stroke="url(#goldGrad)" stroke-width="5" rx="8"/>
  <rect x="20" y="20" width="1040" height="1580" fill="none" stroke="#D4AF37" stroke-width="1.5" rx="6"/>

  <!-- Corner Filigree Accents -->
  <!-- Top Left -->
  <path d="M22 22 L70 22 C60 35 35 60 22 70 Z M22 22 Q45 45 68 22 Q45 45 22 68" fill="url(#goldGrad)" opacity="0.85"/>
  <!-- Top Right -->
  <path d="M1058 22 L1010 22 C1020 35 1045 60 1058 70 Z M1058 22 Q1035 45 1012 22 Q1035 45 1058 68" fill="url(#goldGrad)" opacity="0.85"/>
  <!-- Bottom Left -->
  <path d="M22 1598 L70 1598 C60 1585 35 1560 22 1550 Z M22 1598 Q45 1575 68 1598 Q45 1575 22 1552" fill="url(#goldGrad)" opacity="0.85"/>
  <!-- Bottom Right -->
  <path d="M1058 1598 L1010 1598 C1020 1585 1045 1560 1058 1550 Z M1058 1598 Q1035 1575 1012 1598 Q1035 1575 1058 1552" fill="url(#goldGrad)" opacity="0.85"/>

  <!-- 2. TOP HEADER SECTION -->
  <!-- Hanging Temple Bell / Deepam -->
  <g transform="translate(540, 20)">
    <line x1="0" y1="0" x2="0" y2="28" stroke="url(#goldGrad)" stroke-width="3"/>
    <circle cx="0" cy="30" r="4" fill="#FFE885"/>
    <path d="M -12 34 Q 0 28 12 34 L 14 50 Q 0 54 -14 50 Z" fill="url(#goldGrad)" stroke="#B38600" stroke-width="1.5"/>
    <circle cx="0" cy="54" r="3.5" fill="#FFE885"/>
    <!-- Deepam Flame -->
    <path d="M 0 58 Q 5 66 0 74 Q -5 66 0 58 Z" fill="#FF5500"/>
    <path d="M 0 62 Q 3 67 0 72 Q -3 67 0 62 Z" fill="#FFEE55"/>
  </g>

  <!-- Subhadinam Banner Text -->
  <g transform="translate(540, 68)">
    <text text-anchor="middle" font-family="'Noto Sans Telugu', sans-serif" font-weight="bold" font-size="28" fill="#FFFFFF" letter-spacing="1">
      ༺ శుభదినం ༻
    </text>
    <!-- Flourish flanking dots -->
    <circle cx="-135" cy="-8" r="3" fill="#FFD700"/>
    <path d="M -145 -8 Q -160 -15 -175 -8 Q -160 -1 -145 -8" fill="url(#goldGrad)"/>
    <circle cx="135" cy="-8" r="3" fill="#FFD700"/>
    <path d="M 145 -8 Q 160 -15 175 -8 Q 160 -1 145 -8" fill="url(#goldGrad)"/>
  </g>

  <!-- Large Glowing Title: నేటి పంచాంగం -->
  <g transform="translate(540, 142)">
    <!-- 3D Shadow -->
    <text text-anchor="middle" font-family="Ramabhadra, 'Noto Sans Telugu', sans-serif" font-weight="900" font-size="74" fill="#000000" opacity="0.9" dx="0" dy="6">
      నేటి పంచాంగం
    </text>
    <text text-anchor="middle" font-family="Ramabhadra, 'Noto Sans Telugu', sans-serif" font-weight="900" font-size="74" fill="#7A4500" dx="0" dy="3">
      నేటి పంచాంగం
    </text>
    <!-- Foreground Glowing Text -->
    <text text-anchor="middle" font-family="Ramabhadra, 'Noto Sans Telugu', sans-serif" font-weight="900" font-size="74" fill="url(#titleGoldGrad)" filter="url(#goldGlow)">
      నేటి పంచాంగం
    </text>
    <text text-anchor="middle" font-family="Ramabhadra, 'Noto Sans Telugu', sans-serif" font-weight="900" font-size="74" fill="#FFFCE6" opacity="0.6">
      నేటి పంచాంగం
    </text>

    <!-- Under-Title Ornate Golden Divider -->
    <path d="M -160 22 Q 0 16 160 22 Q 0 28 -160 22 Z" fill="url(#goldGrad)"/>
    <circle cx="0" cy="22" r="5" fill="#FFE885" stroke="#996600" stroke-width="1.5"/>
    <circle cx="-50" cy="22" r="3" fill="#FFE885"/>
    <circle cx="50" cy="22" r="3" fill="#FFE885"/>
  </g>

  <!-- Deity Art (Left Header: Sri Venkateswara Swamy / Balaji) -->
  <g id="deityBalaji" transform="translate(50, 22)">
    <!-- Golden Prabhavali Arch -->
    <path d="M 40 185 Q 40 25 110 25 Q 180 25 180 185 Z" fill="#140702" stroke="url(#goldGrad)" stroke-width="5"/>
    <path d="M 52 185 Q 52 40 110 40 Q 168 40 168 185" fill="none" stroke="#AA820A" stroke-width="2"/>
    <!-- Kirtimukha Crown at apex -->
    <circle cx="110" cy="26" r="10" fill="url(#goldGrad)"/>
    <!-- Venkateswara Figure -->
    <!-- Crown (Kiritam) -->
    <path d="M 98 62 L 122 62 L 118 42 L 102 42 Z" fill="url(#goldGrad)" stroke="#664400" stroke-width="1"/>
    <!-- Face with Namam -->
    <rect x="100" y="62" width="20" height="22" rx="4" fill="#111111"/>
    <!-- Thiruman Namam -->
    <path d="M 105 65 L 107 76 L 110 77 L 113 76 L 115 65" fill="#FFFFFF"/>
    <line x1="110" y1="65" x2="110" y2="76" stroke="#DD0000" stroke-width="2"/>
    <!-- Chest, Garlands and Hands -->
    <!-- Shankha (Left upper) & Chakra (Right upper) -->
    <circle cx="75" cy="80" r="11" fill="url(#goldGrad)" stroke="#FFFFFF" stroke-width="1.5"/>
    <circle cx="145" cy="80" r="11" fill="url(#goldGrad)" stroke="#FFFFFF" stroke-width="1.5"/>
    <!-- Golden Body Armor & Garlands -->
    <path d="M 85 84 Q 110 80 135 84 L 140 145 Q 110 160 80 145 Z" fill="#0A0A0A" stroke="url(#goldGrad)" stroke-width="3"/>
    <!-- Multicolored Flower Garlands (Vanamala) -->
    <path d="M 70 85 Q 110 180 150 85" fill="none" stroke="#FF2266" stroke-width="8" stroke-linecap="round"/>
    <path d="M 72 85 Q 110 176 148 85" fill="none" stroke="#FFDD00" stroke-width="5" stroke-linecap="round"/>
    <path d="M 74 85 Q 110 172 146 85" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round"/>
    <!-- Lower Garlands & Lotus Base -->
    <rect x="60" y="172" width="100" height="16" rx="4" fill="url(#goldGrad)" stroke="#664400"/>
    <text x="110" y="184" text-anchor="middle" font-size="10" fill="#332200" font-weight="bold">శ్రీ వేంకటేశ్వర</text>
  </g>

  <!-- Astrologer Portrait Area (Right Header: Dr. Edupuganti Padmaja Rani) -->
  <g id="astrologerPortrait" transform="translate(810, 22)">
    <!-- Golden Aura Glow Frame -->
    <circle cx="110" cy="100" r="82" fill="#0A1838" stroke="url(#goldGrad)" stroke-width="4" filter="url(#softShadow)"/>
    <circle cx="110" cy="100" r="76" fill="none" stroke="#FFE885" stroke-width="1.5" stroke-dasharray="6,4"/>

    <!-- Seated Woman in Traditional White & Red Border Saree in Prayer Pose -->
    <!-- Halo Background -->
    <circle cx="110" cy="68" r="32" fill="#FFF2B2" opacity="0.3"/>
    <!-- Hair Bun -->
    <circle cx="110" cy="56" r="26" fill="#1A110D"/>
    <!-- Face -->
    <ellipse cx="110" cy="62" r="18" fill="#F8C8A0"/>
    <!-- Bindi & Smile -->
    <circle cx="110" cy="58" r="2" fill="#B30000"/>
    <!-- Traditional Saree with Red/Gold Zari Pallu -->
    <path d="M 85 92 Q 110 82 135 92 L 155 155 Q 110 162 65 155 Z" fill="#F8F6F0" stroke="#AA1111" stroke-width="3"/>
    <!-- Red Pallu Sash across shoulder -->
    <path d="M 86 92 L 140 148 L 126 155 L 75 102 Z" fill="#B81414"/>
    <path d="M 86 92 L 140 148" stroke="#FFD700" stroke-width="3"/>
    <!-- Namaste / Anjali Mudra Folded Hands -->
    <!-- Gold Bangles -->
    <rect x="94" y="98" width="8" height="4" fill="#FFD700"/>
    <rect x="118" y="98" width="8" height="4" fill="#FFD700"/>
    <path d="M 104 96 L 110 80 L 116 96 Z" fill="#F8C8A0" stroke="#D2996E" stroke-width="1"/>
    <!-- Wooden Book Stand (Vyasa Peetham) in front -->
    <path d="M 90 145 L 130 145 L 125 168 L 95 168 Z" fill="#4A2610" stroke="#7A4515" stroke-width="1.5"/>
    <path d="M 98 145 L 122 168 M 122 145 L 98 168" stroke="#311707" stroke-width="2"/>
    <rect x="88" y="142" width="44" height="4" rx="2" fill="#AA7030"/>
  </g>

  <!-- 3. DATE CONTAINER BAR (Covering placeholder with authentic gradient) -->
  <g id="dateBarContainer" transform="translate(540, 232)">
    <!-- Ornate Golden Outermost Flourish Wings -->
    <path d="M -430 0 C -450 -25 -470 0 -485 0 C -470 0 -450 25 -430 0 Z" fill="url(#goldGrad)"/>
    <path d="M 430 0 C 450 -25 470 0 485 0 C 470 0 450 25 430 0 Z" fill="url(#goldGrad)"/>
    <circle cx="-470" cy="0" r="4" fill="#FFE885"/>
    <circle cx="470" cy="0" r="4" fill="#FFE885"/>

    <!-- Main Pill Container -->
    <rect x="-425" y="-32" width="850" height="64" rx="32" fill="url(#dateBarGrad)" stroke="url(#goldGrad)" stroke-width="3.5" filter="url(#softShadow)"/>
    <!-- Inner Fine Gold Inset Border -->
    <rect x="-418" y="-27" width="836" height="54" rx="27" fill="none" stroke="#FFAA00" stroke-width="1.5" opacity="0.8"/>
  </g>

  <!-- 4. MAIN CREAM PARCHMENT CARD -->
  <g id="mainCreamCard" transform="translate(540, 775)">
    <!-- Card Base -->
    <rect x="-490" y="-455" width="980" height="910" rx="24" fill="url(#creamCardGrad)" stroke="#C89D2B" stroke-width="3.5" filter="url(#softShadow)"/>
    <!-- Inner Inset Golden Frame -->
    <rect x="-480" y="-445" width="960" height="890" rx="18" fill="none" stroke="#E2C288" stroke-width="1.5"/>

    <!-- Central Vertical Decorative Divider -->
    <line x1="0" y1="-435" x2="0" y2="435" stroke="#D4AF37" stroke-width="2" stroke-dasharray="8,6"/>
    <!-- Central Divider Mandala Emblems -->
    <!-- Top Emblem -->
    <g transform="translate(0, -425)">
      <polygon points="0,-10 8,0 0,10 -8,0" fill="#D4AF37"/>
      <circle cx="0" cy="0" r="3" fill="#7E0F0F"/>
    </g>
    <!-- Center Emblem -->
    <g transform="translate(0, 0)">
      <circle cx="0" cy="0" r="16" fill="none" stroke="#D4AF37" stroke-width="2"/>
      <polygon points="0,-14 10,0 0,14 -10,0" fill="#D4AF37"/>
      <circle cx="0" cy="0" r="5" fill="#7E0F0F"/>
    </g>
    <!-- Bottom Emblem -->
    <g transform="translate(0, 425)">
      <polygon points="0,-10 8,0 0,10 -8,0" fill="#D4AF37"/>
      <circle cx="0" cy="0" r="3" fill="#7E0F0F"/>
    </g>

    <!-- Subtle Horizontal Row Dividers -->
    <!-- Left Column Lines -->
    <line x1="-470" y1="-320" x2="-20" y2="-320" stroke="#E8D5B0" stroke-width="1" stroke-dasharray="3,3"/>
    <line x1="-470" y1="-185" x2="-20" y2="-185" stroke="#E8D5B0" stroke-width="1" stroke-dasharray="3,3"/>
    <line x1="-470" y1="-50" x2="-20" y2="-50" stroke="#E8D5B0" stroke-width="1" stroke-dasharray="3,3"/>
    <line x1="-470" y1="85" x2="-20" y2="85" stroke="#E8D5B0" stroke-width="1" stroke-dasharray="3,3"/>
    <line x1="-470" y1="220" x2="-20" y2="220" stroke="#E8D5B0" stroke-width="1" stroke-dasharray="3,3"/>

    <!-- Right Column Lines -->
    <line x1="20" y1="-340" x2="470" y2="-340" stroke="#E8D5B0" stroke-width="1" stroke-dasharray="3,3"/>
    <line x1="20" y1="-225" x2="470" y2="-225" stroke="#E8D5B0" stroke-width="1" stroke-dasharray="3,3"/>
    <line x1="20" y1="-110" x2="470" y2="-110" stroke="#E8D5B0" stroke-width="1" stroke-dasharray="3,3"/>
    <line x1="20" y1="5" x2="470" y2="5" stroke="#E8D5B0" stroke-width="1" stroke-dasharray="3,3"/>
    <line x1="20" y1="120" x2="470" y2="120" stroke="#E8D5B0" stroke-width="1" stroke-dasharray="3,3"/>
    <line x1="20" y1="235" x2="470" y2="235" stroke="#E8D5B0" stroke-width="1" stroke-dasharray="3,3"/>
  </g>

  <!-- 5. ALL 13 ICONS (LEFT 6, RIGHT 7) -->
  <!-- LEFT COLUMN ICONS -->
  <!-- 1. Sun (Sunrise) -->
  <g id="iconSun" transform="translate(105, 385)">
    <circle cx="0" cy="0" r="16" fill="#FFAA00" stroke="#CC4400" stroke-width="2"/>
    <!-- Radiant Rays -->
    <g stroke="#FF7700" stroke-width="2.5" stroke-linecap="round">
      <line x1="0" y1="-26" x2="0" y2="-19"/>
      <line x1="0" y1="19" x2="0" y2="26"/>
      <line x1="-26" y1="0" x2="-19" y2="0"/>
      <line x1="19" y1="0" x2="26" y2="0"/>
      <line x1="-18" y1="-18" x2="-13" y2="-13"/>
      <line x1="13" y1="13" x2="18" y2="18"/>
      <line x1="18" y1="-18" x2="13" y2="-13"/>
      <line x1="-13" y1="13" x2="-18" y2="18"/>
    </g>
    <circle cx="0" cy="0" r="11" fill="#FFEE33"/>
  </g>

  <!-- 2. Sunset over water (Sunset) -->
  <g id="iconSunset" transform="translate(105, 520)">
    <!-- Setting Sun Half Circle -->
    <path d="M -18 0 A 18 18 0 0 1 18 0 Z" fill="#FF5500"/>
    <path d="M -13 0 A 13 13 0 0 1 13 0 Z" fill="#FFAA00"/>
    <path d="M -8 0 A 8 8 0 0 1 8 0 Z" fill="#FFEE55"/>
    <!-- Water Waves -->
    <path d="M -24 4 Q -12 0 0 4 Q 12 8 24 4" fill="none" stroke="#0077CC" stroke-width="2.5"/>
    <path d="M -22 10 Q -11 6 0 10 Q 11 14 22 10" fill="none" stroke="#0055AA" stroke-width="2"/>
    <path d="M -18 16 Q -9 13 0 16 Q 9 19 18 16" fill="none" stroke="#003388" stroke-width="2"/>
  </g>

  <!-- 3. Crescent Moon (Tithi) -->
  <g id="iconMoon" transform="translate(105, 655)">
    <path d="M 6 -22 A 22 22 0 1 0 6 22 A 17 17 0 1 1 6 -22 Z" fill="#0A3C6E" stroke="#2299EE" stroke-width="1.5"/>
    <circle cx="-5" cy="-2" r="2" fill="#55CCFF" opacity="0.6"/>
    <circle cx="-2" cy="7" r="1.5" fill="#55CCFF" opacity="0.6"/>
  </g>

  <!-- 4. Star (Nakshatram) -->
  <g id="iconStar" transform="translate(105, 790)">
    <polygon points="0,-24 7,-7 24,-7 10,4 15,21 0,10 -15,21 -10,4 -24,-7 -7,-7" fill="#14346E" stroke="#FF5500" stroke-width="2.5"/>
    <polygon points="0,-16 4,-4 16,-4 7,3 10,14 0,7 -10,14 -7,3 -16,-4 -4,-4" fill="#FFAA00"/>
    <circle cx="0" cy="0" r="3" fill="#FFFFFF"/>
  </g>

  <!-- 5. Om in Green Badge (Yogam) -->
  <g id="iconOm" transform="translate(105, 925)">
    <circle cx="0" cy="0" r="22" fill="#1B6628" stroke="#33AA44" stroke-width="2"/>
    <circle cx="0" cy="0" r="19" fill="#248033"/>
    <!-- Om ॐ Symbol in White -->
    <text x="0" y="8" text-anchor="middle" font-family="'Noto Sans Telugu', sans-serif" font-weight="bold" font-size="24" fill="#FFFFFF">
      🕉
    </text>
  </g>

  <!-- 6. Golden Kalash (Karanam) -->
  <g id="iconKalash" transform="translate(105, 1060)">
    <!-- Base Pot -->
    <ellipse cx="0" cy="14" rx="14" ry="4" fill="#AA7700"/>
    <path d="M -16 6 Q -22 14 0 20 Q 22 14 16 6 Q 14 -2 0 -2 Q -14 -2 -16 6 Z" fill="#D4AF37" stroke="#885500" stroke-width="1.5"/>
    <!-- Swastika / Red Om on pot -->
    <circle cx="0" cy="9" r="4" fill="#AA0000"/>
    <!-- Mango Leaves & Coconut -->
    <path d="M -14 -2 Q -22 -14 -12 -18 Q -4 -10 -4 -2 Z" fill="#2D7A1D"/>
    <path d="M 14 -2 Q 22 -14 12 -18 Q 4 -10 4 -2 Z" fill="#2D7A1D"/>
    <path d="M 0 -2 Q 0 -18 -8 -16 Q -4 -8 0 -2 Z" fill="#3D9A2A"/>
    <path d="M 0 -2 Q 0 -18 8 -16 Q 4 -8 0 -2 Z" fill="#3D9A2A"/>
    <!-- Coconut -->
    <circle cx="0" cy="-12" r="7" fill="#6A3B18"/>
  </g>

  <!-- RIGHT COLUMN ICONS -->
  <!-- 1. Snake / Coiled Serpent (Rahu Kalam) -->
  <g id="iconSnake" transform="translate(600, 385)">
    <path d="M 0 -20 C 14 -20 18 -10 10 -4 C 2 2 16 10 8 16 C 0 22 -14 16 -6 8 C 2 0 -10 -4 -2 -14 Z" fill="#1C385C" stroke="#D43737" stroke-width="2"/>
    <circle cx="4" cy="-14" r="2" fill="#FFCC00"/>
    <path d="M 8 -12 L 14 -10" stroke="#FF0000" stroke-width="1.5"/>
  </g>

  <!-- 2. Shivalingam (Gulika Kalam) -->
  <g id="iconLingam" transform="translate(600, 500)">
    <!-- Lotus Base -->
    <path d="M -16 12 Q 0 8 16 12 Q 10 18 0 18 Q -10 18 -16 12 Z" fill="#AA7700" stroke="#D4AF37" stroke-width="1.5"/>
    <!-- Black Stone Lingam -->
    <path d="M -11 12 L -11 -4 Q -11 -18 0 -18 Q 11 -18 11 -4 L 11 12 Z" fill="#111111" stroke="#333333" stroke-width="1"/>
    <!-- Tripundra (3 White Lines & Red Dot) -->
    <line x1="-6" y1="-6" x2="6" y2="-6" stroke="#FFFFFF" stroke-width="1.5"/>
    <line x1="-6" y1="-3" x2="6" y2="-3" stroke="#FFFFFF" stroke-width="1.5"/>
    <line x1="-6" y1="0" x2="6" y2="0" stroke="#FFFFFF" stroke-width="1.5"/>
    <circle cx="0" cy="-3" r="1.5" fill="#CC0000"/>
  </g>

  <!-- 3. Surya Face / Deity Mask (Yamagandam) -->
  <g id="iconSuryaFace" transform="translate(600, 615)">
    <circle cx="0" cy="0" r="17" fill="#E67E22" stroke="#B03A2E" stroke-width="2"/>
    <!-- Crown -->
    <polygon points="-12,-16 0,-25 12,-16 0,-12" fill="#F1C40F"/>
    <!-- Face features -->
    <circle cx="-5" cy="-2" r="2.5" fill="#111111"/>
    <circle cx="5" cy="-2" r="2.5" fill="#111111"/>
    <path d="M -7 7 Q 0 13 7 7" fill="none" stroke="#78281F" stroke-width="2"/>
    <circle cx="0" cy="-7" r="2" fill="#C0392B"/>
  </g>

  <!-- 4. Sudarshana Chakra (Abhijit) -->
  <g id="iconChakra" transform="translate(600, 730)">
    <circle cx="0" cy="0" r="20" fill="none" stroke="#D4AF37" stroke-width="3"/>
    <circle cx="0" cy="0" r="14" fill="#0A2244" stroke="#FFE885" stroke-width="1.5"/>
    <circle cx="0" cy="0" r="4" fill="#FFE885"/>
    <!-- 8 Spokes -->
    <g stroke="#D4AF37" stroke-width="2">
      <line x1="0" y1="-20" x2="0" y2="20"/>
      <line x1="-20" y1="0" x2="20" y2="0"/>
      <line x1="-14" y1="-14" x2="14" y2="14"/>
      <line x1="14" y1="-14" x2="-14" y2="14"/>
    </g>
    <!-- Outer Flame Spokes -->
    <circle cx="0" cy="-20" r="2" fill="#E67E22"/>
    <circle cx="0" cy="20" r="2" fill="#E67E22"/>
    <circle cx="-20" cy="0" r="2" fill="#E67E22"/>
    <circle cx="20" cy="0" r="2" fill="#E67E22"/>
  </g>

  <!-- 5. Hourglass / Sand Timer (Durmuhurtham) -->
  <g id="iconHourglass" transform="translate(600, 855)">
    <!-- Top & Bottom Plates -->
    <rect x="-14" y="-22" width="28" height="4" rx="2" fill="#D4AF37" stroke="#886600"/>
    <rect x="-14" y="18" width="28" height="4" rx="2" fill="#D4AF37" stroke="#886600"/>
    <!-- Glass Bulbs -->
    <path d="M -10 -18 L 10 -18 L 2 0 L 10 18 L -10 18 L -2 0 Z" fill="#E8F4F8" fill-opacity="0.5" stroke="#77AABB" stroke-width="1.5"/>
    <!-- Flowing Gold Sand -->
    <polygon points="-8,-16 8,-16 0,-2" fill="#D4AF37"/>
    <line x1="0" y1="-2" x2="0" y2="10" stroke="#D4AF37" stroke-width="1.5"/>
    <path d="M -8 18 Q 0 10 8 18 Z" fill="#D4AF37"/>
  </g>

  <!-- 6. Amrita Kalash (Amritakalam) -->
  <g id="iconAmritakalam" transform="translate(600, 985)">
    <path d="M -16 8 Q -20 16 0 20 Q 20 16 16 8 Q 12 0 0 0 Q -12 0 -16 8 Z" fill="#E59866" stroke="#935116" stroke-width="1.5"/>
    <circle cx="0" cy="11" r="5" fill="#B03A2E"/>
    <!-- Green Sprout -->
    <path d="M 0 0 Q -10 -14 0 -18 Q 10 -14 0 0" fill="#27AE60" stroke="#1E8449"/>
    <circle cx="0" cy="-18" r="3" fill="#F1C40F"/>
  </g>

  <!-- 7. Red Circle with White Cross (Varjyam) -->
  <g id="iconVarjyam" transform="translate(600, 1100)">
    <circle cx="0" cy="0" r="20" fill="#C0392B" stroke="#922B21" stroke-width="2.5" filter="url(#softShadow)"/>
    <circle cx="0" cy="0" r="17" fill="#E74C3C"/>
    <!-- Bold White 'X' Cross -->
    <line x1="-9" y1="-9" x2="9" y2="9" stroke="#FFFFFF" stroke-width="4.5" stroke-linecap="round"/>
    <line x1="9" y1="-9" x2="-9" y2="9" stroke="#FFFFFF" stroke-width="4.5" stroke-linecap="round"/>
  </g>

  <!-- 6. BOTTOM BRANDING & ASTROLOGER FOOTER -->
  <g id="footerSection" transform="translate(540, 1260)">
    <!-- Footer Dark Background Card -->
    <path d="M -500 0 L 500 0 L 515 340 L -515 340 Z" fill="url(#footerGrad)" stroke="url(#goldGrad)" stroke-width="3"/>
    
    <!-- Top Decorative Swirls -->
    <path d="M -240 8 Q 0 2 240 8" fill="none" stroke="#D4AF37" stroke-width="1.5"/>
    <circle cx="0" cy="8" r="4" fill="#FFE885"/>

    <!-- Honorary Title -->
    <text x="0" y="42" text-anchor="middle" font-family="'Noto Sans Telugu', sans-serif" font-weight="bold" font-size="24" fill="#FFDE59" letter-spacing="1">
      జ్యోతిష మహోపాధ్యాయ, వాస్తు సిద్ధాంత శిరోమణి
    </text>

    <!-- Astrologer Name in Glowing Golden Telugu Script -->
    <text x="0" y="98" text-anchor="middle" font-family="Ramabhadra, 'Noto Sans Telugu', sans-serif" font-weight="900" font-size="44" fill="#FFF275" filter="url(#goldGlow)">
      డా॥ ఈడుపుగంటి పద్మజారాణి
    </text>
    <text x="0" y="98" text-anchor="middle" font-family="Ramabhadra, 'Noto Sans Telugu', sans-serif" font-weight="900" font-size="44" fill="#FFC700">
      డా॥ ఈడుపుగంటి పద్మజారాణి
    </text>

    <!-- Qualifications & Honors (3 Clean Centered Lines) -->
    <text x="0" y="136" text-anchor="middle" font-family="'Noto Sans Telugu', sans-serif" font-weight="600" font-size="17" fill="#F8E5B8">
      ఎమ్మెస్సీ(గణితం), ఎం.ఎ(జ్యోతిషం గోల్డ్ మెడల్), ఎం.ఎ(ఫలిత జ్యోతిషం),
    </text>
    <text x="0" y="162" text-anchor="middle" font-family="'Noto Sans Telugu', sans-serif" font-weight="600" font-size="17" fill="#F8E5B8">
      పిజిడిప్లొమో(జ్యోతివైద్యం-గోల్డ్ మెడల్), పిజిడిప్లొమో(ఇంజనీరింగ్ వాస్తు),
    </text>
    <text x="0" y="188" text-anchor="middle" font-family="'Noto Sans Telugu', sans-serif" font-weight="600" font-size="17" fill="#F8E5B8">
      ఎం.ఫిల్, పిహెచ్.డి (జ్యోతిషం-గోల్డ్ మెడల్)
    </text>

    <!-- Website URL Container (White Oval Pill) -->
    <g transform="translate(0, 235)">
      <rect x="-190" y="-18" width="380" height="36" rx="18" fill="#FFFFFF" stroke="url(#goldGrad)" stroke-width="2.5" filter="url(#softShadow)"/>
      <!-- Globe Icon -->
      <circle cx="-155" cy="0" r="9" fill="none" stroke="#222222" stroke-width="1.5"/>
      <ellipse cx="-155" cy="0" rx="4" ry="9" fill="none" stroke="#222222" stroke-width="1.2"/>
      <line x1="-164" y1="0" x2="-146" y2="0" stroke="#222222" stroke-width="1.2"/>
      <text x="-135" y="6" text-anchor="start" font-family="sans-serif" font-weight="900" font-size="20" fill="#000000" letter-spacing="0.5">
        www.padmamukhi.com
      </text>
    </g>

    <!-- Social Media Links (YouTube & Facebook) -->
    <g transform="translate(0, 296)">
      <!-- YouTube Handle -->
      <g transform="translate(-180, 0)">
        <rect x="-115" y="-14" width="28" height="20" rx="6" fill="#FF0000"/>
        <polygon points="-104,-8 -104,0 -96,-4" fill="#FFFFFF"/>
        <text x="-80" y="2" text-anchor="start" font-family="sans-serif" font-weight="bold" font-size="16" fill="#FFFFFF">
          @edupugantipadmajarani
        </text>
      </g>

      <!-- Facebook Handle -->
      <g transform="translate(190, 0)">
        <circle cx="-100" cy="-4" r="10" fill="#1877F2"/>
        <text x="-103" y="1" font-family="sans-serif" font-weight="bold" font-size="15" fill="#FFFFFF">f</text>
        <text x="-82" y="2" text-anchor="start" font-family="sans-serif" font-weight="bold" font-size="16" fill="#FFFFFF">
          Edupuganti Padmaja Rani
        </text>
      </g>
    </g>

  </g>
</svg>`;
}
