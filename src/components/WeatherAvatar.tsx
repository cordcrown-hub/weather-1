import React from "react";
import { motion } from "motion/react";
import { Sparkles, HelpCircle, AlertCircle } from "lucide-react";

interface WeatherAvatarProps {
  temperature: number;
  conditionText: string;
  chanceOfRain?: number;
  borderless?: boolean;
  
  // Game Mode Customization props
  isCustomizing?: boolean;
  selectedHair?: string;       // "none" | "classic" | "cap" | "beanie" | "helmet"
  selectedFace?: string;       // "happy" | "cool" | "shiver" | "sweat" | "wink"
  selectedTorso?: string;      // "sleeveless" | "tee" | "sweater" | "jacket" | "puffer"
  selectedAccessory?: string;  // "none" | "umbrella" | "mug" | "sword" | "scarf"
  selectedLegColor?: string;   // "blue" | "red" | "black" | "yellow" | "green"
}

export type TempCategory =
  | "very_hot"   // >= 28
  | "warm"       // 23 ~ 27.9
  | "mild"       // 20 ~ 22.9
  | "cool"       // 17 ~ 19.9
  | "chilly"     // 12 ~ 16.9
  | "cold"       // 9 ~ 11.9
  | "very_cold"  // 5 ~ 8.9
  | "freezing";  // < 5

export const getTempCategory = (temp: number): TempCategory => {
  if (temp >= 28) return "very_hot";
  if (temp >= 23) return "warm";
  if (temp >= 20) return "mild";
  if (temp >= 17) return "cool";
  if (temp >= 12) return "chilly";
  if (temp >= 9) return "cold";
  if (temp >= 5) return "very_cold";
  return "freezing";
};

// Help map leg colors to tailwind hex equivalents for SVG filling
const getLegColorHex = (color?: string) => {
  switch (color) {
    case "blue": return "#1d4ed8";
    case "red": return "#dc2626";
    case "black": return "#1e293b";
    case "yellow": return "#eab308";
    case "green": return "#16a34a";
    default: return "#1d4ed8";
  }
};

export const WeatherAvatar: React.FC<WeatherAvatarProps> = ({
  temperature,
  conditionText,
  chanceOfRain = 0,
  borderless = false,
  
  isCustomizing = false,
  selectedHair,
  selectedFace,
  selectedTorso,
  selectedAccessory,
  selectedLegColor,
}) => {
  const category = getTempCategory(temperature);
  
  // Detect if raining
  const isRaining =
    chanceOfRain >= 40 ||
    conditionText.includes("비") ||
    conditionText.toLowerCase().includes("rain") ||
    conditionText.toLowerCase().includes("drizzle") ||
    conditionText.toLowerCase().includes("shower");

  // Determine active parts based on auto weather OR customizer sandbox
  let hair = "classic";
  let face = "happy";
  let torso = "tee";
  let accessory = "none";
  let legColor = "blue";

  if (isCustomizing) {
    hair = selectedHair || "classic";
    face = selectedFace || "happy";
    torso = selectedTorso || "tee";
    accessory = selectedAccessory || "none";
    legColor = selectedLegColor || "blue";
  } else {
    // AUTO MODE (Calculated Lego Suit)
    // 1. Hair
    if (category === "very_hot") hair = "cap";
    else if (category === "freezing" || category === "very_cold") hair = "beanie";
    else if (category === "cold" || category === "chilly") hair = "classic";
    else hair = "classic";

    // 2. Face
    if (category === "very_hot") face = "cool";
    else if (category === "freezing" || category === "very_cold") face = "shiver";
    else if (isRaining) face = "sweat";
    else face = "happy";

    // 3. Torso
    if (category === "very_hot") torso = "sleeveless";
    else if (category === "warm") torso = "tee";
    else if (category === "mild" || category === "cool") torso = "sweater";
    else if (category === "chilly" || category === "cold") torso = "jacket";
    else torso = "puffer";

    // 4. Accessory
    if (isRaining) accessory = "umbrella";
    else if (category === "freezing" || category === "very_cold") accessory = "scarf";
    else if (category === "cool" || category === "mild") accessory = "mug";
    else if (category === "very_hot") accessory = "none";
    else accessory = "none";

    // 5. Legs
    if (category === "very_hot") legColor = "yellow"; // wearing shorts
    else if (category === "warm") legColor = "blue";   // jeans
    else if (category === "freezing" || category === "very_cold") legColor = "red"; // bold warm pants
    else if (category === "cold") legColor = "green";
    else legColor = "black";
  }

  // Decal colors based on selected torso block
  const getTorsoColor = () => {
    switch (torso) {
      case "sleeveless": return "#ec4899"; // Pink tank top
      case "tee": return "#0ea5e9";        // Bright Lego blue
      case "sweater": return "#f59e0b";    // Orange sweater
      case "jacket": return "#8b5cf6";     // Purple jacket
      case "puffer": return "#dc2626";     // Bright red puffer
      default: return "#0ea5e9";
    }
  };

  const getLegoCategoryLabel = () => {
    if (isCustomizing) return "나만의 커스텀 레고 피규어";
    switch (category) {
      case "very_hot": return "한여름 레고 • 쿨비치 빌드";
      case "warm": return "피크닉 레고 • 반팔 캐주얼 빌드";
      case "mild": return "가을날의 레고 • 가디건 빌드";
      case "cool": return "선선한 레고 • 스웨트셔츠 빌드";
      case "chilly": return "간절기 레고 • 어반 자켓 빌드";
      case "cold": return "스산한 레고 • 윈드브레이커 빌드";
      case "very_cold": return "초겨울 레고 • 헤비 아우터 빌드";
      case "freezing": return "북극 한파 레고 • 롱패딩 쉴드 빌드";
    }
  };

  return (
    <div className={borderless ? "flex flex-col items-center justify-center w-full" : "flex flex-col items-center justify-center p-4 bg-white/10 dark:bg-slate-900/10 rounded-3xl border-4 border-slate-900 shadow-[6px_6px_0px_0px_rgba(15,23,42,1)] backdrop-blur-md"}>
      
      {/* Lego Display Stand */}
      <div className="relative w-56 h-64 flex flex-col items-center justify-center overflow-hidden rounded-2xl bg-sky-200/40 dark:bg-slate-950/40 border-2 border-slate-900/20">
        
        {/* Repeating Lego Stud Pattern on background for true toybox feel */}
        <div className="absolute inset-0 opacity-15 pointer-events-none grid grid-cols-6 grid-rows-6 p-2">
          {Array.from({ length: 36 }).map((_, i) => (
            <div key={i} className="w-4 h-4 rounded-full border border-black/40 shadow-inner bg-black/10 m-auto" />
          ))}
        </div>

        {/* Dynamic Flying/Floating Weather Blocks */}
        <div className="absolute inset-0 pointer-events-none z-0">
          {isRaining && (
            <>
              {/* Rain drops styled as blue lego pieces! */}
              <motion.div
                animate={{ y: [-20, 240], rotate: 360 }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                className="absolute left-6 top-2 w-3 h-5 bg-blue-500 rounded-sm border-2 border-slate-900 shadow-md"
              />
              <motion.div
                animate={{ y: [-20, 240], rotate: -360 }}
                transition={{ duration: 1.6, repeat: Infinity, delay: 0.5, ease: "linear" }}
                className="absolute right-12 top-4 w-3 h-5 bg-sky-400 rounded-sm border-2 border-slate-900 shadow-md"
              />
            </>
          )}

          {category === "very_hot" && (
            <motion.div
              animate={{ rotate: 360, scale: [1, 1.1, 1] }}
              transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
              className="absolute right-4 top-4 w-10 h-10 rounded-full bg-amber-400 border-4 border-slate-900 shadow-md flex items-center justify-center"
            >
              <div className="w-4 h-4 rounded-full bg-amber-500" />
            </motion.div>
          )}

          {(category === "freezing" || category === "very_cold") && (
            <motion.div
              animate={{ y: [-10, 240], x: [0, 15, -15, 0], rotate: 180 }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              className="absolute left-10 top-10 w-4 h-4 bg-white border-2 border-slate-900 rounded-full flex items-center justify-center shadow-sm"
            >
              <span className="text-[8px] font-bold">+</span>
            </motion.div>
          )}
        </div>

        {/* Crisp Vector Lego Minifigure SVG */}
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 200 240"
          className="w-44 h-52 z-10 relative overflow-visible"
        >
          {/* DEFINITIONS FOR LEGO GRADIENTS / SHADOWS */}
          <defs>
            <linearGradient id="legoYellow" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFF275" />
              <stop offset="100%" stopColor="#FCD34D" />
            </linearGradient>
            <linearGradient id="legoShadow" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#000000" stopOpacity="0" />
              <stop offset="100%" stopColor="#000000" stopOpacity="0.25" />
            </linearGradient>
            <linearGradient id="plasticSpecular" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.3" />
              <stop offset="15%" stopColor="#ffffff" stopOpacity="0.1" />
              <stop offset="85%" stopColor="#ffffff" stopOpacity="0" />
              <stop offset="100%" stopColor="#000000" stopOpacity="0.25" />
            </linearGradient>
          </defs>

          {/* BASE SHADOW PLATE */}
          <ellipse cx="100" cy="210" rx="45" ry="10" fill="rgba(15,23,42,0.25)" />

          {/* LEGO ACC: UMBRELLA / LEFT HAND ITEM LAYER (BACKGROUND SECTIONS) */}
          {accessory === "umbrella" && (
            <motion.g
              id="lego-umbrella"
              initial={{ rotate: -5 }}
              animate={{ rotate: [-5, 5, -5] }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
              className="origin-[45px_130px]"
            >
              {/* Umbrella rod */}
              <rect x="42" y="30" width="5" height="110" rx="2" fill="#475569" stroke="#000000" strokeWidth="2.5" />
              {/* Umbrella canopy (vibrant red/yellow brick) */}
              <path d="M 12 45 C 12 10, 77 10, 77 45 Z" fill="#ef4444" stroke="#000000" strokeWidth="3" />
              {/* Umbrella small block details */}
              <rect x="40" y="20" width="9" height="10" rx="1" fill="#facc15" stroke="#000000" strokeWidth="2.5" />
            </motion.g>
          )}

          {/* LEGO LEGS & FEET (BOTTOM LAYER) */}
          <g id="lego-legs">
            {/* Hips element */}
            <rect x="73" y="162" width="54" height="12" rx="2" fill="#1e293b" stroke="#000000" strokeWidth="3" />
            
            {/* Left Leg Block */}
            <g id="left-leg">
              <rect x="73" y="174" width="24" height="30" rx="3" fill={getLegColorHex(legColor)} stroke="#000000" strokeWidth="3" />
              {/* Left foot shoe cap */}
              <rect x="70" y="198" width="27" height="8" rx="2" fill={getLegColorHex(legColor)} stroke="#000000" strokeWidth="3" />
              {/* Stud on foot */}
              <circle cx="83" cy="202" r="3" fill="#000000" opacity="0.15" />
            </g>

            {/* Right Leg Block */}
            <g id="right-leg">
              <rect x="103" y="174" width="24" height="30" rx="3" fill={getLegColorHex(legColor)} stroke="#000000" strokeWidth="3" />
              {/* Right foot shoe cap */}
              <rect x="103" y="198" width="27" height="8" rx="2" fill={getLegColorHex(legColor)} stroke="#000000" strokeWidth="3" />
              {/* Stud on foot */}
              <circle cx="116" cy="202" r="3" fill="#000000" opacity="0.15" />
            </g>

            {/* Pants line separation */}
            <line x1="100" y1="174" x2="100" y2="198" stroke="#000000" strokeWidth="3" />
          </g>

          {/* LEGO ARMS & HANDS */}
          {/* Left Arm Block */}
          <g id="left-arm">
            {/* Joint */}
            <circle cx="68" cy="115" r="8" fill={getTorsoColor()} stroke="#000000" strokeWidth="2.5" />
            {/* Arm block pointing down/out */}
            <path d="M 69 110 L 52 135 L 59 140 L 76 115 Z" fill={getTorsoColor()} stroke="#000000" strokeWidth="3" />
            {/* Hand Cuff (Yellow Lego skin) */}
            <circle cx="53" cy="138" r="5" fill="url(#legoYellow)" stroke="#000000" strokeWidth="2" />
            {/* Lego C-Hand */}
            <path d="M 50 134 C 45 134, 42 142, 50 146 M 53 134 C 58 134, 60 142, 53 146" stroke="#000000" strokeWidth="3" fill="none" strokeLinecap="round" />
          </g>

          {/* Right Arm Block */}
          <g id="right-arm">
            {/* Joint */}
            <circle cx="132" cy="115" r="8" fill={getTorsoColor()} stroke="#000000" strokeWidth="2.5" />
            {/* Arm block pointing down/out */}
            <path d="M 131 110 L 148 135 L 141 140 L 124 115 Z" fill={getTorsoColor()} stroke="#000000" strokeWidth="3" />
            {/* Hand Cuff */}
            <circle cx="147" cy="138" r="5" fill="url(#legoYellow)" stroke="#000000" strokeWidth="2" />
            {/* Lego C-Hand */}
            <path d="M 144 134 C 139 134, 136 142, 144 146 M 147 134 C 152 134, 154 142, 147 146" stroke="#000000" strokeWidth="3" fill="none" strokeLinecap="round" />
            
            {/* LEGO ACCESSORY IN RIGHT HAND */}
            {accessory === "mug" && (
              <g id="lego-mug" className="origin-[147px_138px]">
                {/* Coffee Mug Block */}
                <rect x="144" y="132" width="16" height="18" rx="2" fill="#ef4444" stroke="#000000" strokeWidth="2.5" />
                {/* Handle */}
                <path d="M 160 136 C 165 136, 165 146, 160 146" fill="none" stroke="#000000" strokeWidth="2.5" />
                {/* Hot steam block */}
                <path d="M 148 126 Q 150 120, 148 116 M 154 128 Q 156 122, 154 118" fill="none" stroke="#d97706" strokeWidth="2" strokeLinecap="round" />
              </g>
            )}
          </g>

          {/* LEGO TORSO TRAPEZOID */}
          <g id="lego-torso">
            {/* Trapezoidal torso boundary */}
            <polygon points="72,162 128,162 118,100 82,100" fill={getTorsoColor()} stroke="#000000" strokeWidth="3" />
            {/* Specular sheen (3D plastic highlight) */}
            <polygon points="75,158 87,104 82,104 74,158" fill="rgba(255,255,255,0.25)" />

            {/* Torso Apparel Decals */}
            {torso === "sleeveless" && (
              <g id="torso-decal-sleeveless">
                {/* Armhole cuts */}
                <path d="M 82 100 Q 86 125, 78 145 M 118 100 Q 114 125, 122 145" stroke="#000000" strokeWidth="2.5" fill="none" />
                {/* Printed Retro Sun Logo */}
                <circle cx="100" cy="130" r="10" fill="#facc15" stroke="#000000" strokeWidth="2" />
                {/* Radial lines */}
                <line x1="100" y1="116" x2="100" y2="120" stroke="#000000" strokeWidth="2" />
                <line x1="100" y1="140" x2="100" y2="144" stroke="#000000" strokeWidth="2" />
                <line x1="86" y1="130" x2="90" y2="130" stroke="#000000" strokeWidth="2" />
                <line x1="110" y1="130" x2="114" y2="130" stroke="#000000" strokeWidth="2" />
              </g>
            )}

            {torso === "tee" && (
              <g id="torso-decal-tee">
                {/* Crewneck line */}
                <path d="M 90 100 A 10 10 0 0 0 110 100 Z" fill="url(#legoYellow)" stroke="#000000" strokeWidth="2.5" />
                {/* Lego Brick Logo print */}
                <rect x="91" y="120" width="18" height="12" rx="1" fill="#facc15" stroke="#000000" strokeWidth="2" />
                <circle cx="95" cy="126" r="1.5" fill="#ffffff" />
                <circle cx="100" cy="126" r="1.5" fill="#ffffff" />
                <circle cx="105" cy="126" r="1.5" fill="#ffffff" />
              </g>
            )}

            {torso === "sweater" && (
              <g id="torso-decal-sweater">
                {/* Collar */}
                <path d="M 90 100 Q 100 108, 110 100" stroke="#000000" strokeWidth="3" fill="none" />
                {/* Ribbed stripes */}
                <line x1="84" y1="115" x2="116" y2="115" stroke="#9a3412" strokeWidth="3.5" />
                <line x1="80" y1="128" x2="120" y2="128" stroke="#9a3412" strokeWidth="3.5" />
                <line x1="76" y1="141" x2="124" y2="141" stroke="#9a3412" strokeWidth="3.5" />
              </g>
            )}

            {torso === "jacket" && (
              <g id="torso-decal-jacket">
                {/* V neck jacket flaps */}
                <polygon points="100,122 84,100 116,100" fill="#1e1b4b" stroke="#000000" strokeWidth="2.5" />
                {/* Inner shirt layer inside V */}
                <polygon points="100,120 90,100 110,100" fill="#ffffff" />
                {/* Zipper line */}
                <line x1="100" y1="122" x2="100" y2="162" stroke="#facc15" strokeWidth="2.5" />
                {/* Pockets */}
                <rect x="80" y="138" width="11" height="9" rx="1" fill="#6d28d9" stroke="#000000" strokeWidth="2" />
                <rect x="109" y="138" width="11" height="9" rx="1" fill="#6d28d9" stroke="#000000" strokeWidth="2" />
              </g>
            )}

            {torso === "puffer" && (
              <g id="torso-decal-puffer">
                {/* Bulky padded lines */}
                <path d="M 83 115 Q 100 112, 117 115" stroke="#000000" strokeWidth="3.5" fill="none" />
                <path d="M 79 130 Q 100 127, 121 130" stroke="#000000" strokeWidth="3.5" fill="none" />
                <path d="M 75 145 Q 100 142, 125 145" stroke="#000000" strokeWidth="3.5" fill="none" />
                {/* Central zipper teeth */}
                <line x1="100" y1="100" x2="100" y2="162" stroke="#000000" strokeWidth="3.5" />
              </g>
            )}
          </g>

          {/* LEGO NECK */}
          <rect x="91" y="93" width="18" height="8" rx="2" fill="url(#legoYellow)" stroke="#000000" strokeWidth="3" />

          {/* LEGO SCARF OVER NECK */}
          {accessory === "scarf" && (
            <g id="lego-scarf" className="origin-[100px_100px] z-20">
              <rect x="80" y="94" width="40" height="12" rx="3" fill="#be123c" stroke="#000000" strokeWidth="2.5" />
              {/* Hanging scarf tail */}
              <rect x="108" y="104" width="10" height="24" rx="2" fill="#9f1239" stroke="#000000" strokeWidth="2" />
              {/* Scarf striping */}
              <line x1="110" y1="128" x2="116" y2="128" stroke="#facc15" strokeWidth="2.5" />
            </g>
          )}

          {/* LEGO HEAD (YELLOW BLOCKS) */}
          <g id="lego-head-assembly">
            {/* Head Cylinder */}
            <rect x="83" y="61" width="34" height="34" rx="8" fill="url(#legoYellow)" stroke="#000000" strokeWidth="3" />
            
            {/* Stud on top of head */}
            <rect x="92" y="53" width="16" height="9" rx="1.5" fill="url(#legoYellow)" stroke="#000000" strokeWidth="3" />
            
            {/* Highlight spec on stud */}
            <rect x="94" y="55" width="4" height="2" rx="0.5" fill="#ffffff" opacity="0.4" />
          </g>

          {/* LEGO FACE EXPRESSION DECAL LAYER */}
          <g id="lego-face">
            {face === "happy" && (
              <>
                {/* Hollow classic Lego eyes */}
                <circle cx="93" cy="74" r="2.5" fill="#000000" />
                <circle cx="107" cy="74" r="2.5" fill="#000000" />
                {/* White catchlights */}
                <circle cx="94" cy="73" r="0.7" fill="#ffffff" />
                <circle cx="108" cy="73" r="0.7" fill="#ffffff" />
                
                {/* Solid retro classic smile */}
                <path d="M 93 81 Q 100 89, 107 81" stroke="#000000" strokeWidth="2.5" strokeLinecap="round" fill="none" />
              </>
            )}

            {face === "cool" && (
              <>
                {/* Lego cool shades block */}
                <polygon points="85,71 115,71 111,81 89,81" fill="#111827" stroke="#000000" strokeWidth="2.5" />
                <line x1="85" y1="71" x2="115" y2="71" stroke="#000000" strokeWidth="3" />
                {/* White reflections on shades */}
                <line x1="90" y1="73" x2="95" y2="78" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" opacity="0.7" />
                <line x1="105" y1="73" x2="110" y2="78" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" opacity="0.7" />
                {/* Smug smirk */}
                <path d="M 94 84 Q 102 85, 105 81" stroke="#000000" strokeWidth="2" strokeLinecap="round" fill="none" />
              </>
            )}

            {face === "shiver" && (
              <>
                {/* Squeezing shut cold eyes */}
                <path d="M 90 73 L 95 76 M 90 76 L 95 73" stroke="#000000" strokeWidth="2" strokeLinecap="round" />
                <path d="M 105 73 L 110 76 M 105 76 L 110 73" stroke="#000000" strokeWidth="2" strokeLinecap="round" />
                {/* Shivering wiggly teeth line */}
                <path d="M 94 84 Q 97 81, 100 84 T 106 84" stroke="#000000" strokeWidth="2.5" fill="none" strokeLinecap="round" />
                {/* Ice-blue cheek blush */}
                <ellipse cx="88" cy="81" rx="4" ry="2" fill="#38bdf8" />
                <ellipse cx="112" cy="81" rx="4" ry="2" fill="#38bdf8" />
              </>
            )}

            {face === "sweat" && (
              <>
                {/* Pinpoint panic eyes */}
                <circle cx="93" cy="74" r="2" fill="#000000" />
                <circle cx="107" cy="74" r="2" fill="#000000" />
                {/* Angled worried eyebrows */}
                <path d="M 88 68 Q 94 69, 96 71" stroke="#000000" strokeWidth="1.8" strokeLinecap="round" fill="none" />
                <path d="M 112 68 Q 106 69, 104 71" stroke="#000000" strokeWidth="1.8" strokeLinecap="round" fill="none" />
                {/* Screaming open mouth */}
                <ellipse cx="100" cy="83" rx="4" ry="5" fill="#991b1b" stroke="#000000" strokeWidth="2" />
                {/* Sweat droplet */}
                <path d="M 85 64 Q 86 70, 83 71" stroke="#0284c7" strokeWidth="1.5" fill="none" />
              </>
            )}

            {face === "wink" && (
              <>
                {/* Left classic eye */}
                <circle cx="93" cy="74" r="2.5" fill="#000000" />
                {/* Right winking eye */}
                <path d="M 104 75 Q 107 72, 110 75" stroke="#000000" strokeWidth="2.5" strokeLinecap="round" fill="none" />
                {/* Cheerful high smile */}
                <path d="M 94 81 Q 100 88, 106 81" stroke="#000000" strokeWidth="2.5" strokeLinecap="round" fill="none" />
              </>
            )}
          </g>

          {/* LEGO HAIR & HATS OVERLAY (TOPMOST LAYER) */}
          <g id="lego-hair-hat">
            {hair === "classic" && (
              /* Classic swoopy Lego plastic hair */
              <g id="hair-classic">
                <path d="M 80 64 C 76 52, 124 52, 120 64 C 122 70, 120 74, 118 74 C 114 62, 86 62, 82 74 C 80 74, 78 70, 80 64 Z" fill="#7c2d12" stroke="#000000" strokeWidth="2.5" />
                {/* Sidelocks */}
                <path d="M 80 64 L 81 76 L 85 74 L 83 64 Z" fill="#7c2d12" stroke="#000000" strokeWidth="2" />
                <path d="M 120 64 L 119 76 L 115 74 L 117 64 Z" fill="#7c2d12" stroke="#000000" strokeWidth="2" />
              </g>
            )}

            {hair === "cap" && (
              /* Lego cap worn backwards */
              <g id="hair-cap">
                {/* Main Cap Dome */}
                <path d="M 81 65 C 81 48, 119 48, 119 65 Z" fill="#dc2626" stroke="#000000" strokeWidth="2.5" />
                {/* Cap snap closure back detail */}
                <rect x="94" y="63" width="12" height="4" fill="#000000" rx="1" />
                {/* Backward Cap Brim protruding to left */}
                <polygon points="81,64 64,68 64,74 81,71" fill="#dc2626" stroke="#000000" strokeWidth="2" />
              </g>
            )}

            {hair === "beanie" && (
              /* Warm Lego winter beanie hat with pom-pom */
              <g id="hair-beanie">
                {/* Folded Beanie body */}
                <path d="M 81 65 C 81 40, 119 40, 119 65 Z" fill="#9333ea" stroke="#000000" strokeWidth="2.5" />
                {/* Beanie Rim fold */}
                <rect x="79" y="58" width="42" height="11" rx="3" fill="#a855f7" stroke="#000000" strokeWidth="2" />
                {/* Cute pom-pom block on top */}
                <circle cx="100" cy="35" r="7" fill="#ffffff" stroke="#000000" strokeWidth="2" />
              </g>
            )}

            {hair === "helmet" && (
              /* Chunky heavy visor helmet */
              <g id="hair-helmet">
                {/* Dome helmet */}
                <path d="M 80 66 C 80 44, 120 44, 120 66 L 122 78 L 78 78 Z" fill="#2563eb" stroke="#000000" strokeWidth="2.5" />
                {/* Black open visor window showing face underneath */}
                <rect x="85" y="58" width="30" height="15" rx="3" fill="none" stroke="#000000" strokeWidth="3" />
                {/* Helmet peak crest */}
                <rect x="97" y="42" width="6" height="12" fill="#1d4ed8" stroke="#000000" strokeWidth="2" />
              </g>
            )}
          </g>

        </svg>

        {/* Temperature Badge over the Lego Baseplate */}
        <span className="absolute bottom-3 right-3 text-xs font-mono font-black bg-yellow-400 text-slate-950 border-4 border-slate-900 px-3 py-1 rounded-xl shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
          {temperature}°C
        </span>
      </div>

      {/* Suggested Lego Build Category Title */}
      {!borderless && (
        <div className="w-full text-center mt-4 p-2 bg-yellow-400/10 border-2 border-slate-900 rounded-2xl" id="avatar-footer">
          <p className="text-[10px] text-slate-500 font-extrabold uppercase tracking-widest flex items-center justify-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            Active Lego Build Schema
          </p>
          <p className="text-sm font-black text-slate-900 dark:text-white mt-1">
            {getLegoCategoryLabel()}
          </p>
        </div>
      )}
    </div>
  );
};
