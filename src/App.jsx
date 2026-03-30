import { useState, useEffect } from "react";
import { Pie, Doughnut, Bar } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title } from "chart.js";

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title);

export default function App() {
  const [page, setPage] = useState("auth");
  const [users, setUsers] = useState({});
  const [currentUser, setCurrentUser] = useState(null);
  const [view, setView] = useState("dashboard");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [apiName, setApiName] = useState("");
  const [dataInput, setDataInput] = useState("");
  const [apiSector, setApiSector] = useState("");

  const [apis, setApis] = useState([]);
  const [responses, setResponses] = useState({});
  const [expandedConsole, setExpandedConsole] = useState(null);
  const [openMenu, setOpenMenu] = useState(null);
  const [callHistory, setCallHistory] = useState({});
  const [showPurposeModal, setShowPurposeModal] = useState(false);
  const [selectedApiForCall, setSelectedApiForCall] = useState(null);
  const [selectedPurpose, setSelectedPurpose] = useState("");
  const [userLocation, setUserLocation] = useState(null);
  const [deviceInfo, setDeviceInfo] = useState(null);
  const [securityAlerts, setSecurityAlerts] = useState([]);

  const COST_PER_HOUR = 1; // ₹1 per hour of API usage
  const SECTORS = ["Finance", "Healthcare", "E-Commerce", "Education", "Social Media", "Analytics", "Other"];
  const API_PURPOSES = [
    "Data Retrieval",
    "User Authentication",
    "Payment Processing",
    "Reporting & Analytics",
    "Testing",
    "Integration",
    "Backup & Recovery",
    "Migration",
    "Third-party API",
    "Mobile App",
    "Web App",
    "Other"
  ];

  // ================== LOAD DATA ==================
  useEffect(() => {
    let savedUsers = {};
    let session = null;

    try {
      savedUsers = JSON.parse(localStorage.getItem("users")) || {};
      session = localStorage.getItem("session");
    } catch (err) {
      console.error("Error loading users:", err);
    }

    setUsers(savedUsers);

    if (session) {
      setCurrentUser(session);
      setPage("app");

      let savedApis = [];
      try {
        savedApis = JSON.parse(localStorage.getItem(`apis_${session}`)) || [];
        // Ensure all APIs have required properties and restore createdAt
        savedApis = savedApis.map(api => ({
          ...api,
          name: api.name || "Unnamed API",
          sector: api.sector || "Other",
          createdAt: api.createdAt || new Date().toISOString() // Fallback for old APIs
        }));
      } catch (err) {
        console.error("Error loading APIs:", err);
      }

      setApis(savedApis);

      // Load call history
      try {
        const savedHistory = JSON.parse(localStorage.getItem(`history_${session}`)) || {};
        setCallHistory(savedHistory);
      } catch (err) {
        console.error("Error loading call history:", err);
      }

      console.log("✅ Session restored:", { 
        user: session, 
        apisCount: savedApis.length, 
        historyRecords: Object.keys(savedHistory).length 
      });
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("users", JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem(`apis_${currentUser}`, JSON.stringify(apis));
    }
  }, [apis, currentUser]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem(`history_${currentUser}`, JSON.stringify(callHistory));
    }
  }, [callHistory, currentUser]);

  // ================== LOCATION & DEVICE TRACKING ==================
  const getLocationName = async (latitude, longitude) => {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
      );
      const data = await response.json();
      const address = data.address || {};
      
      const city = address.city || address.town || address.village || "Unknown City";
      const country = address.country || "Unknown Country";
      
      return `${city}, ${country}`;
    } catch (err) {
      console.warn("Error getting location name:", err);
      return "Location Unknown";
    }
  };

  const getLocationAndDevice = async () => {
    return new Promise((resolve) => {
      // Get location from browser geolocation API
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          async (position) => {
            const { latitude, longitude, accuracy } = position.coords;

            // Get location name from coordinates
            const locationName = await getLocationName(latitude, longitude);

            // Parse User-Agent for device info
            const ua = navigator.userAgent;
            let device = "Unknown";
            let browser = "Unknown";
            let os = "Unknown";

            // Detect OS
            if (ua.includes("Windows")) os = "Windows";
            else if (ua.includes("Mac")) os = "macOS";
            else if (ua.includes("Linux")) os = "Linux";
            else if (ua.includes("Android")) os = "Android";
            else if (ua.includes("iPhone") || ua.includes("iPad")) os = "iOS";

            // Detect Device Type
            if (ua.includes("Mobile") || ua.includes("Android")) device = "Mobile";
            else if (ua.includes("Tablet") || ua.includes("iPad")) device = "Tablet";
            else device = "Desktop";

            // Detect Browser
            if (ua.includes("Chrome")) browser = "Chrome";
            else if (ua.includes("Safari")) browser = "Safari";
            else if (ua.includes("Firefox")) browser = "Firefox";
            else if (ua.includes("Edge")) browser = "Edge";

            const deviceData = {
              latitude: latitude.toFixed(4),
              longitude: longitude.toFixed(4),
              accuracy: accuracy.toFixed(0),
              device,
              browser,
              os,
              timestamp: new Date().toLocaleString()
            };

            setUserLocation({
              latitude: latitude.toFixed(4),
              longitude: longitude.toFixed(4),
              accuracy: accuracy.toFixed(0),
              locationName: locationName
            });

            setDeviceInfo(deviceData);
            resolve(deviceData);
          },
          (error) => {
            // If user denies permission, use fallback
            console.warn("Geolocation permission denied or unavailable:", error);
            
            const ua = navigator.userAgent;
            let device = navigator.userAgent.includes("Mobile") ? "Mobile" : "Desktop";
            let browser = "Unknown";
            let os = "Unknown";

            if (ua.includes("Windows")) os = "Windows";
            else if (ua.includes("Mac")) os = "macOS";
            else if (ua.includes("Linux")) os = "Linux";

            if (ua.includes("Chrome")) browser = "Chrome";
            else if (ua.includes("Safari")) browser = "Safari";
            else if (ua.includes("Firefox")) browser = "Firefox";
            else if (ua.includes("Edge")) browser = "Edge";

            const fallbackData = {
              latitude: "Unknown",
              longitude: "Unknown",
              accuracy: "N/A",
              device,
              browser,
              os,
              timestamp: new Date().toLocaleString()
            };

            setUserLocation({
              latitude: "Permission denied",
              longitude: "Permission denied",
              accuracy: "N/A",
              locationName: "Permission denied"
            });

            setDeviceInfo(fallbackData);
            resolve(fallbackData);
          }
        );
      } else {
        // Geolocation not supported
        const ua = navigator.userAgent;
        const fallbackData = {
          latitude: "Not supported",
          longitude: "Not supported",
          accuracy: "N/A",
          device: navigator.userAgent.includes("Mobile") ? "Mobile" : "Desktop",
          browser: "Unknown",
          os: "Unknown",
          timestamp: new Date().toLocaleString()
        };

        setUserLocation({
          latitude: "Not supported",
          longitude: "Not supported",
          accuracy: "N/A",
          locationName: "Not supported"
        });

        setDeviceInfo(fallbackData);
        resolve(fallbackData);
      }
    });
  };

  const checkSecurityAnomalies = (currentLocation) => {
    if (!callHistory[selectedApiForCall?.id] || callHistory[selectedApiForCall?.id].length === 0) {
      return [];
    }

    const alerts = [];
    const previousCalls = callHistory[selectedApiForCall.id];
    const lastCall = previousCalls[previousCalls.length - 1];

    if (lastCall.location?.country && lastCall.location.country !== currentLocation.country) {
      alerts.push({
        type: "Location Change",
        message: `API called from different country: ${lastCall.location.country} → ${currentLocation.country}`,
        severity: "warning"
      });
    }

    if (lastCall.device?.browser && lastCall.device.browser !== deviceInfo.browser) {
      alerts.push({
        type: "Device Change",
        message: `API called from different browser: ${lastCall.device.browser} → ${deviceInfo.browser}`,
        severity: "info"
      });
    }

    return alerts;
  };

  // ================== AUTH ==================
  const signup = () => {
    if (!email.trim() || !password.trim()) {
      return alert("Fill all fields");
    }
    if (users[email]) {
      return alert("User exists");
    }

    setUsers({ ...users, [email]: password });
    alert("Signup successful! Login with your credentials.");
    setEmail("");
    setPassword("");
  };

  const login = () => {
    if (!users[email] || users[email] !== password) {
      return alert("Invalid login");
    }

    setCurrentUser(email);
    localStorage.setItem("session", email);

    let savedApis = [];
    try {
      savedApis = JSON.parse(localStorage.getItem(`apis_${email}`)) || [];
      savedApis = savedApis.map(api => ({
        ...api,
        name: api.name || "Unnamed API",
        sector: api.sector || "Other",
        createdAt: api.createdAt || new Date().toISOString()
      }));
    } catch (err) {
      console.error("Error loading APIs:", err);
    }

    setApis(savedApis);
    
    // Load call history
    try {
      const savedHistory = JSON.parse(localStorage.getItem(`history_${email}`)) || {};
      setCallHistory(savedHistory);
    } catch (err) {
      console.error("Error loading call history:", err);
    }
    
    setPage("app");
    console.log("✅ Login successful! Session restored with", savedApis.length, "APIs");
  };

  const logout = () => {
    const confirmLogout = window.confirm("Are you sure you want to logout?");
    if (confirmLogout) {
      // Clear only session, keep APIs and history data
      setCurrentUser(null);
      localStorage.removeItem("session");
      setPage("auth");
      setEmail("");
      setPassword("");
      setOpenMenu(null);
      // Note: APIs and callHistory stay in localStorage, can be restored on next login
      console.log("✅ Logged out successfully. Your data is saved.");
    }
  };

  // ================== API OPERATIONS ==================
  const createAPI = () => {
    if (!apiName.trim()) {
      return alert("API Name is required");
    }
    if (!dataInput.trim()) {
      return alert("Enter API data");
    }
    if (!apiSector) {
      return alert("Please select a sector for the API");
    }

    const newAPI = {
      id: Date.now(),
      name: apiName.trim(),
      key: "api_" + Math.random().toString(36).substring(2, 10),
      data: dataInput.trim(),
      sector: apiSector,
      usage: 0,
      active: true,
      lastCalled: null,
      createdAt: new Date(),
    };

    setApis((prev) => [...prev, newAPI]);
    setApiName("");
    setDataInput("");
    setApiSector("");
    setResponses((prev) => ({
      ...prev,
      [newAPI.id]: "✅ API created successfully!"
    }));
    setExpandedConsole(newAPI.id);
  };

  const detectAPIPurpose = (api) => {
    // Analyze API sector and content to auto-detect purpose
    const sector = api.sector || "Other";
    const dataLower = (api.data || "").toLowerCase();
    
    let detectedPurpose = "";
    
    // Purpose mapping based on sector and data content
    if (sector === "Finance") {
      if (dataLower.includes("report") || dataLower.includes("summary")) {
        detectedPurpose = "Finance - Reporting & Analysis";
      } else if (dataLower.includes("transaction")) {
        detectedPurpose = "Finance - Payment Processing";
      } else {
        detectedPurpose = "Finance - Data Analysis";
      }
    } else if (sector === "Education") {
      if (dataLower.includes("quiz") || dataLower.includes("test")) {
        detectedPurpose = "Education - Assessment";
      } else if (dataLower.includes("student") || dataLower.includes("course")) {
        detectedPurpose = "Education - Learning Resource";
      } else {
        detectedPurpose = "Education - Data Study";
      }
    } else if (sector === "Healthcare") {
      if (dataLower.includes("patient")) {
        detectedPurpose = "Healthcare - Patient Data";
      } else {
        detectedPurpose = "Healthcare - Medical Research";
      }
    } else if (sector === "E-Commerce") {
      if (dataLower.includes("product") || dataLower.includes("inventory")) {
        detectedPurpose = "E-Commerce - Product Management";
      } else if (dataLower.includes("order")) {
        detectedPurpose = "E-Commerce - Order Processing";
      } else {
        detectedPurpose = "E-Commerce - Sales Data";
      }
    } else if (sector === "Analytics") {
      detectedPurpose = "Analytics - Reporting & Analytics";
    } else if (sector === "Social Media") {
      detectedPurpose = "Social Media - User Engagement";
    } else {
      detectedPurpose = "General - Data Processing";
    }
    
    return detectedPurpose;
  };

  const initiateAPICall = async (api) => {
    const deviceData = await getLocationAndDevice();
    // Auto-detect purpose based on API sector and data content
    const detectedPurpose = detectAPIPurpose(api);
    const purpose = `${detectedPurpose} | User: ${currentUser} | Device: ${deviceData.os}/${deviceData.browser}`;
    callAPI(api, purpose);
  };

  const callAPI = (api, purpose) => {
    if (!api.active) {
      setResponses((prev) => ({
        ...prev,
        [api.id]: "❌ Error: API key revoked"
      }));
      setExpandedConsole(api.id);
      return;
    }

    const newUsage = api.usage + 1;
    const hourlyUsage = calculateHourlyUsage(api.createdAt);

    const result = {
      success: true,
      apiName: api.name,
      apiSector: api.sector,
      purpose: purpose || "Not Specified",
      apiKey: api.key,
      data: api.data,
      apiCallCount: newUsage,
      hoursUsed: hourlyUsage,
      totalCost: `₹${(hourlyUsage * COST_PER_HOUR).toFixed(2)}`,
      costPerHour: `₹${COST_PER_HOUR}/hr`,
      timestamp: new Date().toLocaleString(),
    };

    setResponses((prev) => ({
      ...prev,
      [api.id]: JSON.stringify(result, null, 2)
    }));
    setExpandedConsole(api.id);

    // Check for security anomalies
    if (selectedApiForCall) {
      const anomalies = checkSecurityAnomalies(userLocation);
      if (anomalies.length > 0) {
        setSecurityAlerts((prev) => [...prev, ...anomalies]);
      }
    }

    // Track call history with purpose, location, and device
    setCallHistory((prev) => ({
      ...prev,
      [api.id]: [
        ...(prev[api.id] || []),
        {
          purpose: purpose || "Not Specified",
          timestamp: new Date().toLocaleString(),
          callNumber: newUsage,
          location: userLocation,
          device: deviceInfo
        }
      ]
    }));

    setApis((prev) =>
      prev.map((a) =>
        a.id === api.id
          ? {
              ...a,
              usage: newUsage,
              lastCalled: new Date().toLocaleTimeString(),
            }
          : a
      )
    );
  };

  const revokeAPI = (id) => {
    setApis((prev) =>
      prev.map((a) =>
        a.id === id ? { ...a, active: !a.active } : a
      )
    );
  };

  const deleteAPI = (id) => {
    setApis((prev) => prev.filter((a) => a.id !== id));
    setResponses((prev) => {
      const newResponses = { ...prev };
      delete newResponses[id];
      return newResponses;
    });
    if (expandedConsole === id) {
      setExpandedConsole(null);
    }
  };

  const copyKey = (key) => {
    navigator.clipboard.writeText(key);
    alert("✅ API key copied to clipboard!");
  };

  const totalUsage = apis.reduce((s, a) => s + a.usage, 0);
  
  const calculateHourlyUsage = (createdAt) => {
    if (!createdAt) return 0;
    const now = new Date();
    const created = new Date(createdAt);
    const hoursElapsed = (now - created) / (1000 * 60 * 60);
    return Math.max(1, Math.ceil(hoursElapsed));
  };
  
  const totalCost = apis.reduce((sum, api) => {
    const hours = calculateHourlyUsage(api.createdAt);
    return sum + (hours * COST_PER_HOUR);
  }, 0);

  // ================== AUTH PAGE ==================
  if (page === "auth") {
    return (
      <div style={styles.authWrap}>
        <div style={styles.authBox}>
          <h1 style={styles.highlight}>API Dashboard</h1>
          <p style={{ color: "#ccc", marginBottom: "20px" }}>Login or Create Account</p>

          <input
            placeholder="Email Address"
            value={email}
            style={styles.authInput}
            onChange={(e) => setEmail(e.target.value)}
          />

          <input
            placeholder="Password"
            type="password"
            value={password}
            style={styles.authInput}
            onChange={(e) => setPassword(e.target.value)}
          />

          <button style={styles.mainBtn} onClick={login}>
            Login
          </button>

          <button style={styles.altBtn} onClick={signup}>
            Create Account
          </button>
        </div>
      </div>
    );
  }

  // ================== MAIN DASHBOARD ==================
  return (
    <div style={styles.app}>
      {/* SIDEBAR */}
      <div style={styles.sidebar}>
        <div style={{ fontSize: "18px", fontWeight: "bold", marginBottom: "20px", color: "#2563eb" }}>
          API Manager
        </div>
        <div 
          style={{...styles.navItem, background: view === "dashboard" ? "#2563eb" : "#111"}} 
          onClick={() => setView("dashboard")}
        >
          Dashboard
        </div>
        <div 
          style={{...styles.navItem, background: view === "apis" ? "#2563eb" : "#111"}} 
          onClick={() => setView("apis")}
        >
          APIs
        </div>
        <div style={styles.navItem} onClick={logout}>
          Logout
        </div>
      </div>

      {/* MAIN CONTENT */}
      <div style={styles.main}>
        <div style={styles.header}>
          <h2 style={styles.highlight}>{view.toUpperCase()}</h2>
          <span style={{ color: "#666" }}>User: {currentUser}</span>
        </div>

        {/* DASHBOARD VIEW */}
        {view === "dashboard" && (
          <div>
            <div style={styles.grid}>
              <div style={styles.box}>
                <h3 style={{ margin: "0 0 10px 0" }}>{apis.length}</h3>
                <p>Total APIs Created</p>
              </div>
              <div style={styles.box}>
                <h3 style={{ margin: "0 0 10px 0" }}>{totalUsage}</h3>
                <p>Total API Calls</p>
              </div>
              <div style={styles.box}>
                <h3 style={{ margin: "0 0 10px 0" }}>₹{totalCost.toFixed(2)}</h3>
                <p>Total Cost</p>
              </div>
            </div>

            {apis.length > 0 && (
              <div style={styles.analyticsContainer}>
                <div style={styles.analyticsGrid}>
                  {/* MOST USED APIs */}
                  <div style={styles.chartBox}>
                    <h3>📊 API Usage Ranking</h3>
                    <div style={styles.usageList}>
                      {apis
                        .sort((a, b) => b.usage - a.usage)
                        .map((api, index) => (
                          <div key={api.id} style={styles.usageItem}>
                            <div style={styles.usageRank}>
                              {index === 0 && "🥇"}
                              {index === 1 && "🥈"}
                              {index === 2 && "🥉"}
                              {index > 2 && `#${index + 1}`}
                            </div>
                            <div style={styles.usageDetails}>
                              <div style={styles.apiNameLabel}>{api.name}</div>
                              <div style={styles.usageBar}>
                                <div
                                  style={{
                                    width: `${totalUsage > 0 ? (api.usage / totalUsage) * 100 : 0}%`,
                                    background: `hsl(${index * 40}, 70%, 50%)`,
                                    height: "20px",
                                    borderRadius: "4px",
                                    transition: "width 0.3s"
                                  }}
                                />
                              </div>
                            </div>
                            <div style={styles.usageCount}>₹{calculateHourlyUsage(api.createdAt) * COST_PER_HOUR}</div>
                          </div>
                        ))}
                    </div>
                  </div>

                  {/* API STATUS BREAKDOWN */}
                  <div style={styles.chartBox}>
                    <h3>🔄 API Status Overview</h3>
                    <div style={styles.statusGrid}>
                      {(() => {
                        const active = apis.filter(a => a.active).length;
                        const revoked = apis.filter(a => !a.active).length;
                        return (
                          <>
                            <div style={styles.statusCard}>
                              <div style={{ fontSize: "24px" }}>✅</div>
                              <h4>{active}</h4>
                              <p>Active APIs</p>
                            </div>
                            <div style={styles.statusCard}>
                              <div style={{ fontSize: "24px" }}>🔒</div>
                              <h4>{revoked}</h4>
                              <p>Revoked APIs</p>
                            </div>
                            <div style={styles.statusCard}>
                              <div style={{ fontSize: "24px" }}>⚡</div>
                              <h4>{totalUsage > 0 ? (totalUsage / apis.length).toFixed(1) : 0}</h4>
                              <p>Avg Calls/API</p>
                            </div>
                          </>
                        );
                      })()}
                    </div>
                  </div>
                </div>

                {/* SECTOR USAGE CHARTS */}
                <div style={styles.sectorChartsGrid}>
                  <div style={styles.chartBoxFull}>
                    <h3>🏢 API Usage by Sector (Pie Chart)</h3>
                    <div style={styles.chartContainer}>
                      {(() => {
                        const sectorData = {};
                        apis.forEach(api => {
                          const sector = api.sector || "Other";
                          sectorData[sector] = (sectorData[sector] || 0) + api.usage;
                        });
                        
                        const chartData = {
                          labels: Object.keys(sectorData),
                          datasets: [
                            {
                              data: Object.values(sectorData),
                              backgroundColor: [
                                "#2563eb", "#7c3aed", "#db2777", "#ea580c",
                                "#16a34a", "#0891b2", "#ca8a04"
                              ],
                              borderColor: "#fff",
                              borderWidth: 2
                            }
                          ]
                        };

                        return (
                          <Pie 
                            data={chartData}
                            options={{
                              responsive: true,
                              maintainAspectRatio: true,
                              plugins: {
                                legend: {
                                  position: "bottom",
                                  labels: { padding: 15, font: { size: 12 } }
                                }
                              }
                            }}
                          />
                        );
                      })()}
                    </div>
                  </div>

                  <div style={styles.chartBoxFull}>
                    <h3>📊 Sector Usage Summary</h3>
                    <div style={styles.sectorList}>
                      {(() => {
                        const sectorData = {};
                        apis.forEach(api => {
                          const sector = api.sector || "Other";
                          sectorData[sector] = (sectorData[sector] || 0) + api.usage;
                        });
                        
                        const sortedSectors = Object.entries(sectorData).sort((a, b) => b[1] - a[1]);
                        
                        return sortedSectors.map(([sector, usage], index) => (
                          <div key={sector} style={styles.sectorItem}>
                            <div style={styles.sectorLabel}>{sector}</div>
                            <div style={styles.sectorBar}>
                              <div
                                style={{
                                  width: `${totalUsage > 0 ? (usage / totalUsage) * 100 : 0}%`,
                                  background: ["#2563eb", "#7c3aed", "#db2777", "#ea580c", "#16a34a", "#0891b2", "#ca8a04"][index % 7],
                                  height: "25px",
                                  borderRadius: "4px",
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "flex-end",
                                  paddingRight: "10px",
                                  color: "white",
                                  fontSize: "12px",
                                  fontWeight: "bold",
                                  transition: "width 0.3s"
                                }}
                              >
                                {usage} calls ({totalUsage > 0 ? ((usage / totalUsage) * 100).toFixed(1) : 0}%)
                              </div>
                            </div>
                          </div>
                        ));
                      })()}
                    </div>
                  </div>
                </div>

                {/* PURPOSE USAGE ANALYTICS */}
                <div style={styles.sectorChartsGrid}>
                  <div style={styles.chartBoxFull}>
                    <h3>🎯 API Usage by Purpose</h3>
                    <div style={styles.purposeAnalytics}>
                      {apis.map((api) => {
                        const apiHistory = callHistory[api.id] || [];
                        if (apiHistory.length === 0) return null;

                        const purposeCount = {};
                        apiHistory.forEach(call => {
                          purposeCount[call.purpose] = (purposeCount[call.purpose] || 0) + 1;
                        });

                        const sortedPurposes = Object.entries(purposeCount).sort((a, b) => b[1] - a[1]);

                        return (
                          <div key={api.id} style={styles.purposeCard}>
                            <h4 style={{ margin: "0 0 10px 0", color: "#2563eb" }}>{api.name}</h4>
                            {sortedPurposes.map(([purpose, count]) => (
                              <div key={purpose} style={styles.purposeItem}>
                                <div style={styles.purposeLabel}>
                                  {purpose}: <strong>{count}</strong> calls
                                </div>
                                <div style={styles.purposeProgressBar}>
                                  <div
                                    style={{
                                      width: `${(count / apiHistory.length) * 100}%`,
                                      background: "#2563eb",
                                      height: "8px",
                                      borderRadius: "4px"
                                    }}
                                  />
                                </div>
                              </div>
                            ))}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* DETAILED USAGE TABLE */}
                <div style={styles.detailedTable}>
                  <h3>📈 Detailed Analytics</h3>
                  <table style={styles.analyticsTable}>
                    <thead>
                      <tr style={{
                        background: "#000",
                        color: "white",
                        padding: "12px"
                      }}>
                        <th style={{ padding: "12px", textAlign: "left", borderBottom: "2px solid #ddd" }}>API Name</th>
                        <th style={{ padding: "12px", textAlign: "center", borderBottom: "2px solid #ddd" }}>Sector</th>
                        <th style={{ padding: "12px", textAlign: "center", borderBottom: "2px solid #ddd" }}>Hours Used</th>
                        <th style={{ padding: "12px", textAlign: "center", borderBottom: "2px solid #ddd" }}>Cost</th>
                        <th style={{ padding: "12px", textAlign: "center", borderBottom: "2px solid #ddd" }}>% of Total</th>
                        <th style={{ padding: "12px", textAlign: "center", borderBottom: "2px solid #ddd" }}>Rate</th>
                        <th style={{ padding: "12px", textAlign: "center", borderBottom: "2px solid #ddd" }}>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {apis.map((api, index) => (
                        <tr key={api.id} style={{
                          background: index % 2 === 0 ? "#f9f9f9" : "#fff",
                          borderBottom: "1px solid #e5e5e5",
                          transition: "background 0.2s"
                        }}>
                          <td style={{ padding: "12px", textAlign: "left", fontWeight: "bold" }}>{api.name}</td>
                          <td style={{ padding: "12px", textAlign: "center", fontSize: "12px" }}>
                            <span style={{
                              padding: "4px 8px",
                              borderRadius: "4px",
                              background: "#e5e5e5",
                              fontWeight: "bold"
                            }}>
                              {api.sector || "Other"}
                            </span>
                          </td>
                          <td style={{ padding: "12px", textAlign: "center" }}>{calculateHourlyUsage(api.createdAt)}h</td>
                          <td style={{ padding: "12px", textAlign: "center", color: "#2563eb" }}>₹{(calculateHourlyUsage(api.createdAt) * COST_PER_HOUR).toFixed(2)}</td>
                          <td style={{ padding: "12px", textAlign: "center" }}>{totalCost > 0 ? ((calculateHourlyUsage(api.createdAt) * COST_PER_HOUR / totalCost) * 100).toFixed(1) : 0}%</td>
                          <td style={{ padding: "12px", textAlign: "center" }}>₹{COST_PER_HOUR.toFixed(2)}/hr</td>
                          <td style={{ padding: "12px", textAlign: "center" }}>
                            <span style={{
                              padding: "4px 8px",
                              borderRadius: "4px",
                              background: api.active ? "#10b981" : "#ef4444",
                              color: "white",
                              fontSize: "12px"
                            }}>
                              {api.active ? "Active" : "Revoked"}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {apis.length === 0 && (
              <div style={styles.emptyState}>
                <p>📭 No APIs created yet. Go to APIs tab to create one and see analytics here!</p>
              </div>
            )}
          </div>
        )}

        {/* APIS VIEW */}
        {view === "apis" && (
          <>
            {/* CREATE API SECTION */}
            <div style={styles.createSection}>
              <h3>Create New API</h3>
              <div style={styles.createBox}>
                <input
                  placeholder="API Name (Required)"
                  style={styles.input}
                  value={apiName}
                  onChange={(e) => setApiName(e.target.value)}
                />

                <input
                  placeholder="API Data/Response"
                  style={styles.input}
                  value={dataInput}
                  onChange={(e) => setDataInput(e.target.value)}
                />

                <select
                  style={styles.input}
                  value={apiSector}
                  onChange={(e) => setApiSector(e.target.value)}
                >
                  <option value="">Select Sector (Required)</option>
                  {SECTORS.map((sector) => (
                    <option key={sector} value={sector}>
                      {sector}
                    </option>
                  ))}
                </select>

                <button style={styles.mainBtn} onClick={createAPI}>
                  Create API
                </button>
              </div>
            </div>

            {/* API TABLE */}
            {apis.length > 0 ? (
              <div style={styles.tableContainer}>
                <h3>Your APIs</h3>
                <div style={styles.table}>
                  <div style={styles.tableHead}>
                    <span style={styles.colName}>API Name</span>
                    <span style={styles.colSector}>Sector</span>
                    <span style={styles.colKey}>API Key</span>
                    <span style={styles.colCall}>Calls</span>
                    <span style={styles.colStatus}>Status</span>
                    <span style={styles.colLast}>Last Call</span>
                    <span style={styles.colActions}>Actions</span>
                    <span style={styles.colControl}>Call</span>
                  </div>

                  {apis.map((api) => (
                    <div key={api.id}>
                      <div style={styles.row}>
                        <span style={styles.colName}>
                          <strong>{api.name || "Unnamed"}</strong>
                        </span>
                        <span style={styles.colSector}>
                          <span style={{
                            padding: "4px 8px",
                            borderRadius: "4px",
                            background: "#e5e5e5",
                            fontSize: "11px",
                            fontWeight: "bold"
                          }}>
                            {api.sector || "Other"}
                          </span>
                        </span>
                        <span style={styles.colKey}>
                          <code style={{ fontSize: "11px" }}>{api.key}</code>
                        </span>
                        <span style={styles.colCall}>{api.usage}</span>
                        <span style={styles.colStatus}>
                          <span style={{
                            padding: "4px 8px",
                            borderRadius: "4px",
                            background: api.active ? "#10b981" : "#ef4444",
                            fontSize: "12px"
                          }}>
                            {api.active ? "Active" : "Revoked"}
                          </span>
                        </span>
                        <span style={styles.colLast}>{api.lastCalled || "-"}</span>

                        <span style={styles.colActions}>
                          <div 
                            style={{ position: "relative", display: "inline-block" }}
                            onMouseLeave={() => setOpenMenu(null)}
                          >
                            <button
                              style={styles.dropdownBtn}
                              onClick={() =>
                                setOpenMenu(openMenu === api.id ? null : api.id)
                              }
                            >
                              ⋮
                            </button>

                            {openMenu === api.id && (
                              <div style={{...styles.dropdownMenu, left: "-80px"}}>
                                <div 
                                  onClick={() => {
                                    revokeAPI(api.id);
                                    setOpenMenu(null);
                                  }}
                                  style={styles.dropdownItem}
                                >
                                  {api.active ? "🔒 Revoke" : "🔓 Activate"}
                                </div>
                                <div 
                                  onClick={() => {
                                    copyKey(api.key);
                                    setOpenMenu(null);
                                  }}
                                  style={styles.dropdownItem}
                                >
                                  📋 Copy Key
                                </div>
                                <div
                                  onClick={() => {
                                    deleteAPI(api.id);
                                    setOpenMenu(null);
                                  }}
                                  style={{...styles.dropdownItem, color: "#ef4444"}}
                                >
                                  🗑️ Delete
                                </div>
                              </div>
                            )}
                          </div>
                        </span>

                        <span style={styles.colControl}>
                          <button 
                            style={styles.callBtn}
                            onClick={() => initiateAPICall(api)}
                          >
                            Call
                          </button>
                        </span>
                      </div>

                      {/* INDIVIDUAL API CONSOLE */}
                      {responses[api.id] && (
                        <div style={styles.apiConsoleWrapper}>
                          <button 
                            style={styles.consoleToggleBtn}
                            onClick={() => setExpandedConsole(expandedConsole === api.id ? null : api.id)}
                          >
                            {expandedConsole === api.id ? "▼" : "▶"} Console for {api.name}
                          </button>
                          {expandedConsole === api.id && (
                            <div style={styles.apiConsole}>
                              <pre>{responses[api.id]}</pre>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div style={styles.emptyState}>
                <p>No APIs created yet. Create one to get started!</p>
              </div>
            )}

            {/* CALL HISTORY WITH LOCATION & DEVICE TRACKING */}
            {Object.keys(callHistory).length > 0 && (
              <div style={styles.callHistoryContainer}>
                <h3>📍 API Call History (with Location & Device Tracking)</h3>
                <div style={styles.historyTable}>
                  <div style={styles.historyHead}>
                    <span style={{ flex: "1.2", color: "#fbbf24" }}>API Name</span>
                    <span style={{ flex: "1.2", color: "#60a5fa" }}>Purpose</span>
                    <span style={{ flex: "1.8", color: "#34d399" }}>Location</span>
                    <span style={{ flex: "1.3", color: "#f87171" }}>Device</span>
                    <span style={{ flex: "1.8", color: "#c084fc" }}>Timestamp</span>
                    <span style={{ flex: "0.6", color: "#60a5fa" }}>Call #</span>
                  </div>
                  {apis.flatMap((api) =>
                    (callHistory[api.id] || []).map((call, idx) => (
                      <div key={`${api.id}-${idx}`} style={styles.historyRow}>
                        <span style={{ flex: "1.2", fontWeight: "bold", color: "#1f2937" }}>{api.name}</span>
                        <span style={{ flex: "1.2", color: "#2563eb", fontSize: "11px", fontWeight: "bold" }}>
                          {call.purpose}
                        </span>
                        <span style={{ flex: "1.8", fontSize: "11px", color: "#059669", fontWeight: "bold" }}>
                          {call.location
                            ? call.location.locationName || `${call.location.latitude}, ${call.location.longitude}`
                            : "N/A"}
                        </span>
                        <span style={{ flex: "1.3", fontSize: "11px", color: "#dc2626", fontWeight: "bold" }}>
                          {call.device
                            ? `${call.device.os || "Unknown"} / ${call.device.browser || "Unknown"}`
                            : "N/A"}
                        </span>
                        <span style={{ flex: "1.8", fontSize: "10px", color: "#7c3aed", fontWeight: "600" }}>
                          {call.timestamp}
                        </span>
                        <span style={{ flex: "0.6", textAlign: "center", color: "#2563eb", fontWeight: "bold", fontSize: "11px" }}>
                          #{call.callNumber}
                        </span>
                      </div>
                    ))
                  ).reverse()}
                </div>
              </div>
            )}

            {/* SECURITY ALERTS */}
            {securityAlerts.length > 0 && (
              <div style={styles.callHistoryContainer}>
                <h3>⚠️ Security Alerts</h3>
                <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                  {securityAlerts.map((alert, idx) => (
                    <div
                      key={idx}
                      style={{
                        padding: "12px 15px",
                        borderRadius: "8px",
                        borderLeft: `4px solid ${
                          alert.severity === "high"
                            ? "#dc2626"
                            : alert.severity === "medium"
                            ? "#f59e0b"
                            : "#3b82f6"
                        }`,
                        background:
                          alert.severity === "high"
                            ? "#fef2f2"
                            : alert.severity === "medium"
                            ? "#fffbeb"
                            : "#eff6ff",
                        fontSize: "12px",
                        color: "#333"
                      }}
                    >
                      <strong>{alert.type}:</strong> {alert.message}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}


      </div>
    </div>
  );
}

// ================== STYLES ==================
const styles = {
  // Layout
  app: { 
    display: "flex", 
    height: "100vh", 
    background: "#f5f0e6" 
  },
  sidebar: { 
    width: "220px", 
    background: "#000", 
    color: "white", 
    padding: "20px", 
    display: "flex", 
    flexDirection: "column", 
    gap: "15px",
    borderRight: "2px solid #2563eb"
  },
  navItem: { 
    padding: "12px 16px", 
    cursor: "pointer", 
    background: "#111", 
    borderRadius: "8px",
    transition: "all 0.3s ease"
  },
  main: { 
    flex: 1, 
    padding: "30px", 
    overflowY: "auto"
  },
  header: { 
    display: "flex", 
    justifyContent: "space-between", 
    alignItems: "center",
    marginBottom: "30px",
    paddingBottom: "15px",
    borderBottom: "2px solid #ddd"
  },
  highlight: { 
    color: "#2563eb",
    fontSize: "28px",
    margin: 0
  },

  // Dashboard
  grid: { 
    display: "grid", 
    gridTemplateColumns: "repeat(3,1fr)", 
    gap: "20px",
    marginBottom: "30px"
  },
  box: { 
    background: "#000", 
    color: "white", 
    padding: "25px", 
    borderRadius: "10px",
    boxShadow: "0 4px 6px rgba(0,0,0,0.1)"
  },

  // Create API
  createSection: {
    background: "#fff",
    padding: "20px",
    borderRadius: "10px",
    marginBottom: "30px",
    boxShadow: "0 2px 4px rgba(0,0,0,0.05)"
  },
  createBox: { 
    display: "flex", 
    gap: "12px", 
    marginTop: "15px",
    flexWrap: "wrap"
  },
  input: { 
    padding: "12px 15px", 
    borderRadius: "6px", 
    border: "1px solid #ddd",
    fontSize: "14px",
    flex: 1,
    minWidth: "200px"
  },

  // Table
  tableContainer: {
    background: "#fff",
    padding: "20px",
    borderRadius: "10px",
    marginBottom: "20px",
    boxShadow: "0 2px 4px rgba(0,0,0,0.05)",
    position: "relative"
  },
  table: { 
    background: "#f9f9f9", 
    borderRadius: "8px",
    overflow: "visible"
  },
  tableHead: {
    display: "grid",
    gridTemplateColumns: "1.5fr 1fr 2fr 0.8fr 1.2fr 1.2fr 1.2fr 0.9fr",
    background: "#000",
    color: "white",
    padding: "15px",
    fontWeight: "bold",
    fontSize: "13px",
    gap: "10px",
    alignItems: "center"
  },
  row: {
    display: "grid",
    gridTemplateColumns: "1.5fr 1fr 2fr 0.8fr 1.2fr 1.2fr 1.2fr 0.9fr",
    padding: "15px",
    borderBottom: "1px solid #e5e5e5",
    gap: "10px",
    alignItems: "center",
    fontSize: "13px",
    position: "relative"
  },

  // Column Widths
  colName: { display: "block" },
  colSector: { display: "block", textAlign: "center" },
  colKey: { display: "block", wordBreak: "break-all" },
  colCall: { display: "block", textAlign: "center" },
  colStatus: { display: "block", textAlign: "center" },
  colLast: { display: "block", textAlign: "center" },
  colActions: { display: "block", textAlign: "center" },
  colControl: { display: "block", textAlign: "center" },

  // Buttons
  dropdownBtn: { 
    background: "#222", 
    color: "white", 
    border: "none", 
    padding: "8px 12px", 
    borderRadius: "6px",
    cursor: "pointer",
    fontSize: "16px"
  },
  callBtn: {
    background: "#2563eb",
    color: "white",
    border: "none",
    padding: "8px 16px",
    borderRadius: "6px",
    cursor: "pointer",
    fontSize: "12px",
    fontWeight: "bold"
  },
  dropdownMenu: {
    position: "absolute",
    top: "40px",
    left: "-80px",
    background: "#fff",
    border: "1px solid #ddd",
    padding: "8px 0",
    borderRadius: "8px",
    boxShadow: "0 8px 16px rgba(0,0,0,0.2)",
    zIndex: 10000,
    minWidth: "160px",
    whiteSpace: "nowrap"
  },
  dropdownItem: {
    padding: "10px 15px",
    cursor: "pointer",
    fontSize: "13px",
    transition: "background 0.2s",
    color: "#000",
    borderBottom: "1px solid #f0f0f0"
  },

  // Per-API Console
  apiConsoleWrapper: {
    background: "#f9f9f9",
    borderLeft: "4px solid #2563eb",
    marginTop: "0px"
  },

  consoleToggleBtn: {
    width: "100%",
    padding: "12px 15px",
    background: "#f0f0f0",
    border: "none",
    borderBottom: "1px solid #ddd",
    textAlign: "left",
    cursor: "pointer",
    fontSize: "12px",
    fontWeight: "bold",
    color: "#2563eb",
    transition: "background 0.2s"
  },

  apiConsole: {
    background: "#000",
    color: "#00ff00",
    padding: "15px",
    fontFamily: "monospace",
    fontSize: "11px",
    overflow: "auto",
    maxHeight: "250px",
    lineHeight: "1.5"
  },

  // Empty State
  emptyState: {
    textAlign: "center",
    padding: "60px 20px",
    color: "#999",
    fontSize: "16px"
  },

  // Auth
  authWrap: { 
    height: "100vh", 
    display: "flex", 
    justifyContent: "center", 
    alignItems: "center", 
    background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)"
  },
  authBox: { 
    background: "#000", 
    color: "white", 
    padding: "40px", 
    borderRadius: "12px", 
    display: "flex", 
    flexDirection: "column", 
    gap: "15px",
    boxShadow: "0 10px 40px rgba(0,0,0,0.3)",
    width: "100%",
    maxWidth: "400px"
  },
  authInput: { 
    padding: "12px 15px", 
    borderRadius: "6px", 
    border: "1px solid #333", 
    background: "#111", 
    color: "white",
    fontSize: "14px"
  },
  mainBtn: { 
    background: "#2563eb", 
    color: "white", 
    border: "none", 
    padding: "12px", 
    borderRadius: "6px",
    cursor: "pointer",
    fontWeight: "bold",
    fontSize: "14px",
    transition: "background 0.2s"
  },
  altBtn: { 
    border: "2px solid #2563eb", 
    padding: "12px", 
    borderRadius: "6px", 
    background: "transparent",
    color: "#2563eb",
    cursor: "pointer",
    fontWeight: "bold",
    fontSize: "14px",
    transition: "all 0.2s"
  },

  // Analytics
  analyticsContainer: {
    marginTop: "30px"
  },

  analyticsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(450px, 1fr))",
    gap: "20px",
    marginBottom: "30px"
  },

  chartBox: {
    background: "#fff",
    padding: "20px",
    borderRadius: "10px",
    boxShadow: "0 2px 8px rgba(0,0,0,0.1)"
  },

  usageList: {
    display: "flex",
    flexDirection: "column",
    gap: "15px",
    marginTop: "15px"
  },

  usageItem: {
    display: "flex",
    gap: "12px",
    alignItems: "center",
    padding: "12px",
    background: "#f9f9f9",
    borderRadius: "8px"
  },

  usageRank: {
    fontSize: "16px",
    fontWeight: "bold",
    minWidth: "40px",
    textAlign: "center"
  },

  usageDetails: {
    flex: 1
  },

  apiNameLabel: {
    fontSize: "12px",
    fontWeight: "bold",
    color: "#333",
    marginBottom: "4px"
  },

  usageBar: {
    background: "#e5e5e5",
    borderRadius: "4px",
    height: "20px",
    overflow: "hidden"
  },

  usageCount: {
    fontSize: "12px",
    fontWeight: "bold",
    color: "#2563eb",
    minWidth: "70px",
    textAlign: "right"
  },

  statusGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(3, 1fr)",
    gap: "15px",
    marginTop: "15px"
  },

  statusCard: {
    background: "#f9f9f9",
    padding: "15px",
    borderRadius: "8px",
    textAlign: "center",
    border: "1px solid #e5e5e5"
  },

  detailedTable: {
    background: "#fff",
    padding: "20px",
    borderRadius: "10px",
    boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
    overflowX: "auto"
  },

  analyticsTable: {
    width: "100%",
    borderCollapse: "collapse",
    marginTop: "15px",
    fontSize: "13px"
  },

  sectorChartsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(400px, 1fr))",
    gap: "20px",
    marginBottom: "30px"
  },

  chartBoxFull: {
    background: "#fff",
    padding: "20px",
    borderRadius: "10px",
    boxShadow: "0 2px 8px rgba(0,0,0,0.1)"
  },

  chartContainer: {
    marginTop: "15px",
    height: "300px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center"
  },

  sectorList: {
    display: "flex",
    flexDirection: "column",
    gap: "15px",
    marginTop: "15px"
  },

  sectorItem: {
    padding: "10px 0"
  },

  sectorLabel: {
    fontSize: "12px",
    fontWeight: "bold",
    marginBottom: "5px",
    color: "#333"
  },

  sectorBar: {
    background: "#e5e5e5",
    borderRadius: "4px",
    height: "30px",
    overflow: "hidden"
  },

  // Modal
  modalOverlay: {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: "rgba(0, 0, 0, 0.7)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 10001
  },

  modal: {
    background: "#fff",
    borderRadius: "12px",
    padding: "30px",
    maxWidth: "600px",
    width: "90%",
    boxShadow: "0 20px 60px rgba(0, 0, 0, 0.3)",
    animation: "slideIn 0.3s ease"
  },

  purposeGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))",
    gap: "10px",
    marginBottom: "20px"
  },

  purposeButton: {
    padding: "10px 12px",
    borderRadius: "6px",
    border: "2px solid #ddd",
    cursor: "pointer",
    fontSize: "12px",
    fontWeight: "bold",
    transition: "all 0.2s"
  },

  modalButtons: {
    display: "flex",
    gap: "10px",
    marginTop: "20px",
    justifyContent: "flex-end"
  },

  cancelBtn: {
    background: "#ef4444",
    color: "white",
    border: "none",
    padding: "10px 20px",
    borderRadius: "6px",
    cursor: "pointer",
    fontWeight: "bold"
  },

  // Purpose Analytics
  purposeAnalytics: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
    gap: "15px",
    marginTop: "15px"
  },

  purposeCard: {
    background: "#f9f9f9",
    padding: "15px",
    borderRadius: "8px",
    border: "1px solid #e5e5e5"
  },

  purposeItem: {
    marginBottom: "10px"
  },

  purposeLabel: {
    fontSize: "12px",
    marginBottom: "4px",
    color: "#333"
  },

  purposeProgressBar: {
    background: "#e5e5e5",
    borderRadius: "4px",
    height: "8px",
    overflow: "hidden"
  },

  // Call History
  callHistoryContainer: {
    background: "#fff",
    padding: "20px",
    borderRadius: "10px",
    boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
    marginTop: "30px"
  },

  historyTable: {
    marginTop: "15px"
  },

  historyHead: {
    display: "flex",
    background: "#1f2937",
    color: "white",
    padding: "12px 15px",
    borderRadius: "6px",
    fontWeight: "bold",
    fontSize: "13px",
    marginBottom: "0"
  },

  historyRow: {
    display: "flex",
    padding: "12px 15px",
    borderBottom: "1px solid #e5e5e5",
    alignItems: "center",
    fontSize: "12px",
    transition: "background 0.2s",
    backgroundColor: "#fafafa"
  }
};