import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Search,
  MapPin,
  Wind,
  Droplets,
  Sun,
  Eye,
  Umbrella,
  Thermometer,
  Compass,
  Sparkles,
  Info,
  ChevronRight,
  CloudRain,
  Cloud,
  CloudLightning,
  Moon,
  AlertTriangle,
  Gamepad2,
  Award,
  RotateCcw,
  CheckCircle2,
  Trophy,
  Smile,
  RefreshCw,
} from "lucide-react";
import { WeatherResponse, SearchSuggestion } from "./types";
import { WeatherAvatar } from "./components/WeatherAvatar";

export default function App() {
  const [query, setQuery] = useState("");
  const [selectedCity, setSelectedCity] = useState("Seoul");
  const [weather, setWeather] = useState<WeatherResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [suggestions, setSuggestions] = useState<SearchSuggestion[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [activeTab, setActiveTab] = useState<"hourly" | "weekly">("hourly");

  // LEGO CUSTOMIZER GAME STATES
  const [isCustomizing, setIsCustomizing] = useState(true);
  const [selectedHair, setSelectedHair] = useState("classic");
  const [selectedFace, setSelectedFace] = useState("happy");
  const [selectedTorso, setSelectedTorso] = useState("tee");
  const [selectedAccessory, setSelectedAccessory] = useState("none");
  const [selectedLegColor, setSelectedLegColor] = useState("blue");
  const [customizerTab, setCustomizerTab] = useState<"hair" | "face" | "torso" | "accessory" | "legs">("hair");

  // LEGO GAME PROGRESSION SYSTEM
  const [xp, setXp] = useState(30);
  const [level, setLevel] = useState(1);
  const [showLevelUp, setShowLevelUp] = useState(false);
  const [completedQuests, setCompletedQuests] = useState<string[]>([]);

  const gainXp = (amount: number) => {
    setXp((prev) => {
      const total = prev + amount;
      if (total >= 100) {
        setLevel((l) => l + 1);
        setShowLevelUp(true);
        return total % 100;
      }
      return total;
    });
  };

  const completeQuest = (id: string, reward: number) => {
    if (!completedQuests.includes(id)) {
      setCompletedQuests((prev) => [...prev, id]);
      gainXp(reward);
    }
  };

  const suggestionsRef = useRef<HTMLDivElement>(null);

  // Quick select presets
  const presets = [
    { name: "서울", query: "Seoul" },
    { name: "부산", query: "Busan" },
    { name: "인천", query: "Incheon" },
    { name: "제주", query: "Jeju" },
    { name: "강릉", query: "Gangneung" },
  ];

  // Fetch weather data
  const fetchWeather = async (cityName: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`/api/weather?q=${encodeURIComponent(cityName)}`);
      if (!response.ok) {
        throw new Error("날씨 정보를 가져오는 데 실패했습니다.");
      }
      const data = await response.json();
      setWeather(data);
      completeQuest("explore", 25);
    } catch (err: any) {
      setError(err.message || "날씨 데이터를 불러오는 중 오류가 발생했습니다.");
    } finally {
      setLoading(false);
    }
  };

  // Fetch suggestions
  useEffect(() => {
    if (!query.trim()) {
      setSuggestions([]);
      return;
    }

    const delayDebounce = setTimeout(async () => {
      try {
        const res = await fetch(`/api/weather/search?q=${encodeURIComponent(query)}`);
        if (res.ok) {
          const data = await res.json();
          setSuggestions(data);
        }
      } catch (e) {
        console.error("Failed to fetch suggestions", e);
      }
    }, 300);

    return () => clearTimeout(delayDebounce);
  }, [query]);

  // Handle click outside suggestions
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (suggestionsRef.current && !suggestionsRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Initial load
  useEffect(() => {
    fetchWeather(selectedCity);
  }, [selectedCity]);

  // Use geolocation to get weather
  const handleGeolocation = () => {
    if (!navigator.geolocation) {
      alert("이 브라우저에서는 위치 서비스를 지원하지 않습니다.");
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        const coordsQuery = `${latitude},${longitude}`;
        setSelectedCity(coordsQuery);
        setIsLocating(false);
      },
      (err) => {
        console.error("Geolocation error:", err);
        setError("위치 권한을 얻지 못했습니다. 기기의 GPS 설정을 확인해 주세요.");
        setIsLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  // Quick-Solve Lego dressing recipe based on current weather
  const handleAutoBuild = () => {
    if (!weather) return;
    const temp = Math.round(weather.current.temp_c);
    const isRaining =
      weather.forecast.forecastday[0]?.day.daily_chance_of_rain >= 40 ||
      weather.current.condition.text.includes("비") ||
      weather.current.condition.text.toLowerCase().includes("rain");

    // 1. Hair
    if (temp >= 28) {
      setSelectedHair("cap");
    } else if (temp < 10) {
      setSelectedHair("beanie");
    } else {
      setSelectedHair("classic");
    }

    // 2. Face
    if (temp >= 28) {
      setSelectedFace("cool");
    } else if (temp < 10) {
      setSelectedFace("shiver");
    } else if (isRaining) {
      setSelectedFace("sweat");
    } else {
      setSelectedFace("happy");
    }

    // 3. Torso
    if (temp >= 28) {
      setSelectedTorso("sleeveless");
    } else if (temp >= 20) {
      setSelectedTorso("tee");
    } else if (temp >= 12) {
      setSelectedTorso("sweater");
    } else {
      setSelectedTorso("puffer");
    }

    // 4. Accessory
    if (isRaining) {
      setSelectedAccessory("umbrella");
    } else if (temp < 10) {
      setSelectedAccessory("scarf");
    } else if (temp >= 12 && temp < 20) {
      setSelectedAccessory("mug");
    } else {
      setSelectedAccessory("none");
    }

    // 5. Leg color
    if (temp >= 28) {
      setSelectedLegColor("yellow");
    } else if (temp >= 20) {
      setSelectedLegColor("blue");
    } else {
      setSelectedLegColor("black");
    }
  };

  // Auto dress the character when weather data is freshly fetched
  useEffect(() => {
    if (weather) {
      handleAutoBuild();
    }
  }, [weather]);

  // Dynamic Game Score computation for outfit matching current weather
  const getLegoScore = () => {
    if (!weather) return { score: 100, comment: "날씨 정보를 불러오는 중입니다...", tips: [], level: "Lego Stylist" };
    
    const temp = Math.round(weather.current.temp_c);
    const isRaining =
      weather.forecast.forecastday[0]?.day.daily_chance_of_rain >= 40 ||
      weather.current.condition.text.includes("비") ||
      weather.current.condition.text.toLowerCase().includes("rain");

    let score = 100;
    let feedback: string[] = [];

    // 1. Torso (decals) matching
    if (temp >= 28) { // Very hot
      if (selectedTorso === "sleeveless") {
        score += 0; // Perfect
      } else if (selectedTorso === "tee") {
        score -= 15;
        feedback.push("반팔 티셔츠는 살짝 덥네요! 민소매 싱글렛이 시원할 거에요.");
      } else {
        score -= 40;
        feedback.push("🔥 으악! 이 폭염에 긴팔/패딩은 플라스틱 레고 몸체가 녹아내려요!");
      }
    } else if (temp >= 20) { // Warm / Mild
      if (selectedTorso === "tee") {
        score += 0; // Perfect
      } else if (selectedTorso === "sleeveless") {
        score -= 20;
        feedback.push("시원하지만 살짝 그늘지면 쌀쌀해요. 반팔 티셔츠가 완벽합니다.");
      } else {
        score -= 30;
        feedback.push("🥵 아우터나 두꺼운 스웨터는 더워요! 레고 브릭에 땀이 맺힙니다.");
      }
    } else if (temp >= 12) { // Cool / Chilly
      if (selectedTorso === "sweater" || selectedTorso === "jacket") {
        score += 0; // Perfect
      } else if (selectedTorso === "sleeveless") {
        score -= 45;
        feedback.push("🥶 민소매라니요! 브릭 접합부가 얼어붙어 분해되겠어요!");
      } else {
        score -= 20;
        feedback.push("바람이 솔솔 불어 꽤 서늘해요. 스웨터나 자켓 레이어드를 추천합니다.");
      }
    } else { // Cold / Freezing (< 12)
      if (selectedTorso === "puffer") {
        score += 0; // Perfect puffer matching
      } else if (selectedTorso === "jacket" || selectedTorso === "sweater") {
        score -= 25;
        feedback.push("찬바람 차단 불가! 더 두껍고 빵빵한 충전재의 패딩(Puffer)이 안전합니다.");
      } else {
        score -= 50;
        feedback.push("❄️ 브릭 동파 위험! 이 극심한 시베리아 한파에 반팔/민소매는 금물입니다!");
      }
    }

    // 2. Accessories matching
    if (isRaining) {
      if (selectedAccessory === "umbrella") {
        score += 0; // Perfect umbrella protection
      } else {
        score -= 30;
        feedback.push("🌧️ 우산(Umbrella) 부품이 없어 빗방울 블록이 레고 얼굴에 쏟아져요!");
      }
    } else {
      // Not raining
      if (selectedAccessory === "umbrella") {
        score -= 15;
        feedback.push("☀️ 해가 쨍쨍한데 우산을 들고 있으면 거추장스러운 소품 취급을 받아요.");
      }
      if (temp < 10 && selectedAccessory !== "scarf") {
        score -= 15;
        feedback.push("🧣 칼바람 부는 겨울철엔 목도리(Scarf) 부품을 추가하면 감기가 예방됩니다.");
      }
    }

    // 3. Hair matching
    if (temp >= 28 && selectedHair === "beanie") {
      score -= 20;
      feedback.push("이 열대야에 털비니라니, 머리 스튜드가 통째로 쪄질 것 같습니다!");
    } else if (temp < 10 && selectedHair === "none") {
      score -= 20;
      feedback.push("머리카락 블록이 전혀 없어 찬 바람이 정수리 홀에 숭숭 들이닥칩니다!");
    }

    // Clamp score
    const finalScore = Math.max(10, Math.min(100, score));
    let level = "레고 코디 견습생";
    let mainComment = "";

    if (finalScore >= 95) {
      level = "👑 레고 마스터 빌더";
      mainComment = "완벽한 조립! 이 복장이라면 기상 이변도 완벽 격퇴하는 최상의 피규어 빌드입니다!";
    } else if (finalScore >= 80) {
      level = "⭐ 명예 레고 코디네이터";
      mainComment = "훌륭해요! 쾌적하게 레고 월드를 마음껏 누빌 수 있는 기후 대응 셋업입니다.";
    } else if (finalScore >= 55) {
      level = "🔧 초보 블록 조립가";
      mainComment = "조금 부자연스러워요. 기후 조건에 어울리지 않는 부품이 조립되어 불편해 보여요.";
    } else {
      level = "🚨 레고 브릭 해체자";
      mainComment = "동파/녹아내림 긴급경보! 피규어가 파손되지 않게 코디 부품을 즉시 전면 교체하세요!";
    }

    return {
      score: finalScore,
      comment: mainComment,
      tips: feedback,
      level
    };
  };

  // Real-time quest scoring and progress updater
  useEffect(() => {
    if (!weather) return;
    const currentScore = getLegoScore().score;
    if (currentScore >= 95) {
      completeQuest("dress", 35);
    }
    if (selectedAccessory !== "none") {
      completeQuest("accessory", 20);
    }
  }, [selectedHair, selectedFace, selectedTorso, selectedAccessory, selectedLegColor, weather]);

   // Get dynamic background and styling based on weather status
  const getWeatherTheme = () => {
    if (!weather) return {
      bg: "lego-page-background bg-[#059669] text-white dark",
      cardBg: "bg-white dark:bg-slate-900 border-4 border-slate-950 dark:border-white shadow-[6px_6px_0px_rgba(15,23,42,1)] dark:shadow-[6px_6px_0px_white] text-slate-950 dark:text-white",
      cardBgAccent: "bg-yellow-400 border-3 border-slate-950 text-slate-950 shadow-[4px_4px_0px_rgba(15,23,42,1)]",
      text: "text-slate-950 dark:text-white",
      accentText: "text-slate-500 dark:text-slate-400",
      iconColor: "text-yellow-400",
      accent: "bg-emerald-600",
      glassHeader: "bg-white dark:bg-slate-900 border-4 border-slate-950 dark:border-white shadow-[6px_6px_0px_rgba(15,23,42,1)] dark:shadow-[6px_6px_0px_white]",
      blob1: "bg-emerald-400/20",
      blob2: "bg-yellow-400/20",
      blob3: "bg-sky-400/10",
    };

    const conditionCode = weather.current.condition.code;
    const isDay = weather.current.is_day;

    // Default cardBg with satisfying solid neo-brutalist thick borders and offsets
    const blockCardClass = "bg-white dark:bg-slate-900 border-4 border-slate-950 dark:border-white shadow-[6px_6px_0px_rgba(15,23,42,1)] dark:shadow-[6px_6px_0px_white] text-slate-950 dark:text-white transition-all duration-300";
    const blockCardAccent = "bg-yellow-400 border-3 border-slate-950 text-slate-950 shadow-[4px_4px_0px_rgba(15,23,42,1)]";

    // If night time
    if (isDay === 0) {
      return {
        bg: "lego-page-background bg-[#1e293b] text-white dark",
        cardBg: blockCardClass,
        cardBgAccent: blockCardAccent,
        text: "text-slate-100",
        accentText: "text-indigo-300",
        iconColor: "text-yellow-300",
        accent: "bg-indigo-500",
        glassHeader: blockCardClass,
        blob1: "bg-fuchsia-600/10",
        blob2: "bg-indigo-600/15",
        blob3: "bg-violet-600/10",
      };
    }

    // Sunny / Clear
    if (conditionCode === 1000) {
      return {
        bg: "lego-page-background bg-[#eab308] text-slate-950",
        cardBg: blockCardClass,
        cardBgAccent: blockCardAccent,
        text: "text-slate-950",
        accentText: "text-amber-900",
        iconColor: "text-amber-500",
        accent: "bg-amber-500",
        glassHeader: blockCardClass,
        blob1: "bg-amber-400/15",
        blob2: "bg-rose-400/15",
        blob3: "bg-sky-400/10",
      };
    }

    // Clouds
    if ([1003, 1006, 1009].includes(conditionCode)) {
      return {
        bg: "lego-page-background bg-[#475569] text-white dark",
        cardBg: blockCardClass,
        cardBgAccent: blockCardAccent,
        text: "text-slate-950 dark:text-white",
        accentText: "text-sky-300",
        iconColor: "text-sky-400",
        accent: "bg-sky-500",
        glassHeader: blockCardClass,
        blob1: "bg-sky-400/15",
        blob2: "bg-indigo-400/10",
        blob3: "bg-violet-300/10",
      };
    }

    // Rain / Drizzle / Shower
    if ([1063, 1180, 1183, 1186, 1189, 1192, 1195, 1240, 1243, 1246, 353].includes(conditionCode)) {
      return {
        bg: "lego-page-background bg-[#2563eb] text-white dark",
        cardBg: blockCardClass,
        cardBgAccent: blockCardAccent,
        text: "text-slate-950 dark:text-white",
        accentText: "text-blue-300",
        iconColor: "text-blue-300",
        accent: "bg-blue-600",
        glassHeader: blockCardClass,
        blob1: "bg-blue-400/15",
        blob2: "bg-indigo-400/10",
        blob3: "bg-teal-300/10",
      };
    }

    // Thunderstorm
    if ([1087, 1273, 1276, 1279, 1282, 389].includes(conditionCode)) {
      return {
        bg: "lego-page-background bg-[#6d28d9] text-white dark",
        cardBg: blockCardClass,
        cardBgAccent: blockCardAccent,
        text: "text-slate-950 dark:text-white",
        accentText: "text-purple-300",
        iconColor: "text-amber-400",
        accent: "bg-purple-600",
        glassHeader: blockCardClass,
        blob1: "bg-fuchsia-600/10",
        blob2: "bg-indigo-600/10",
        blob3: "bg-amber-400/10",
      };
    }

    // Fallback general cloud / cool (Classic LEGO Baseplate Green!)
    return {
      bg: "lego-page-background bg-[#10b981] text-white dark",
      cardBg: blockCardClass,
      cardBgAccent: blockCardAccent,
      text: "text-slate-950 dark:text-white",
      accentText: "text-emerald-300",
      iconColor: "text-teal-400",
      accent: "bg-teal-600",
      glassHeader: blockCardClass,
      blob1: "bg-teal-400/15",
      blob2: "bg-sky-400/15",
      blob3: "bg-indigo-300/10",
    };
  };

  const theme = getWeatherTheme();

  // Outfit Logic based on temperature
  const getOutfitSuggestion = (temp: number) => {
    if (temp >= 28) {
      return {
        clothes: "민소매, 반팔 티셔츠, 반바지, 린넨 소재의 시원한 치마",
        desc: "기온이 매우 높아 땀이 나기 쉽습니다. 통풍이 잘 되고 얇은 면이나 린넨 옷으로 가볍게 코디하세요. 강한 햇볕을 피하기 위해 선글라스나 모자를 착용하시면 좋습니다.",
      };
    } else if (temp >= 23) {
      return {
        clothes: "반팔 셔츠, 얇은 긴팔, 반바지, 시원한 면바지",
        desc: "야외 활동하기 적당하지만 한낮에는 덥게 느껴질 수 있습니다. 가벼운 소재의 면직물 반팔이나 캐주얼한 반바지 스타일을 추천드려요.",
      };
    } else if (temp >= 20) {
      return {
        clothes: "블라우스, 얇은 가디건, 셔츠, 슬랙스, 청바지",
        desc: "쾌적하고 선선하게 느껴지는 기온입니다. 셔츠나 블라우스에 가벼운 면바지 또는 청바지를 매칭하기에 가장 완벽한 날씨입니다.",
      };
    } else if (temp >= 17) {
      return {
        clothes: "셔츠, 맨투맨, 얇은 니트, 가디건, 슬랙스",
        desc: "약간 서늘할 수 있어 간절기 옷을 꺼내기 좋습니다. 맨투맨 단독 코디 또는 셔츠 위에 가벼운 니트 조끼를 겹쳐 입는 것을 권장합니다.",
      };
    } else if (temp >= 12) {
      return {
        clothes: "자켓, 두꺼운 가디건, 청자켓, 니트, 스타킹, 청바지",
        desc: "본격적인 쌀쌀함이 느껴지는 기온입니다. 자켓이나 셔츠에 바람을 막아줄 아우터를 하나 걸치는 레이어드 룩이 적합합니다.",
      };
    } else if (temp >= 9) {
      return {
        clothes: "트렌치 코트, 점퍼, 두꺼운 니트, 가죽 자켓, 청바지",
        desc: "일교차가 매우 크고 쌀쌀한 계절입니다. 찬 바람을 차단해 줄 트렌치 코트나 든든한 가을 가죽 점퍼를 챙겨 외출하시는 것이 좋습니다.",
      };
    } else if (temp >= 5) {
      return {
        clothes: "울 코트, 경량 패딩, 히트텍, 가죽 자켓, 기모 바지",
        desc: "겨울 초입의 날씨로, 보온성이 좋은 두꺼운 울 코트나 경량 패딩이 필요합니다. 속에 얇게 레이어드할 수 있는 기능성 발열 내의를 입어주세요.",
      };
    } else {
      return {
        clothes: "두꺼운 겨울 패딩, 롱패딩, 목도리, 장갑, 기모 제품",
        desc: "강추위 날씨입니다. 바람이 새어들지 않도록 롱패딩이나 두꺼운 거위털 패딩을 입으시고, 목도리와 귀도리 등으로 열 손실을 방지해 주세요.",
      };
    }
  };

  // Personalized advice based on conditions
  const getWeatherCoachTips = () => {
    if (!weather) return [];
    const tips = [];
    const c = weather.current;
    const f = weather.forecast.forecastday[0]?.day;

    // Rain warning
    if (f && f.daily_chance_of_rain >= 50) {
      tips.push({
        id: "rain",
        icon: <Umbrella className="w-5 h-5 text-indigo-500" />,
        title: "비 올 확률 높음",
        text: `오늘 강수 확률이 ${f.daily_chance_of_rain}%로 높습니다. 가방에 3단 우산을 꼭 챙겨가세요. ☔`,
      });
    }

    // High UV index
    if (c.uv >= 6) {
      tips.push({
        id: "uv",
        icon: <Sun className="w-5 h-5 text-amber-500" />,
        title: "높은 자외선 지수",
        text: `자외선 지수가 ${c.uv}로 높은 편입니다. 선크림을 꼼꼼히 바르시고 외출 시 모자나 선글라스를 착용해 주세요. ☀️`,
      });
    }

    // Low Humidity (Dry) or high humidity
    if (c.humidity < 40) {
      tips.push({
        id: "humidity-low",
        icon: <Droplets className="w-5 h-5 text-sky-400" />,
        title: "건조한 대기 상태",
        text: `습도가 ${c.humidity}%로 공기가 다소 건조합니다. 물을 자주 마시고 핸드크림을 챙겨 보습에 신경 써 주세요. 💧`,
      });
    } else if (c.humidity >= 80) {
      tips.push({
        id: "humidity-high",
        icon: <Droplets className="w-5 h-5 text-indigo-400" />,
        title: "습하고 눅눅함",
        text: `습도가 ${c.humidity}%로 다소 후덥지근합니다. 실내 냉방 및 제습기를 사용해 온습도를 조절해 보세요. 💦`,
      });
    }

    // Strong Wind
    if (c.wind_kph >= 15) {
      tips.push({
        id: "wind",
        icon: <Wind className="w-5 h-5 text-teal-400" />,
        title: "강풍 주의",
        text: `풍속이 약 ${c.wind_kph} km/h로 바람이 다소 강합니다. 바람을 덜 탈 수 있는 단정한 머리와 몸에 밀착되는 간편한 복장을 권장합니다. 💨`,
      });
    }

    // Good day tip fallback if nothing else
    if (tips.length === 0) {
      tips.push({
        id: "normal",
        icon: <Sparkles className="w-5 h-5 text-emerald-500" />,
        title: "쾌적하고 평화로운 날",
        text: "기상 조건이 아주 평화롭습니다. 가벼운 외출이나 상쾌한 산책으로 오늘 하루 소중한 활력을 얻어보세요! 😊",
      });
    }

    return tips;
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      setSelectedCity(query.trim());
      setShowSuggestions(false);
    }
  };

  const coachTips = getWeatherCoachTips();
  const currentTemp = weather ? weather.current.temp_c : 22;
  const outfit = getOutfitSuggestion(currentTemp);

  return (
    <div className={`min-h-screen ${theme.bg} transition-colors duration-1000 flex flex-col items-center justify-start p-4 md:p-8 font-sans relative overflow-hidden`}>
      
      {/* Ambient background glowing glass blobs */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
        <div className={`absolute top-[10%] left-[5%] w-[350px] h-[350px] rounded-full blur-[110px] animate-float-1 transition-colors duration-1000 ${theme.blob1}`} />
        <div className={`absolute bottom-[20%] right-[10%] w-[400px] h-[400px] rounded-full blur-[130px] animate-float-2 transition-colors duration-1000 ${theme.blob2}`} />
        <div className={`absolute top-[55%] left-[50%] -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] rounded-full blur-[100px] animate-float-3 transition-colors duration-1000 ${theme.blob3}`} />
      </div>

      {/* Container wrapper */}
      <div className="w-full max-w-4xl flex flex-col gap-6 relative z-10">
        
        {/* Header Bar */}
        <header className={`w-full flex flex-col md:flex-row items-center justify-between gap-4 py-4 px-6 rounded-3xl ${theme.cardBg} transition-all duration-1000`}>
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-yellow-400 border-2 border-slate-950 text-slate-950 shadow-[2px_2px_0px_rgba(15,23,42,1)] shrink-0 animate-bounce-slow">
              <Gamepad2 className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-lg font-black tracking-tight flex items-center gap-1.5 text-slate-900 dark:text-white">
                🧱 레고 기후 탐험 월드 <span className="text-[10px] px-2 py-0.5 rounded-lg bg-yellow-400 border border-slate-950 text-slate-950 font-black uppercase">LIVE GAME</span>
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold">WeatherAPI 정밀 위성 분석 & 캐릭터 코디 RPG</p>
            </div>
          </div>

          {/* Gamified HUD Player XP Dashboard */}
          <div className="flex flex-col gap-1 w-full md:w-64 bg-slate-950/5 dark:bg-black/30 p-2.5 rounded-2xl border border-black/10 dark:border-white/10 shrink-0">
            <div className="flex items-center justify-between text-[11px] font-black">
              <span className="text-slate-800 dark:text-white uppercase flex items-center gap-1">
                <Trophy className="w-3.5 h-3.5 text-yellow-500 animate-pulse" />
                LV.{level} {level === 1 ? "레고 견습생" : level === 2 ? "실버 브릭 마스터" : level === 3 ? "골드 세트 조립가" : "👑 레고 마스터 빌더"}
              </span>
              <span className="font-mono text-[10px] text-slate-600 dark:text-slate-400">{xp}% XP</span>
            </div>
            <div className="w-full h-3.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden border-2 border-slate-950 dark:border-slate-700 relative">
              <motion.div
                className="absolute inset-y-0 left-0 bg-yellow-400 border-r-2 border-slate-950 shadow-inner"
                animate={{ width: `${xp}%` }}
                transition={{ type: "spring", stiffness: 80 }}
              />
            </div>
          </div>
        </header>

        {/* Quick select presets */}
        <div className={`w-full p-3 rounded-2xl ${theme.cardBg} flex flex-wrap gap-2 items-center justify-center`} id="presets-panel">
          <span className="text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-wider mr-1">탐사 프리셋:</span>
          {presets.map((preset) => (
            <button
              key={preset.query}
              onClick={() => {
                setSelectedCity(preset.query);
                setQuery("");
              }}
              className={`text-xs px-3.5 py-1.5 rounded-xl font-extrabold transition-all border-2 border-slate-950 dark:border-white ${
                selectedCity.toLowerCase() === preset.query.toLowerCase()
                  ? "bg-yellow-400 text-slate-950 shadow-[2px_2px_0px_rgba(15,23,42,1)]"
                  : "bg-white hover:bg-slate-100 text-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-white"
              }`}
              id={`preset-${preset.query.toLowerCase()}`}
            >
              📍 {preset.name}
            </button>
          ))}
        </div>

        {/* Demo mode warning banner if isDemo is true */}
        {weather?.isDemo && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4 flex gap-3 text-amber-900 dark:text-amber-200 backdrop-blur-md"
            id="demo-banner"
          >
            <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
            <div className="text-xs leading-relaxed">
              <p className="font-semibold text-sm">기본 시뮬레이션 데모 모드로 작동 중입니다.</p>
              <p className="mt-1 opacity-90">
                실제 전 세계 기상 상황을 조회하려면, <strong>WeatherAPI 무료 키</strong>를 발급 받아
                좌측 하단의 <strong>Secrets 설정</strong>에서 <code>WEATHER_API_KEY</code>를 등록해 주세요.
              </p>
            </div>
          </motion.div>
        )}

        {/* Search Input and Location buttons */}
        <section className="w-full flex flex-col md:flex-row gap-3 relative" id="search-section">
          <form onSubmit={handleSearchSubmit} className="flex-1 relative">
            <div className="relative">
              <input
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setShowSuggestions(true);
                }}
                onFocus={() => setShowSuggestions(true)}
                placeholder="도시명 또는 위경도 좌표 검색 (예: Seoul, New York, 37.5,126.9)"
                className="w-full py-3.5 pl-11 pr-4 rounded-2xl bg-white dark:bg-slate-900 border-4 border-slate-950 dark:border-white focus:ring-4 focus:ring-yellow-400 focus:outline-none transition-all placeholder-slate-500 dark:placeholder-slate-400 text-sm font-extrabold text-slate-950 dark:text-white shadow-[4px_4px_0px_rgba(15,23,42,1)] dark:shadow-[4px_4px_0px_white]"
                id="search-input"
              />
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 dark:text-slate-400" />
            </div>

            {/* Suggestions Autocomplete List */}
            <AnimatePresence>
              {showSuggestions && suggestions.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 5 }}
                  ref={suggestionsRef}
                  className="absolute left-0 right-0 top-full mt-2 bg-white dark:bg-slate-950 rounded-2xl border-4 border-slate-950 dark:border-white shadow-[6px_6px_0px_rgba(15,23,42,1)] overflow-hidden z-50 py-1.5"
                  id="autocomplete-dropdown"
                >
                  {suggestions.map((item, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setSelectedCity(item.name);
                        setQuery("");
                        setShowSuggestions(false);
                      }}
                      className="w-full text-left px-4 py-2.5 hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors text-slate-700 dark:text-slate-300 text-xs sm:text-sm flex flex-col"
                    >
                      <span className="font-extrabold text-slate-950 dark:text-white">{item.name}</span>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400">
                        {item.region ? `${item.region}, ` : ""}{item.country}
                      </span>
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </form>

          {/* Current location GPS tracker */}
          <button
            onClick={handleGeolocation}
            disabled={isLocating}
            className="py-3 px-5 rounded-2xl bg-yellow-400 border-4 border-slate-950 dark:border-white text-slate-950 hover:bg-yellow-300 flex items-center justify-center gap-2 text-sm font-black active:scale-95 disabled:opacity-50 shrink-0 shadow-[4px_4px_0px_rgba(15,23,42,1)] dark:shadow-[4px_4px_0px_white] transition-all duration-100"
            id="gps-location-btn"
          >
            <MapPin className={`w-4 h-4 ${isLocating ? "animate-bounce" : ""}`} />
            {isLocating ? "위치 조회 중..." : "내 위치 날씨보기"}
          </button>
        </section>

        {/* Loading and Error States */}
        {loading && (
          <div className="w-full py-20 flex flex-col items-center justify-center gap-4 rounded-3xl bg-white/35 backdrop-blur-sm border border-white/20 shadow-inner">
            <div className="w-10 h-10 border-4 border-slate-300 border-t-slate-700 rounded-full animate-spin"></div>
            <p className="text-sm font-medium text-slate-600 dark:text-inherit">정밀 기상 정보 분석 중...</p>
          </div>
        )}

        {error && !loading && (
          <div className="w-full p-6 bg-red-50 border border-red-200 rounded-3xl flex gap-4 text-red-900 shadow-md">
            <Info className="w-6 h-6 text-red-500 shrink-0 mt-0.5" />
            <div>
              <h3 className="font-bold text-base">조회 오류</h3>
              <p className="text-xs sm:text-sm mt-1 leading-relaxed opacity-90">{error}</p>
              <button
                onClick={() => fetchWeather(selectedCity)}
                className="mt-3 text-xs font-semibold underline text-red-700 hover:text-red-900 block"
              >
                다시 시도하기
              </button>
            </div>
          </div>
        )}

        {/* Main Content Dashboard */}
        {!loading && !error && weather && (
          <motion.main
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col gap-6"
            id="weather-dashboard"
          >
            {/* Main Bento Grid layout: 2 columns on desktop (Col 5 / Col 7) */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
              
              {/* LEFT COLUMN: Main Weather & Avatar Outfit Centerpiece (Col span 5) */}
              <div className="md:col-span-5 flex flex-col gap-6">
                
                {/* 1. Core Weather Display Card */}
                <div className={`rounded-3xl p-6 ${theme.cardBg} border border-white/20 dark:border-white/5 transition-all duration-1000 relative overflow-hidden`} id="core-weather-card">
                  {/* Subtle glass glow circle */}
                  <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-white/10 to-transparent rounded-full blur-xl pointer-events-none" />
                  
                  {/* Location Header */}
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-1.5 text-slate-500 dark:text-white/60 text-[11px] font-bold uppercase tracking-wider">
                        <MapPin className="w-3.5 h-3.5" />
                        <span>{weather.location.country}</span>
                      </div>
                      <h2 className="text-2xl font-black tracking-tight mt-1 text-slate-800 dark:text-white">
                        {weather.location.name}
                      </h2>
                    </div>
                    <span className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-slate-800/5 dark:bg-white/10 text-slate-600 dark:text-white/80 font-mono">
                      {weather.location.localtime.split(" ")[1] || ""} 측정
                    </span>
                  </div>

                  {/* Temperature Info Row */}
                  <div className="flex items-center justify-between mt-6">
                    <div className="flex items-end gap-1.5">
                      <span className="text-5xl font-black tracking-tighter leading-none text-slate-800 dark:text-white">
                        {Math.round(weather.current.temp_c)}°
                      </span>
                      <div className="flex flex-col gap-0.5 mb-1 text-xs font-semibold">
                        <div className="flex items-center gap-1 text-slate-700 dark:text-white/90">
                          <span className="text-orange-500">↑</span> {Math.round(weather.forecast.forecastday[0]?.day.maxtemp_c || 0)}°
                          <span className="text-blue-500 ml-1">↓</span> {Math.round(weather.forecast.forecastday[0]?.day.mintemp_c || 0)}°
                        </div>
                        <div className="text-[10px] text-slate-400 dark:text-white/60">체감 {weather.current.feelslike_c}°</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <img
                        src={weather.current.condition.icon}
                        alt={weather.current.condition.text}
                        className="w-12 h-12 object-contain filter drop-shadow-md"
                        referrerPolicy="no-referrer"
                      />
                      <span className="text-sm font-bold text-slate-800 dark:text-white leading-tight">
                        {weather.current.condition.text}
                      </span>
                    </div>
                  </div>

                  {/* Core 3 Main Metrics (Wind, Humidity, Rain) in a tight row */}
                  <div className="grid grid-cols-3 gap-2 border-t border-slate-200/25 dark:border-white/5 pt-4 mt-6">
                    <div className="flex flex-col items-center text-center">
                      <span className="text-[10px] text-slate-400 dark:text-white/60 flex items-center gap-1 font-medium mb-0.5">
                        <Wind className="w-3 h-3 text-teal-400" /> 바람
                      </span>
                      <span className="text-xs font-bold text-slate-800 dark:text-white">{weather.current.wind_kph} <span className="text-[9px] font-normal opacity-85">km/h</span></span>
                    </div>
                    <div className="flex flex-col items-center text-center">
                      <span className="text-[10px] text-slate-400 dark:text-white/60 flex items-center gap-1 font-medium mb-0.5">
                        <Droplets className="w-3 h-3 text-sky-400" /> 습도
                      </span>
                      <span className="text-xs font-bold text-slate-800 dark:text-white">{weather.current.humidity}%</span>
                    </div>
                    <div className="flex flex-col items-center text-center">
                      <span className="text-[10px] text-slate-400 dark:text-white/60 flex items-center gap-1 font-medium mb-0.5">
                        <Umbrella className="w-3 h-3 text-indigo-400" /> 강수
                      </span>
                      <span className="text-xs font-bold text-slate-800 dark:text-white">
                        {weather.forecast.forecastday[0]?.day.daily_chance_of_rain}%
                      </span>
                    </div>
                  </div>
                </div>

                {/* 2. Today's Outfit & Lego Avatar Customizer Game (Interactive & Polished!) */}
                <div className={`rounded-3xl p-6 ${theme.cardBg} border border-white/20 dark:border-white/5 transition-all duration-1000 flex flex-col items-center relative overflow-hidden`} id="outfit-avatar-card">
                  
                  {/* Glass decorative bubble */}
                  <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-yellow-400/10 to-transparent rounded-full blur-lg pointer-events-none" />

                  {/* Toybox Game Mode Controller Header */}
                  <div className="w-full flex flex-col gap-3 pb-4 mb-4 border-b border-slate-200/20">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="p-1.5 rounded-xl bg-yellow-400 text-slate-950 font-bold border border-slate-900 shadow-sm animate-bounce-slow">
                          <Gamepad2 className="w-4 h-4" />
                        </div>
                        <span className="text-sm font-black tracking-tight text-slate-800 dark:text-white uppercase">레고 기후 코디 미니게임</span>
                      </div>
                      
                      {/* Active level label */}
                      <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-lg bg-yellow-400 text-slate-950 border border-slate-900">
                        {isCustomizing ? getLegoScore().level : "AI 자동 매칭"}
                      </span>
                    </div>

                    {/* Mode Toggle Tabs */}
                    <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-950/10 dark:bg-black/30 rounded-xl">
                      <button
                        onClick={() => {
                          setIsCustomizing(false);
                        }}
                        className={`py-2 px-3 rounded-lg text-xs font-black transition-all flex items-center justify-center gap-1.5 ${
                          !isCustomizing
                            ? "bg-emerald-500 text-white shadow-md border-2 border-slate-900"
                            : "text-slate-500 hover:text-slate-700 dark:text-slate-400"
                        }`}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>AI 기상 매칭</span>
                      </button>
                      <button
                        onClick={() => {
                          setIsCustomizing(true);
                          handleAutoBuild(); // Start sandbox with a solid solved state
                        }}
                        className={`py-2 px-3 rounded-lg text-xs font-black transition-all flex items-center justify-center gap-1.5 ${
                          isCustomizing
                            ? "bg-yellow-400 text-slate-950 shadow-md border-2 border-slate-900"
                            : "text-slate-500 hover:text-slate-700 dark:text-slate-400"
                        }`}
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>DIY 조립 피팅</span>
                      </button>
                    </div>
                  </div>

                  {/* Centered Lego Minifigure Stage with baseplate studs */}
                  <div className="relative w-full flex items-center justify-center p-3 mb-4 bg-slate-950/5 dark:bg-white/5 rounded-2xl border border-white/10">
                    <WeatherAvatar
                      temperature={Math.round(currentTemp)}
                      conditionText={weather.current.condition.text}
                      chanceOfRain={weather.forecast.forecastday[0]?.day.daily_chance_of_rain}
                      borderless={true}
                      isCustomizing={isCustomizing}
                      selectedHair={selectedHair}
                      selectedFace={selectedFace}
                      selectedTorso={selectedTorso}
                      selectedAccessory={selectedAccessory}
                      selectedLegColor={selectedLegColor}
                    />

                    {/* Left Column Dynamic Score/Rating Panel in Sandbox Mode */}
                    {isCustomizing && (
                      <div className="absolute top-3 left-3 flex flex-col items-start gap-1">
                        <div className="flex items-center gap-1 bg-slate-950/80 text-white border-2 border-slate-900 rounded-xl px-2 py-1 shadow-md">
                          <Trophy className="w-3.5 h-3.5 text-yellow-400" />
                          <span className="text-xs font-black font-mono">
                            {getLegoScore().score}점
                          </span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* LEGO COACH / DYNAMIC COMMENTS BUBBLE */}
                  <div className="w-full relative mb-4">
                    {isCustomizing ? (
                      /* Game customizer evaluation speech bubble */
                      <motion.div
                        key="game-feedback"
                        initial={{ opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="w-full p-3.5 rounded-2xl border-3 border-slate-950 dark:border-white bg-yellow-400 text-slate-950 shadow-[4px_4px_0px_rgba(15,23,42,1)] dark:shadow-[4px_4px_0px_white] relative"
                      >
                        <div className="flex items-center gap-1.5 mb-1.5 border-b border-slate-950/10 pb-1">
                          <Trophy className="w-4 h-4 shrink-0" />
                          <span className="text-[11px] font-black uppercase tracking-wider">레고 안전코디 평정위원회</span>
                        </div>
                        <h5 className="text-xs font-black tracking-tight leading-snug">
                          {getLegoScore().comment}
                        </h5>
                        
                        {getLegoScore().tips.length > 0 ? (
                          <div className="mt-2 flex flex-col gap-1 text-[11px] font-semibold text-slate-800 bg-white/40 p-2 rounded-xl border border-black/10">
                            {getLegoScore().tips.map((tip, tIdx) => (
                              <div key={tIdx} className="flex items-start gap-1">
                                <span className="shrink-0">•</span>
                                <span>{tip}</span>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-[10px] text-emerald-800 font-extrabold mt-1.5 flex items-center gap-1">
                            <span>✅ 기온 및 풍속, 강수 보온 지수 100% 매칭 성공!</span>
                          </p>
                        )}
                      </motion.div>
                    ) : (
                      /* Default elegant outfit guide requested by the user */
                      <div className="w-full text-center p-3.5 bg-emerald-500/5 dark:bg-emerald-500/10 rounded-2xl border border-emerald-500/25">
                        <span className="inline-block text-[10px] font-black text-emerald-600 dark:text-emerald-300 uppercase tracking-widest px-2 py-0.5 bg-emerald-500/10 rounded-md mb-1.5">
                          추천 옷차림 가이드 (기상 매칭)
                        </span>
                        <h4 className="text-sm sm:text-base font-black tracking-tight text-emerald-700 dark:text-emerald-300 leading-snug">
                          {outfit.clothes}
                        </h4>
                        <p className="text-xs text-slate-600 dark:text-slate-200 opacity-90 mt-2 leading-relaxed font-semibold">
                          {outfit.desc}
                        </p>
                        <div className="text-[9px] opacity-60 mt-3 border-t border-emerald-500/20 pt-2 flex items-center justify-center gap-1">
                          <span>※ 현재 실외 기온 {currentTemp}°C 기준 피팅 완료</span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* GAME CONTROL DRAWERS (ONLY WHEN CUSTOMIZING) */}
                  {isCustomizing && (
                    <div className="w-full flex flex-col gap-3 mt-1 p-3 bg-slate-950/5 dark:bg-white/5 rounded-2xl border border-white/10">
                      
                      {/* Drawer Category Tabs */}
                      <div className="flex gap-1 overflow-x-auto pb-1.5 scrollbar-none">
                        <button
                          onClick={() => setCustomizerTab("hair")}
                          className={`px-3 py-1.5 rounded-lg text-[10px] font-black shrink-0 transition-all ${
                            customizerTab === "hair"
                              ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900"
                              : "bg-white/40 text-slate-600 dark:bg-white/5 dark:text-slate-400"
                          }`}
                        >
                          💇 헤어
                        </button>
                        <button
                          onClick={() => setCustomizerTab("face")}
                          className={`px-3 py-1.5 rounded-lg text-[10px] font-black shrink-0 transition-all ${
                            customizerTab === "face"
                              ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900"
                              : "bg-white/40 text-slate-600 dark:bg-white/5 dark:text-slate-400"
                          }`}
                        >
                          😊 표정
                        </button>
                        <button
                          onClick={() => setCustomizerTab("torso")}
                          className={`px-3 py-1.5 rounded-lg text-[10px] font-black shrink-0 transition-all ${
                            customizerTab === "torso"
                              ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900"
                              : "bg-white/40 text-slate-600 dark:bg-white/5 dark:text-slate-400"
                          }`}
                        >
                          👕 상의
                        </button>
                        <button
                          onClick={() => setCustomizerTab("accessory")}
                          className={`px-3 py-1.5 rounded-lg text-[10px] font-black shrink-0 transition-all ${
                            customizerTab === "accessory"
                              ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900"
                              : "bg-white/40 text-slate-600 dark:bg-white/5 dark:text-slate-400"
                          }`}
                        >
                          🎒 소품
                        </button>
                        <button
                          onClick={() => setCustomizerTab("legs")}
                          className={`px-3 py-1.5 rounded-lg text-[10px] font-black shrink-0 transition-all ${
                            customizerTab === "legs"
                              ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900"
                              : "bg-white/40 text-slate-600 dark:bg-white/5 dark:text-slate-400"
                          }`}
                        >
                          👖 하의
                        </button>
                      </div>

                      {/* Tab Options Content */}
                      <div className="flex flex-col gap-2 min-h-[92px]">
                        {/* HAIR TAB */}
                        {customizerTab === "hair" && (
                          <div className="grid grid-cols-2 gap-2">
                            {[
                              { id: "classic", label: "👦 클래식" },
                              { id: "cap", label: "🧢 스냅백" },
                              { id: "beanie", label: "❄️ 방울비니" },
                              { id: "helmet", label: "🪖 헬멧" },
                              { id: "none", label: "🥚 민머리" },
                            ].map((item) => (
                              <button
                                key={item.id}
                                onClick={() => setSelectedHair(item.id)}
                                className={`p-2 rounded-xl text-xs font-bold border transition-all ${
                                  selectedHair === item.id
                                    ? "bg-yellow-400 text-slate-950 border-slate-900 shadow-md font-black"
                                    : "bg-white dark:bg-slate-900 border-transparent hover:bg-slate-100"
                                }`}
                              >
                                {item.label}
                              </button>
                            ))}
                          </div>
                        )}

                        {/* FACE TAB */}
                        {customizerTab === "face" && (
                          <div className="grid grid-cols-2 gap-2">
                            {[
                              { id: "happy", label: "😊 미소" },
                              { id: "cool", label: "😎 선글라스" },
                              { id: "shiver", label: "🥶 파르르" },
                              { id: "sweat", label: "🥵 땀 뻘뻘" },
                              { id: "wink", label: "😉 윙크" },
                            ].map((item) => (
                              <button
                                key={item.id}
                                onClick={() => setSelectedFace(item.id)}
                                className={`p-2 rounded-xl text-xs font-bold border transition-all ${
                                  selectedFace === item.id
                                    ? "bg-yellow-400 text-slate-950 border-slate-900 shadow-md font-black"
                                    : "bg-white dark:bg-slate-900 border-transparent hover:bg-slate-100"
                                }`}
                              >
                                {item.label}
                              </button>
                            ))}
                          </div>
                        )}

                        {/* TORSO TAB */}
                        {customizerTab === "torso" && (
                          <div className="grid grid-cols-2 gap-2">
                            {[
                              { id: "sleeveless", label: "👚 슬리브리스" },
                              { id: "tee", label: "👕 티셔츠" },
                              { id: "sweater", label: "🧶 스웨터" },
                              { id: "jacket", label: "🧥 자켓" },
                              { id: "puffer", label: "🧥 웰론 패딩" },
                            ].map((item) => (
                              <button
                                key={item.id}
                                onClick={() => setSelectedTorso(item.id)}
                                className={`p-2 rounded-xl text-xs font-bold border transition-all ${
                                  selectedTorso === item.id
                                    ? "bg-yellow-400 text-slate-950 border-slate-900 shadow-md font-black"
                                    : "bg-white dark:bg-slate-900 border-transparent hover:bg-slate-100"
                                }`}
                              >
                                {item.label}
                              </button>
                            ))}
                          </div>
                        )}

                        {/* ACCESSORY TAB */}
                        {customizerTab === "accessory" && (
                          <div className="grid grid-cols-2 gap-2">
                            {[
                              { id: "none", label: "🎒 빈손" },
                              { id: "umbrella", label: "☂️ 레고 우산" },
                              { id: "mug", label: "☕ 머그컵" },
                              { id: "scarf", label: "🧣 목도리" },
                            ].map((item) => (
                              <button
                                key={item.id}
                                onClick={() => setSelectedAccessory(item.id)}
                                className={`p-2 rounded-xl text-xs font-bold border transition-all ${
                                  selectedAccessory === item.id
                                    ? "bg-yellow-400 text-slate-950 border-slate-900 shadow-md font-black"
                                    : "bg-white dark:bg-slate-900 border-transparent hover:bg-slate-100"
                                }`}
                              >
                                {item.label}
                              </button>
                            ))}
                          </div>
                        )}

                        {/* LEGS TAB */}
                        {customizerTab === "legs" && (
                          <div className="grid grid-cols-2 gap-2">
                            {[
                              { id: "blue", label: "👖 블루" },
                              { id: "red", label: "👖 레드" },
                              { id: "black", label: "👖 블랙" },
                              { id: "yellow", label: "🩳 옐로우" },
                              { id: "green", label: "👖 그린" },
                            ].map((item) => (
                              <button
                                key={item.id}
                                onClick={() => setSelectedLegColor(item.id)}
                                className={`p-2 rounded-xl text-xs font-bold border transition-all ${
                                  selectedLegColor === item.id
                                    ? "bg-yellow-400 text-slate-950 border-slate-900 shadow-md font-black"
                                    : "bg-white dark:bg-slate-900 border-transparent hover:bg-slate-100"
                                }`}
                              >
                                {item.label}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Auto solver helper button */}
                      <button
                        onClick={handleAutoBuild}
                        className="w-full mt-2 py-2.5 bg-slate-900 text-white dark:bg-white dark:text-slate-900 rounded-xl text-xs font-black uppercase tracking-wider flex items-center justify-center gap-1.5 hover:opacity-90 active:scale-95 transition-all border border-slate-800"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>🎯 최적 기상조합 자동조립</span>
                      </button>

                    </div>
                  )}

                </div>

              </div>

              {/* RIGHT COLUMN: Interactive Tabbed Forecasts & Secondary Details (Col span 7) */}
              <div className="md:col-span-7 flex flex-col gap-6">

                {/* DAILY QUEST BOARD WIDGET */}
                <div className={`p-5 rounded-3xl ${theme.cardBg} flex flex-col gap-3 relative overflow-hidden`} id="quest-board-card">
                  <div className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-br from-yellow-400/20 to-transparent rounded-full blur-md" />
                  <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2.5">
                    <div className="flex items-center gap-2">
                      <div className="px-2.5 py-0.5 bg-yellow-400 text-slate-950 text-[10px] font-black uppercase rounded-md border-2 border-slate-950">QUESTS</div>
                      <h4 className="text-xs sm:text-sm font-black text-slate-900 dark:text-white uppercase tracking-tight">오늘의 피규어 모험 퀘스트</h4>
                    </div>
                    <span className="text-[10px] font-bold text-slate-400">XP 즉시 지급</span>
                  </div>

                  <div className="flex flex-col gap-2.5">
                    {/* QUEST 1 */}
                    <div className={`flex items-center justify-between p-3 rounded-2xl border-2 transition-all ${completedQuests.includes("explore") ? "bg-emerald-500/10 border-emerald-500 text-emerald-800 dark:text-emerald-400" : "bg-slate-500/5 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300"}`}>
                      <div className="flex items-center gap-2.5">
                        <div className={`p-1.5 rounded-lg border-2 ${completedQuests.includes("explore") ? "bg-emerald-500 text-white border-emerald-600" : "bg-slate-200 dark:bg-slate-800 border-slate-300 dark:border-slate-700"}`}>
                          <Compass className="w-3.5 h-3.5" />
                        </div>
                        <span className="text-xs font-extrabold">🗺️ 다른 도시의 레고 월드 기상 탐사하기</span>
                      </div>
                      <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-lg border ${completedQuests.includes("explore") ? "bg-emerald-500/20 border-emerald-500" : "bg-slate-200 dark:bg-slate-800 border-slate-300"}`}>+25 XP</span>
                    </div>

                    {/* QUEST 2 */}
                    <div className={`flex items-center justify-between p-3 rounded-2xl border-2 transition-all ${completedQuests.includes("dress") ? "bg-emerald-500/10 border-emerald-500 text-emerald-800 dark:text-emerald-400" : "bg-slate-500/5 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300"}`}>
                      <div className="flex items-center gap-2.5">
                        <div className={`p-1.5 rounded-lg border-2 ${completedQuests.includes("dress") ? "bg-emerald-500 text-white border-emerald-600" : "bg-slate-200 dark:bg-slate-800 border-slate-300 dark:border-slate-700"}`}>
                          <Award className="w-3.5 h-3.5" />
                        </div>
                        <span className="text-xs font-extrabold">🧥 기온 100% 매칭 레고 마스터 코디 달성</span>
                      </div>
                      <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-lg border ${completedQuests.includes("dress") ? "bg-emerald-500/20 border-emerald-500" : "bg-slate-200 dark:bg-slate-800 border-slate-300"}`}>+35 XP</span>
                    </div>

                    {/* QUEST 3 */}
                    <div className={`flex items-center justify-between p-3 rounded-2xl border-2 transition-all ${completedQuests.includes("accessory") ? "bg-emerald-500/10 border-emerald-500 text-emerald-800 dark:text-emerald-400" : "bg-slate-500/5 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300"}`}>
                      <div className="flex items-center gap-2.5">
                        <div className={`p-1.5 rounded-lg border-2 ${completedQuests.includes("accessory") ? "bg-emerald-500 text-white border-emerald-600" : "bg-slate-200 dark:bg-slate-800 border-slate-300 dark:border-slate-700"}`}>
                          <Sparkles className="w-3.5 h-3.5" />
                        </div>
                        <span className="text-xs font-extrabold">🎒 피규어에 어울리는 기상 소품 부품 장착</span>
                      </div>
                      <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-lg border ${completedQuests.includes("accessory") ? "bg-emerald-500/20 border-emerald-500" : "bg-slate-200 dark:bg-slate-800 border-slate-300"}`}>+20 XP</span>
                    </div>
                  </div>
                </div>
                
                {/* Elegant Segmented Tab Controller */}
                <div className="flex p-1.5 bg-slate-100 dark:bg-slate-950/40 rounded-2xl border-4 border-slate-950 dark:border-white">
                  <button
                    onClick={() => setActiveTab("hourly")}
                    className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-black transition-all ${
                      activeTab === "hourly"
                        ? "bg-yellow-400 text-slate-950 border-2 border-slate-950 shadow-[2px_2px_0px_rgba(15,23,42,1)]"
                        : "text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white"
                    }`}
                  >
                    <Compass className="w-4 h-4" />
                    <span>시간대별 예보 & 기상 지표</span>
                  </button>
                  <button
                    onClick={() => setActiveTab("weekly")}
                    className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-black transition-all ${
                      activeTab === "weekly"
                        ? "bg-yellow-400 text-slate-950 border-2 border-slate-950 shadow-[2px_2px_0px_rgba(15,23,42,1)]"
                        : "text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white"
                    }`}
                  >
                    <Thermometer className="w-4 h-4" />
                    <span>주간 예보 & 비서 가이드</span>
                  </button>
                </div>

                {/* Animated Tab Content Box */}
                <AnimatePresence mode="wait">
                  {activeTab === "hourly" ? (
                    <motion.div
                      key="hourly-tab"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.2 }}
                      className="flex flex-col gap-6"
                    >
                      {/* 1. Hourly Forecast Slider */}
                      {weather.forecast.forecastday[0]?.hour && weather.forecast.forecastday[0].hour.length > 0 && (
                        <div className={`rounded-3xl p-6 ${theme.cardBg} border border-white/20 dark:border-white/5 transition-all duration-1000 flex flex-col gap-4`} id="hourly-section">
                          <div className="flex items-center justify-between">
                            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-white/60 flex items-center gap-1.5">
                              시간대별 추이 (오늘)
                            </h3>
                            <span className="text-[10px] opacity-60">좌우 슬라이드가 가능합니다</span>
                          </div>
                          
                          {/* Horizontal Scrolling Timeline */}
                          <div className="flex gap-3 overflow-x-auto pb-3 scrollbar-thin scrollbar-thumb-slate-300/40 select-none">
                            {weather.forecast.forecastday[0].hour.map((hour, idx) => {
                              const timeString = hour.time.split(" ")[1] || "";
                              const hourNum = parseInt(timeString.split(":")[0]);
                              const isNow = new Date().getHours() === hourNum;
                              
                              return (
                                <div
                                  key={idx}
                                  className={`flex flex-col items-center justify-between p-3 rounded-2xl min-w-[80px] transition-all border-2 border-slate-950 dark:border-white ${
                                    isNow
                                      ? "bg-yellow-400 text-slate-950 scale-105 shadow-[2px_2px_0px_rgba(15,23,42,1)]"
                                      : "bg-white hover:bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-100"
                                  }`}
                                >
                                  <span className={`text-[10px] font-black uppercase ${isNow ? "text-slate-950" : "opacity-60 text-slate-500 dark:text-slate-400"}`}>
                                    {isNow ? "현재" : `${timeString}`}
                                  </span>
                                  
                                  <img
                                    src={hour.condition.icon}
                                    alt={hour.condition.text}
                                    className="w-7 h-7 object-contain my-2.5 filter drop-shadow-sm"
                                    referrerPolicy="no-referrer"
                                  />
                                  
                                  <span className="text-xs font-black tracking-tight">{Math.round(hour.temp_c)}°</span>
                                  
                                  <span className="text-[9px] mt-1 font-black flex items-center gap-0.5 text-blue-600 dark:text-sky-400">
                                    ☔{hour.chance_of_rain}%
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {/* 2. Extra Weather Details Grid */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4" id="details-grid">
                        
                        <div className={`rounded-2xl p-4 ${theme.cardBg} border border-white/20 dark:border-white/5 transition-all duration-1000 flex flex-col gap-1 items-center justify-center text-center shadow-sm`}>
                          <Sun className="w-5 h-5 text-amber-500" />
                          <span className="text-[10px] text-slate-400 dark:text-white/60 mt-1 font-semibold">자외선 지수</span>
                          <span className="text-sm font-black text-slate-800 dark:text-white mt-0.5">{weather.current.uv} / 10</span>
                        </div>

                        <div className={`rounded-2xl p-4 ${theme.cardBg} border border-white/20 dark:border-white/5 transition-all duration-1000 flex flex-col gap-1 items-center justify-center text-center shadow-sm`}>
                          <Wind className="w-5 h-5 text-sky-400" />
                          <span className="text-[10px] text-slate-400 dark:text-white/60 mt-1 font-semibold">풍향</span>
                          <span className="text-sm font-black text-slate-800 dark:text-white mt-0.5">{weather.current.wind_dir}</span>
                        </div>

                        <div className={`rounded-2xl p-4 ${theme.cardBg} border border-white/20 dark:border-white/5 transition-all duration-1000 flex flex-col gap-1 items-center justify-center text-center shadow-sm`}>
                          <Eye className="w-5 h-5 text-indigo-400" />
                          <span className="text-[10px] text-slate-400 dark:text-white/60 mt-1 font-semibold">가시거리</span>
                          <span className="text-sm font-black text-slate-800 dark:text-white mt-0.5">{weather.current.vis_km} km</span>
                        </div>

                        <div className={`rounded-2xl p-4 ${theme.cardBg} border border-white/20 dark:border-white/5 transition-all duration-1000 flex flex-col gap-1 items-center justify-center text-center shadow-sm`}>
                          <Thermometer className="w-5 h-5 text-emerald-500" />
                          <span className="text-[10px] text-slate-400 dark:text-white/60 mt-1 font-semibold">체감 온도</span>
                          <span className="text-sm font-black text-slate-800 dark:text-white mt-0.5">{weather.current.feelslike_c}°C</span>
                        </div>

                      </div>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="weekly-tab"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.2 }}
                      className="flex flex-col gap-6"
                    >
                      {/* 1. 3-Day Forecast Tracker */}
                      <div className={`rounded-3xl p-6 ${theme.cardBg} border border-white/20 dark:border-white/5 transition-all duration-1000 flex flex-col gap-3`} id="forecast-section">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-white/60 flex items-center gap-1.5 mb-2">
                          3일 주간 종합 예보
                        </h3>

                        <div className="flex flex-col gap-2">
                          {weather.forecast.forecastday.map((dayForecast, idx) => {
                            return (
                              <div
                                key={idx}
                                className="flex items-center justify-between p-3.5 rounded-2xl bg-white/20 hover:bg-white/35 dark:bg-white/5 dark:hover:bg-white/10 border border-white/20 transition-colors shadow-sm"
                              >
                                {/* Day Label */}
                                <div className="w-20 font-bold text-xs sm:text-sm text-slate-800 dark:text-white">
                                  {dayForecast.date}
                                </div>

                                {/* Icon & condition text */}
                                <div className="flex-1 flex items-center gap-3 justify-start pl-4">
                                  <img
                                    src={dayForecast.day.condition.icon}
                                    alt={dayForecast.day.condition.text}
                                    className="w-7 h-7 object-contain"
                                    referrerPolicy="no-referrer"
                                  />
                                  <span className="text-xs font-medium text-slate-700 dark:text-white/80 hidden sm:inline">
                                    {dayForecast.day.condition.text}
                                  </span>
                                </div>

                                {/* Rain chance */}
                                <div className="w-16 text-center text-xs text-blue-500 font-bold dark:text-sky-300 pr-4">
                                  {dayForecast.day.daily_chance_of_rain > 0 ? `☔ ${dayForecast.day.daily_chance_of_rain}%` : "-"}
                                </div>

                                {/* Min/Max Temps */}
                                <div className="w-24 flex items-center justify-end gap-2.5 text-xs sm:text-sm font-bold text-slate-800 dark:text-white">
                                  <span className="opacity-40">{Math.round(dayForecast.day.mintemp_c)}°</span>
                                  <div className="h-1 w-10 rounded-full bg-slate-200/50 dark:bg-white/10 overflow-hidden relative hidden sm:block">
                                    <div className="absolute inset-y-0 left-1/4 right-1/4 bg-gradient-to-r from-blue-400 to-orange-400 rounded-full" />
                                  </div>
                                  <span>{Math.round(dayForecast.day.maxtemp_c)}°</span>
                                </div>

                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* 2. Weather Coach Live Tips */}
                      <div className={`rounded-3xl p-6 ${theme.cardBg} border border-white/20 dark:border-white/5 transition-all duration-1000 flex flex-col gap-4`} id="tips-card">
                        <div className="flex items-center gap-1.5 border-b border-slate-200/15 pb-3">
                          <Info className="w-4 h-4 text-slate-400" />
                          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-white/60">
                            실시간 기상 비서 가이드
                          </h3>
                        </div>
                        
                        <div className="flex flex-col gap-3.5">
                          {coachTips.map((tip) => (
                            <div key={tip.id} className="flex gap-3 items-start p-2.5 rounded-2xl bg-white/10 dark:bg-slate-900/10 border border-white/10">
                              <div className="mt-0.5 shrink-0 p-1.5 bg-slate-100 dark:bg-slate-800 rounded-xl">{tip.icon}</div>
                              <div>
                                <h5 className="text-xs sm:text-sm font-bold text-slate-800 dark:text-white">{tip.title}</h5>
                                <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-300 mt-1 leading-relaxed">{tip.text}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

              </div>

            </div>

          </motion.main>
        )}

      </div>

      {/* LEVEL UP CELEBRATION MODAL */}
      <AnimatePresence>
        {showLevelUp && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.8, y: 50 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.8, y: 50 }}
              className="bg-yellow-400 border-4 border-slate-950 p-8 rounded-3xl max-w-sm w-full text-slate-950 shadow-[8px_8px_0px_rgba(0,0,0,1)] text-center relative overflow-hidden"
            >
              {/* Decorative studs */}
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 flex gap-1">
                <div className="w-6 h-6 rounded-full bg-yellow-500 border-2 border-slate-950" />
                <div className="w-6 h-6 rounded-full bg-yellow-500 border-2 border-slate-950" />
                <div className="w-6 h-6 rounded-full bg-yellow-500 border-2 border-slate-950" />
              </div>

              <div className="mt-4 flex flex-col items-center gap-4">
                <div className="p-4 rounded-full bg-slate-950 text-yellow-400 border-4 border-yellow-300 shadow-md animate-bounce-slow">
                  <Trophy className="w-12 h-12" />
                </div>
                
                <div>
                  <h3 className="text-2xl font-black uppercase tracking-tight">LEVEL UP!</h3>
                  <p className="text-xs font-bold text-slate-800 uppercase mt-1">레고 마스터 레벨 상승!</p>
                </div>

                <div className="bg-slate-950 text-white font-black text-lg py-2 px-6 rounded-2xl border-2 border-slate-800">
                  레벨 {level} 달성!
                </div>

                <p className="text-xs font-semibold text-slate-800 leading-relaxed max-w-xs">
                  훌륭합니다! 오늘의 레고 월드 퀘스트를 성공적으로 수행하여 당신의 브릭 등급이 상승했습니다. 더 완벽한 코디에 도전해보세요!
                </p>

                <button
                  onClick={() => setShowLevelUp(false)}
                  className="w-full mt-2 py-3 bg-slate-950 text-white font-black rounded-2xl text-xs uppercase tracking-wider border-2 border-slate-800 shadow-[4px_4px_0px_rgba(251,191,36,1)] hover:translate-y-0.5 active:translate-y-1 transition-all"
                >
                  ⚡ 조립 계속하기 (Confirm Build)
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Elegant footer */}
      <footer className="w-full max-w-4xl mt-12 mb-6 border-t border-slate-200/20 pt-4 flex flex-col sm:flex-row items-center justify-between text-[11px] text-slate-400 dark:text-white/40 gap-2 px-2">
        <p>© 2026 오늘의 날씨. All rights reserved.</p>
        <p className="flex items-center gap-1">
          Powered by <strong className="text-slate-500 dark:text-white/60">WeatherAPI</strong>
        </p>
      </footer>
    </div>
  );
}
