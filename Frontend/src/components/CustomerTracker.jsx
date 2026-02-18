import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { io } from "socket.io-client";
import {
  QrCode,
  Clock,
  Users,
  CheckCircle,
  Wifi,
  WifiOff,
  Hash,
} from "lucide-react";

const DEFAULT_BACKEND_PORT = import.meta.env.VITE_BACKEND_PORT || "5000";
const FALLBACK_BACKEND_URL =
  typeof window !== "undefined"
    ? `${window.location.protocol}//${window.location.hostname}:${DEFAULT_BACKEND_PORT}`
    : "http://localhost:5000";

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || FALLBACK_BACKEND_URL;
const DEBUG = import.meta.env.VITE_DEBUG_LOGS === "true";

const CustomerTracker = () => {
  const { shopId } = useParams();

  // State management
  const [currentToken, setCurrentToken] = useState(0);
  const [totalTokens, setTotalTokens] = useState(0);
  const [myToken, setMyToken] = useState(null);
  const [shopName, setShopName] = useState("Shop");
  const [isConnected, setIsConnected] = useState(false);
  const [socket, setSocket] = useState(null);
  const [waitingCount, setWaitingCount] = useState(null);

  const tokenStorageKey = shopId ? `token_${shopId}` : null;
  const resetStorageKey = shopId ? `queueReset_${shopId}` : null;

  const clearMyToken = () => {
    setMyToken(null);
    if (tokenStorageKey) localStorage.removeItem(tokenStorageKey);
  };

  const handleCancelMyToken = async () => {
    const tokenToCancel = myToken;
    clearMyToken();

    if (!shopId || !tokenToCancel) return;

    try {
      await fetch(`${BACKEND_URL}/api/shops/${shopId}/cancel-token`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tokenNumber: tokenToCancel }),
      });
    } catch {
      // Best-effort: even if request fails, the user token is cleared locally.
    }
  };

  const handleReplaceToken = async () => {
    // Replace token for this browser/profile by cancelling the existing one first.
    await handleCancelMyToken();
    await handleJoinQueue();
  };

  // Calculate waiting metrics
  const tokensAhead = myToken ? Math.max(0, myToken - currentToken) : 0;
  const estimatedWaitTime = tokensAhead * 5; // 5 minutes per token

  // Fetch shop info and initial queue status
  useEffect(() => {
    if (!shopId) return;

    const fetchShopAndQueue = async () => {
      try {
        // Fetch shop details
        const shopResponse = await fetch(`${BACKEND_URL}/api/shops/${shopId}`);
        const shopData = await shopResponse.json();

        if (shopData.success) {
          setShopName(shopData.data.businessName);
        }

        // Fetch current queue status
        const queueResponse = await fetch(
          `${BACKEND_URL}/api/shops/${shopId}/queue`,
        );
        const queueData = await queueResponse.json();

        if (queueData.success) {
          // If admin reset the queue, invalidate any stored customer token.
          const serverReset = queueData.data.lastResetDate
            ? new Date(queueData.data.lastResetDate).getTime().toString()
            : null;

          if (serverReset && resetStorageKey) {
            const storedReset = localStorage.getItem(resetStorageKey);
            if (storedReset && storedReset !== serverReset) {
              clearMyToken();
            }
            localStorage.setItem(resetStorageKey, serverReset);
          }

          setCurrentToken(queueData.data.currentToken);
          setTotalTokens(queueData.data.totalTokens);
          if (typeof queueData.data.waitingCount === "number") {
            setWaitingCount(queueData.data.waitingCount);
          }
        }
      } catch (error) {
        if (DEBUG) console.error("Error fetching shop/queue data:", error);
      }
    };

    fetchShopAndQueue();
  }, [shopId]);

  // Initialize Socket.IO connection
  useEffect(() => {
    if (!shopId) return;

    if (DEBUG) console.log("Connecting to Socket.IO server:", BACKEND_URL);

    const socketInstance = io(BACKEND_URL, {
      transports: ["websocket", "polling"],
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    // Connection event handlers
    socketInstance.on("connect", () => {
      if (DEBUG) console.log("✅ Connected to Socket.IO server");
      setIsConnected(true);

      // Join shop room
      socketInstance.emit("join-shop", shopId);
      if (DEBUG) console.log(`🏪 Joining shop room: ${shopId}`);
    });

    socketInstance.on("disconnect", () => {
      if (DEBUG) console.log("❌ Disconnected from Socket.IO server");
      setIsConnected(false);
    });

    socketInstance.on("connect_error", (error) => {
      if (DEBUG) console.error("⚠️ Connection error:", error);
      setIsConnected(false);
    });

    // Shop room event handlers
    socketInstance.on("joined-shop", (data) => {
      if (DEBUG) console.log("✅ Successfully joined shop:", data);
    });

    // Real-time token updates
    socketInstance.on("token-updated", (data) => {
      if (DEBUG) console.log("📢 Token updated:", data);
      setCurrentToken(data.currentToken);
      setTotalTokens(data.totalTokens);
      if (typeof data.waitingCount === "number") {
        setWaitingCount(data.waitingCount);
      }
    });

    // Customer joined event
    socketInstance.on("customer-joined", (data) => {
      if (DEBUG) console.log("👤 New customer joined:", data);
      // Do not mutate totals here; token-updated is the source of truth.
    });

    // Queue reset event
    socketInstance.on("queue-reset", (data) => {
      if (DEBUG) console.log("🔄 Queue reset:", data);
      setCurrentToken(0);
      setTotalTokens(0);
      clearMyToken();
      if (resetStorageKey) localStorage.removeItem(resetStorageKey);
    });

    // Error handling
    socketInstance.on("error", (error) => {
      if (DEBUG) console.error("⚠️ Socket error:", error);
    });

    setSocket(socketInstance);

    // Cleanup on unmount
    return () => {
      if (DEBUG) console.log("🔌 Disconnecting socket");
      if (socketInstance) {
        socketInstance.emit("leave-shop", shopId);
        socketInstance.disconnect();
      }
    };
  }, [shopId]);

  // Check localStorage for existing token
  useEffect(() => {
    if (!tokenStorageKey) return;
    const storedToken = localStorage.getItem(tokenStorageKey);
    if (storedToken) {
      setMyToken(parseInt(storedToken));
    }
  }, [shopId]);

  // If my token has already been served, clear it so user can generate a new one.
  useEffect(() => {
    if (!myToken) return;
    if (currentToken > myToken) {
      clearMyToken();
    }
  }, [currentToken, myToken]);

  // Join queue handler
  const handleJoinQueue = async () => {
    try {
      const response = await fetch(
        `${BACKEND_URL}/api/shops/${shopId}/join-queue`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ name: "Customer" }),
        },
      );

      const data = await response.json();

      if (data.success) {
        const newToken = data.data.tokenNumber;
        setMyToken(newToken);
        setTotalTokens(data.data.totalTokens);
        if (typeof data.data.waitingCount === "number") {
          setWaitingCount(data.data.waitingCount);
        }
        if (tokenStorageKey) {
          localStorage.setItem(tokenStorageKey, newToken.toString());
        }
        if (resetStorageKey && data.data.lastResetDate) {
          localStorage.setItem(
            resetStorageKey,
            new Date(data.data.lastResetDate).getTime().toString(),
          );
        }
        if (DEBUG)
          console.log("✅ Successfully joined queue with token:", newToken);
      } else {
        alert("Failed to join queue: " + data.message);
      }
    } catch (error) {
      if (DEBUG) console.error("Error joining queue:", error);
      alert("Failed to join queue. Please try again.");
    }
  };

  return (
    <div className="min-h-[calc(100vh-200px)] bg-gradient-to-br from-gray-50 to-gray-100 py-6 px-4 md:py-12">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-6 md:mb-8"
        >
          <div className="flex items-center justify-center gap-3 mb-4">
            <QrCode className="w-10 h-10 md:w-12 md:h-12 text-primary-600" />
            <h1 className="text-2xl md:text-4xl font-bold text-gray-900">
              {shopName}
            </h1>
          </div>
          <p className="text-gray-600 text-sm md:text-base">
            Live Queue Status
          </p>

          {/* Connection Status */}
          <div className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white shadow-sm">
            {isConnected ? (
              <>
                <Wifi className="w-4 h-4 text-green-500" />
                <span className="text-xs md:text-sm font-medium text-green-700">
                  Connected
                </span>
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              </>
            ) : (
              <>
                <WifiOff className="w-4 h-4 text-gray-400" />
                <span className="text-xs md:text-sm font-medium text-gray-600">
                  Connecting...
                </span>
              </>
            )}
          </div>
        </motion.div>

        {/* Current Token - Large Display */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="card bg-gradient-to-br from-primary-500 via-primary-600 to-secondary-600 text-white mb-6 overflow-hidden relative"
        >
          {/* Background Pattern */}
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-0 left-0 w-40 h-40 bg-white rounded-full -translate-x-1/2 -translate-y-1/2"></div>
            <div className="absolute bottom-0 right-0 w-60 h-60 bg-white rounded-full translate-x-1/3 translate-y-1/3"></div>
          </div>

          <div className="relative z-10 text-center py-6 md:py-10">
            <p className="text-white text-sm md:text-base mb-2 md:mb-4 font-bold uppercase tracking-wide opacity-95">
              Now Serving
            </p>

            <AnimatePresence mode="wait">
              <motion.div
                key={currentToken}
                initial={{ scale: 0.8, opacity: 0, y: 20 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 1.2, opacity: 0, y: -20 }}
                transition={{
                  type: "spring",
                  stiffness: 300,
                  damping: 20,
                }}
                className="text-7xl md:text-9xl font-bold mb-4 md:mb-6 tracking-tight text-white"
              >
                {currentToken}
              </motion.div>
            </AnimatePresence>

            <div className="flex items-center justify-center gap-2 text-white text-xs md:text-sm opacity-90">
              <Users className="w-4 h-4 md:w-5 md:h-5" />
              <span className="font-medium">
                {totalTokens} total tokens issued
              </span>
            </div>
          </div>
        </motion.div>

        {/* User's Token Section */}
        {myToken ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 mb-6"
          >
            {/* Your Token */}
            <div className="card bg-white border-2 border-primary-200">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <p className="text-gray-600 text-xs md:text-sm font-medium mb-1">
                    Your Token Number
                  </p>
                  <motion.p
                    className="text-4xl md:text-5xl font-bold text-primary-600"
                    animate={{ scale: [1, 1.05, 1] }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      repeatDelay: 3,
                    }}
                  >
                    {myToken}
                  </motion.p>
                </div>
                <div className="p-3 bg-primary-100 rounded-xl">
                  <Hash className="w-6 h-6 md:w-7 md:h-7 text-primary-600" />
                </div>
              </div>

              {tokensAhead === 0 ? (
                <div className="flex items-center gap-2 px-3 py-2 bg-green-100 text-green-700 rounded-lg">
                  <CheckCircle className="w-4 h-4" />
                  <span className="text-xs md:text-sm font-medium">
                    It's your turn!
                  </span>
                </div>
              ) : (
                <div className="flex items-center gap-2 text-gray-600 text-xs md:text-sm">
                  <Users className="w-4 h-4" />
                  <span>
                    {tokensAhead} {tokensAhead === 1 ? "person" : "people"}{" "}
                    ahead
                  </span>
                </div>
              )}
            </div>

            {/* Estimated Wait Time */}
            <div className="card bg-white border-2 border-accent-200">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <p className="text-gray-600 text-xs md:text-sm font-medium mb-1">
                    Estimated Wait
                  </p>
                  <motion.p
                    className="text-4xl md:text-5xl font-bold text-accent-600"
                    key={estimatedWaitTime}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.3 }}
                  >
                    {estimatedWaitTime}
                    <span className="text-lg md:text-xl ml-1">min</span>
                  </motion.p>
                </div>
                <div className="p-3 bg-accent-100 rounded-xl">
                  <Clock className="w-6 h-6 md:w-7 md:h-7 text-accent-600" />
                </div>
              </div>

              <div className="text-xs md:text-sm text-gray-600">
                ~{Math.floor(estimatedWaitTime / 60)}h {estimatedWaitTime % 60}m
              </div>
            </div>
          </motion.div>
        ) : (
          /* Join Queue Button */
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="card bg-white text-center mb-6"
          >
            <h3 className="text-lg md:text-xl font-semibold mb-3">
              Join the Queue
            </h3>
            <p className="text-gray-600 text-sm md:text-base mb-6">
              Get your token number and receive real-time updates
            </p>
            <button
              onClick={handleJoinQueue}
              className="btn btn-primary w-full md:w-auto px-8 py-3 text-base md:text-lg"
            >
              <Users className="w-5 h-5" />
              Get Token
            </button>
          </motion.div>
        )}

        {myToken && (
          <div className="text-center mb-8">
            <p className="text-xs md:text-sm text-gray-600 mb-3">
              A token is already saved in this browser/profile, so we hide the
              “Get Token” card to prevent duplicates. If you’re testing with
              multiple Gmail accounts in the same browser, they still share the
              same saved token — use Incognito or a different browser/profile.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                onClick={handleCancelMyToken}
                className="btn btn-outline px-6 py-2 text-sm"
                type="button"
              >
                Clear Token
              </button>
              <button
                onClick={handleReplaceToken}
                className="btn btn-primary px-6 py-2 text-sm"
                type="button"
              >
                Get New Token
              </button>
            </div>
          </div>
        )}

        {/* Info Cards */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="grid grid-cols-1 md:grid-cols-2 gap-4"
        >
          {/* Status Card */}
          <div className="card bg-blue-50 border border-blue-200">
            <div className="flex items-start gap-3">
              <div className="p-2 bg-blue-100 rounded-lg flex-shrink-0">
                <Wifi className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <h4 className="font-semibold text-blue-900 text-sm md:text-base mb-1">
                  Real-Time Updates
                </h4>
                <p className="text-xs md:text-sm text-blue-800">
                  This page updates automatically as the queue progresses. No
                  need to refresh!
                </p>
              </div>
            </div>
          </div>

          {/* Tip Card */}
          <div className="card bg-green-50 border border-green-200">
            <div className="flex items-start gap-3">
              <div className="p-2 bg-green-100 rounded-lg flex-shrink-0">
                <CheckCircle className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <h4 className="font-semibold text-green-900 text-sm md:text-base mb-1">
                  Stay Informed
                </h4>
                <p className="text-xs md:text-sm text-green-800">
                  Keep this page open or bookmark it to check your queue status
                  anytime.
                </p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Queue Progress Bar (if user has token) */}
        {myToken && tokensAhead > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="card bg-white mt-6"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm md:text-base font-medium text-gray-700">
                Queue Progress
              </span>
              <span className="text-xs md:text-sm text-gray-600">
                {Math.round((currentToken / myToken) * 100)}%
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3 md:h-4 overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-primary-500 to-secondary-500 rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${(currentToken / myToken) * 100}%` }}
                transition={{ duration: 0.5, ease: "easeOut" }}
              />
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default CustomerTracker;
