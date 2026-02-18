import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { io } from "socket.io-client";
import { useNavigate } from "react-router-dom";
import {
  Users,
  Plus,
  RotateCcw,
  QrCode,
  Download,
  Clock,
  CheckCircle,
  TrendingUp,
  Wifi,
  WifiOff,
  AlertCircle,
  Sun,
  Moon,
  Sunset,
} from "lucide-react";

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:5000";
const DEBUG = import.meta.env.VITE_DEBUG_LOGS === "true";

const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return { text: "Good Morning", Icon: Sun };
  if (hour < 17) return { text: "Good Afternoon", Icon: Sunset };
  return { text: "Good Evening", Icon: Moon };
};

const ShopAdmin = () => {
  const navigate = useNavigate();
  const authToken = localStorage.getItem("token");

  const [currentToken, setCurrentToken] = useState(0);
  const [totalTokens, setTotalTokens] = useState(0);
  const [shopInfo, setShopInfo] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [socket, setSocket] = useState(null);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [waitingCount, setWaitingCount] = useState(null);
  const [ownerName, setOwnerName] = useState("");

  // Load shop data
  useEffect(() => {
    const shopDataStr = localStorage.getItem("shopData");
    const token = localStorage.getItem("token");
    if (!shopDataStr || !token) {
      navigate("/login");
      return;
    }
    try {
      const shopData = JSON.parse(shopDataStr);
      setShopInfo({
        shopId: shopData.shopId,
        businessName: shopData.businessName,
        qrCodeBase64: shopData.qrCodeBase64,
        qrCodeUrl: shopData.qrCodeUrl,
      });
      setOwnerName(shopData.ownerName || shopData.businessName || "Admin");
    } catch {
      navigate("/login");
    }
  }, [navigate]);

  // Fetch queue status
  useEffect(() => {
    if (!shopInfo?.shopId) return;
    const fetchQueueStatus = async () => {
      try {
        const response = await fetch(
          `${BACKEND_URL}/api/shops/${shopInfo.shopId}/queue`,
        );
        const data = await response.json();
        if (data.success) {
          setCurrentToken(data.data.currentToken);
          setTotalTokens(data.data.totalTokens);
          if (typeof data.data.waitingCount === "number")
            setWaitingCount(data.data.waitingCount);
        }
      } catch (error) {
        if (DEBUG) console.error("Error fetching queue status:", error);
      }
    };
    fetchQueueStatus();
  }, [shopInfo?.shopId]);

  const customersWaiting =
    typeof waitingCount === "number"
      ? waitingCount
      : Math.max(0, totalTokens - currentToken);

  const todayDate = new Date().toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });

  // Socket.IO
  useEffect(() => {
    if (!shopInfo) return;
    const socketInstance = io(BACKEND_URL, {
      transports: ["websocket", "polling"],
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    socketInstance.on("connect", () => {
      setIsConnected(true);
      if (shopInfo?.shopId) socketInstance.emit("join-shop", shopInfo.shopId);
    });
    socketInstance.on("disconnect", () => setIsConnected(false));
    socketInstance.on("connect_error", () => setIsConnected(false));
    socketInstance.on("token-updated", (data) => {
      setCurrentToken(data.currentToken);
      setTotalTokens(data.totalTokens);
      if (typeof data.waitingCount === "number")
        setWaitingCount(data.waitingCount);
    });
    socketInstance.on("customer-joined", () => {});
    socketInstance.on("queue-reset", () => {
      setCurrentToken(0);
      setTotalTokens(0);
    });

    setSocket(socketInstance);
    return () => {
      if (socketInstance) {
        if (shopInfo?.shopId)
          socketInstance.emit("leave-shop", shopInfo.shopId);
        socketInstance.disconnect();
      }
    };
  }, [shopInfo]);

  // Handlers
  const handleNextCustomer = async () => {
    if (currentToken >= totalTokens) {
      alert("No more customers in queue!");
      return;
    }
    try {
      const response = await fetch(
        `${BACKEND_URL}/api/shops/${shopInfo.shopId}/next-customer`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
          },
        },
      );
      const data = await response.json();
      if (data.success) {
        setCurrentToken(data.data.currentToken);
        setTotalTokens(data.data.totalTokens);
      } else {
        alert("Failed: " + data.message);
      }
    } catch {
      alert("Failed to move to next customer.");
    }
  };

  const handleResetQueue = async () => {
    setShowResetConfirm(false);
    try {
      const response = await fetch(
        `${BACKEND_URL}/api/shops/${shopInfo.shopId}/reset-queue`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
          },
        },
      );
      const data = await response.json();
      if (data.success) {
        setCurrentToken(0);
        setTotalTokens(0);
      } else {
        alert("Failed: " + data.message);
      }
    } catch {
      alert("Failed to reset queue.");
    }
  };

  const handleDownloadQR = () => {
    if (!shopInfo?.qrCodeBase64) return;
    const link = document.createElement("a");
    link.href = shopInfo.qrCodeBase64;
    link.download = `${shopInfo.businessName || "shop"}-QR-Code.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (!shopInfo) {
    return (
      <div className="min-h-[calc(100vh-140px)] flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
          <p className="text-gray-600 text-sm">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  const greeting = getGreeting();
  const progressPct =
    totalTokens > 0 ? Math.round((currentToken / totalTokens) * 100) : 0;

  return (
    <div className="min-h-[calc(100vh-140px)] bg-gradient-to-br from-slate-50 via-blue-50/30 to-purple-50/20 flex flex-col">
      <div className="flex-1 max-w-7xl w-full mx-auto px-3 py-3 sm:px-4 sm:py-4 lg:px-6 lg:py-5 flex flex-col">
        {/* ── Greeting Header ── */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-3 sm:mb-4"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center text-white font-bold text-lg sm:text-xl shadow-md">
              {ownerName.charAt(0).toUpperCase()}
            </div>
            <div>
              <div className="flex items-center gap-1.5 text-gray-500 text-xs sm:text-sm">
                <greeting.Icon className="w-3.5 h-3.5" />
                <span>{greeting.text}</span>
              </div>
              <h1 className="text-lg sm:text-2xl font-bold text-gray-900 leading-tight">
                Hello, {ownerName}!
              </h1>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs text-gray-500 hidden sm:block">
              {todayDate}
            </span>
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white shadow-sm border border-gray-100 text-xs">
              {isConnected ? (
                <>
                  <Wifi className="w-3.5 h-3.5 text-green-500" />
                  <span className="font-medium text-green-700">Live</span>
                  <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></div>
                </>
              ) : (
                <>
                  <WifiOff className="w-3.5 h-3.5 text-gray-400" />
                  <span className="font-medium text-gray-500">Offline</span>
                </>
              )}
            </div>
          </div>
        </motion.div>

        {/* ── Stats Row ── */}
        <div className="grid grid-cols-3 gap-2 sm:gap-4 mb-3 sm:mb-4">
          {/* Now Serving */}
          <motion.div
            initial={{ y: 10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.05 }}
            className="rounded-xl p-3 sm:p-5 shadow-sm text-white"
            style={{
              background: "linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%)",
            }}
          >
            <div className="flex items-center justify-between mb-1 sm:mb-2">
              <p className="text-[10px] sm:text-xs font-bold uppercase tracking-wider opacity-90">
                Serving
              </p>
              <CheckCircle className="w-4 h-4 sm:w-5 sm:h-5 opacity-80" />
            </div>
            <p className="text-2xl sm:text-5xl font-bold leading-none">
              {currentToken}
            </p>
          </motion.div>

          {/* Total */}
          <motion.div
            initial={{ y: 10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="rounded-xl p-3 sm:p-5 shadow-sm text-white"
            style={{
              background: "linear-gradient(135deg, #a855f7 0%, #9333ea 100%)",
            }}
          >
            <div className="flex items-center justify-between mb-1 sm:mb-2">
              <p className="text-[10px] sm:text-xs font-bold uppercase tracking-wider opacity-90">
                Total
              </p>
              <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5 opacity-80" />
            </div>
            <p className="text-2xl sm:text-5xl font-bold leading-none">
              {totalTokens}
            </p>
          </motion.div>

          {/* Waiting */}
          <motion.div
            initial={{ y: 10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.15 }}
            className="rounded-xl p-3 sm:p-5 shadow-sm text-white"
            style={{
              background: "linear-gradient(135deg, #f97316 0%, #ea580c 100%)",
            }}
          >
            <div className="flex items-center justify-between mb-1 sm:mb-2">
              <p className="text-[10px] sm:text-xs font-bold uppercase tracking-wider opacity-90">
                Waiting
              </p>
              <Users className="w-4 h-4 sm:w-5 sm:h-5 opacity-80" />
            </div>
            <p className="text-2xl sm:text-5xl font-bold leading-none">
              {customersWaiting}
            </p>
          </motion.div>
        </div>

        {/* ── Main Content: Actions + QR ── */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-3 sm:gap-4 flex-1 min-h-0">
          {/* Left: Actions (3 cols on lg) */}
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="lg:col-span-3 bg-white rounded-xl shadow-sm border border-gray-100 p-3 sm:p-5 flex flex-col"
          >
            <h2 className="text-sm sm:text-lg font-bold text-gray-900 mb-2 sm:mb-3">
              Quick Actions
            </h2>

            {/* Next Customer */}
            <button
              onClick={handleNextCustomer}
              disabled={customersWaiting === 0}
              className="btn w-full py-4 sm:py-6 text-base sm:text-xl font-bold shadow-md transition-all disabled:opacity-40 disabled:cursor-not-allowed mb-2 sm:mb-3 rounded-xl text-white flex items-center justify-center gap-2"
              style={{
                background:
                  customersWaiting > 0
                    ? "linear-gradient(135deg, #0ea5e9 0%, #6366f1 100%)"
                    : "#cbd5e1",
              }}
            >
              <Plus className="w-6 h-6 sm:w-8 sm:h-8" />
              NEXT CUSTOMER
            </button>

            {customersWaiting === 0 && (
              <div className="flex items-center gap-2 px-3 py-2 bg-amber-50 border border-amber-200 rounded-lg mb-2 sm:mb-3">
                <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0" />
                <p className="text-xs sm:text-sm text-amber-800">
                  No customers waiting in queue
                </p>
              </div>
            )}

            {/* Progress bar */}
            {totalTokens > 0 && (
              <div className="mb-2 sm:mb-3">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-medium text-gray-600">
                    Progress
                  </span>
                  <span className="text-xs text-gray-500">{progressPct}%</span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-2 sm:h-2.5 overflow-hidden">
                  <motion.div
                    className="h-full rounded-full"
                    style={{
                      background:
                        "linear-gradient(90deg, #0ea5e9 0%, #a855f7 100%)",
                    }}
                    initial={{ width: 0 }}
                    animate={{ width: `${progressPct}%` }}
                    transition={{ duration: 0.5, ease: "easeOut" }}
                  />
                </div>
                <div className="flex justify-between mt-0.5 text-[10px] sm:text-xs text-gray-400">
                  <span>{currentToken} served</span>
                  <span>{customersWaiting} waiting</span>
                </div>
              </div>
            )}

            {/* Reset */}
            <div className="mt-auto">
              {!showResetConfirm ? (
                <button
                  onClick={() => setShowResetConfirm(true)}
                  className="w-full flex items-center justify-center gap-2 py-2 sm:py-3 rounded-xl border-2 border-red-200 text-red-600 text-xs sm:text-sm font-semibold transition-colors"
                >
                  <RotateCcw className="w-4 h-4" />
                  Reset Queue
                </button>
              ) : (
                <motion.div
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="p-3 bg-red-50 border-2 border-red-200 rounded-xl"
                >
                  <p className="font-semibold text-red-900 text-xs sm:text-sm mb-1 flex items-center gap-1.5">
                    <AlertCircle className="w-4 h-4" />
                    Reset all tokens to 0?
                  </p>
                  <p className="text-[10px] sm:text-xs text-red-700 mb-2">
                    This cannot be undone.
                  </p>
                  <div className="flex gap-2">
                    <button
                      onClick={handleResetQueue}
                      className="btn flex-1 py-2 text-xs sm:text-sm rounded-lg text-white"
                      style={{ background: "#dc2626" }}
                    >
                      Yes, Reset
                    </button>
                    <button
                      onClick={() => setShowResetConfirm(false)}
                      className="btn btn-outline flex-1 py-2 text-xs sm:text-sm rounded-lg border-gray-300 text-gray-600"
                    >
                      Cancel
                    </button>
                  </div>
                </motion.div>
              )}
            </div>
          </motion.div>

          {/* Right: QR Code (2 cols on lg) */}
          <motion.div
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.25 }}
            className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-100 p-3 sm:p-5 flex flex-col"
          >
            <h2 className="text-sm sm:text-lg font-bold text-gray-900 mb-2 sm:mb-3">
              Shop QR Code
            </h2>

            <div className="bg-gradient-to-br from-gray-50 to-gray-100 p-2 sm:p-4 rounded-xl border border-gray-200 mb-2 sm:mb-3 flex-1 flex items-center justify-center">
              {shopInfo?.qrCodeBase64 ? (
                <img
                  src={shopInfo.qrCodeBase64}
                  alt="Shop QR Code"
                  className="w-full max-w-[180px] sm:max-w-[220px] h-auto rounded-lg"
                />
              ) : (
                <div className="w-32 h-32 sm:w-40 sm:h-40 flex items-center justify-center bg-gray-200 rounded-lg">
                  <QrCode className="w-12 h-12 text-gray-400" />
                </div>
              )}
            </div>

            <button
              onClick={handleDownloadQR}
              disabled={!shopInfo?.qrCodeBase64}
              className="btn w-full py-2.5 sm:py-3 text-xs sm:text-sm font-semibold rounded-xl text-white flex items-center justify-center gap-2"
              style={{
                background: "linear-gradient(135deg, #0ea5e9 0%, #a855f7 100%)",
              }}
            >
              <Download className="w-4 h-4" />
              Download QR
            </button>

            <p className="text-[10px] sm:text-xs text-gray-400 mt-1.5 text-center">
              Customers scan this to join your queue
            </p>
          </motion.div>
        </div>

        {/* ── Quick Tips (inline, no extra scroll) ── */}
        <div className="grid grid-cols-2 gap-2 sm:gap-3 mt-3 sm:mt-4">
          <div className="flex items-center gap-2 px-3 py-2 sm:py-3 bg-blue-50 border border-blue-100 rounded-xl">
            <Clock className="w-4 h-4 text-blue-500 flex-shrink-0" />
            <span className="text-[10px] sm:text-xs text-blue-800">
              ~5 min avg service time
            </span>
          </div>
          <div className="flex items-center gap-2 px-3 py-2 sm:py-3 bg-green-50 border border-green-100 rounded-xl">
            <Users className="w-4 h-4 text-green-500 flex-shrink-0" />
            <span className="text-[10px] sm:text-xs text-green-800">
              Real-time customer updates
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ShopAdmin;
