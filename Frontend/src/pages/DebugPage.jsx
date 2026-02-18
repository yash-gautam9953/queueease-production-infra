import { useState, useEffect } from "react";
import { AlertCircle, CheckCircle, XCircle } from "lucide-react";

const DebugPage = () => {
  const [backendStatus, setBackendStatus] = useState("checking");
  const [shopData, setShopData] = useState(null);
  const [token, setToken] = useState(null);

  useEffect(() => {
    // Check localStorage
    const shopDataStr = localStorage.getItem("shopData");
    const tokenStr = localStorage.getItem("token");

    setToken(tokenStr);
    if (shopDataStr) {
      try {
        setShopData(JSON.parse(shopDataStr));
      } catch (e) {
        setShopData({ error: "Failed to parse shop data" });
      }
    }

    // Check backend connection
    const checkBackend = async () => {
      try {
        const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/`);
        if (response.ok) {
          setBackendStatus("connected");
        } else {
          setBackendStatus("error");
        }
      } catch (err) {
        setBackendStatus("error");
        console.error("Backend connection error:", err);
      }
    };

    checkBackend();
  }, []);

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Debug Information</h1>

        {/* Backend Status */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Backend Connection</h2>
          <div className="flex items-center gap-3">
            {backendStatus === "checking" && (
              <>
                <AlertCircle className="w-6 h-6 text-yellow-500" />
                <span>Checking connection...</span>
              </>
            )}
            {backendStatus === "connected" && (
              <>
                <CheckCircle className="w-6 h-6 text-green-500" />
                <span className="text-green-700">Backend is running!</span>
              </>
            )}
            {backendStatus === "error" && (
              <>
                <XCircle className="w-6 h-6 text-red-500" />
                <span className="text-red-700">
                  Cannot connect to backend at{" "}
                  {import.meta.env.VITE_BACKEND_URL}
                </span>
              </>
            )}
          </div>
          <div className="mt-4 text-sm text-gray-600">
            <p>Backend URL: {import.meta.env.VITE_BACKEND_URL || "Not set"}</p>
          </div>
        </div>

        {/* LocalStorage Data */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">localStorage Data</h2>

          <div className="mb-4">
            <h3 className="font-semibold mb-2">Token:</h3>
            <div className="bg-gray-50 p-3 rounded border overflow-auto">
              {token ? (
                <code className="text-xs break-all">{token}</code>
              ) : (
                <span className="text-gray-400">No token found</span>
              )}
            </div>
          </div>

          <div>
            <h3 className="font-semibold mb-2">Shop Data:</h3>
            <div className="bg-gray-50 p-3 rounded border overflow-auto">
              {shopData ? (
                <pre className="text-xs">
                  {JSON.stringify(shopData, null, 2)}
                </pre>
              ) : (
                <span className="text-gray-400">No shop data found</span>
              )}
            </div>
          </div>

          <button
            onClick={() => {
              localStorage.clear();
              window.location.reload();
            }}
            className="mt-4 px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
          >
            Clear All Data & Reload
          </button>
        </div>

        {/* Browser Console */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4">Next Steps</h2>
          <ol className="list-decimal list-inside space-y-2 text-gray-700">
            <li>Press F12 to open Browser Developer Tools</li>
            <li>Go to the "Console" tab</li>
            <li>Look for any error messages (red text)</li>
            <li>Try registering again and watch for errors</li>
            <li>Check the "Network" tab to see API requests</li>
          </ol>
        </div>
      </div>
    </div>
  );
};

export default DebugPage;
