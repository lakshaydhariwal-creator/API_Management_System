import { useState, useEffect } from "react";

export default function App() {
  const [page, setPage] = useState("auth");
  const [users, setUsers] = useState({});
  const [currentUser, setCurrentUser] = useState(null);
  const [view, setView] = useState("dashboard");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [dataInput, setDataInput] = useState("");
  const [apis, setApis] = useState([]);
  const [response, setResponse] = useState("");
  const [openMenu, setOpenMenu] = useState(null);

  const COST_PER_CALL = 1.25;

  // ---------------- LOAD ----------------
  useEffect(() => {
    let savedUsers = {};
    let session = null;

    try {
      savedUsers = JSON.parse(localStorage.getItem("users")) || {};
      session = localStorage.getItem("session");
    } catch {}

    setUsers(savedUsers);

    if (session) {
      setCurrentUser(session);
      setPage("app");

      let savedApis = [];
      try {
        savedApis =
          JSON.parse(localStorage.getItem(`apis_${session}`)) || [];
      } catch {}

      setApis(savedApis);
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

  // ---------------- AUTH ----------------
  const signup = () => {
    if (!email || !password) return alert("Fill all fields");
    if (users[email]) return alert("User exists");

    setUsers({ ...users, [email]: password });
    alert("Signup successful");
  };

  const login = () => {
    if (!users[email] || users[email] !== password)
      return alert("Invalid login");

    setCurrentUser(email);
    localStorage.setItem("session", email);

    let savedApis = [];
    try {
      savedApis =
        JSON.parse(localStorage.getItem(`apis_${email}`)) || [];
    } catch {}

    setApis(savedApis);
    setPage("app");
  };

  const logout = () => {
    setCurrentUser(null);
    localStorage.removeItem("session");
    setPage("auth");
  };

  // ---------------- API ----------------
  const createAPI = () => {
    if (!dataInput.trim()) return;

    const newAPI = {
      id: Date.now(),
      key: "api_" + Math.random().toString(36).substring(2, 10),
      data: dataInput,
      usage: 0,
      active: true,
      lastCalled: null,
    };

    setApis((prev) => [...(prev || []), newAPI]);
    setDataInput("");
  };

  const callAPI = (api) => {
    if (!api.active) {
      setResponse("Error: API key revoked");
      return;
    }

    const newUsage = api.usage + 1;
    const costForThisCall = COST_PER_CALL;
    const totalCostForKey = newUsage * COST_PER_CALL;

    const result = {
      success: true,
      data: api.data,
      key: api.key,
      apiCallCount: newUsage,
      costPerCall: `₹${costForThisCall}`,
      totalCostForThisKey: `₹${totalCostForKey.toFixed(2)}`,
      time: new Date().toLocaleString(),
    };

    setResponse(JSON.stringify(result, null, 2));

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
  };

  const copyKey = (key) => {
    navigator.clipboard.writeText(key);
    setResponse("API key copied");
  };

  const totalUsage = apis.reduce((s, a) => s + a.usage, 0);
  const totalCost = totalUsage * COST_PER_CALL;

  // ---------------- AUTH UI ----------------
  if (page === "auth") {
    return (
      <div style={styles.authWrap}>
        <div style={styles.authBox}>
          <h1 style={styles.highlight}>
            Please enter your credentials
          </h1>

          <input
            placeholder="Email"
            style={styles.authInput}
            onChange={(e) => setEmail(e.target.value)}
          />

          <input
            placeholder="Password"
            type="password"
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

  // ---------------- MAIN ----------------
  return (
    <div style={styles.app}>
      <div style={styles.sidebar}>
        <div style={styles.navItem} onClick={() => setView("dashboard")}>
          Dashboard
        </div>
        <div style={styles.navItem} onClick={() => setView("apis")}>
          APIs
        </div>
        <div style={styles.navItem} onClick={logout}>
          Logout
        </div>
      </div>

      <div style={styles.main}>
        <div style={styles.header}>
          <h2 style={styles.highlight}>{view.toUpperCase()}</h2>
          <span>{currentUser}</span>
        </div>

        {view === "dashboard" && (
          <div style={styles.grid}>
            <div style={styles.box}><h3>{apis.length}</h3><p>Total APIs</p></div>
            <div style={styles.box}><h3>{totalUsage}</h3><p>Total API Call</p></div>
            <div style={styles.box}><h3>₹{totalCost.toFixed(2)}</h3><p>Total Cost</p></div>
          </div>
        )}

        {view === "apis" && (
          <>
            <div style={styles.createBox}>
              <input
                placeholder="Enter API data"
                style={styles.input}
                value={dataInput}
                onChange={(e) => setDataInput(e.target.value)}
              />
              <button style={styles.mainBtn} onClick={createAPI}>
                Create API
              </button>
            </div>

            <div style={styles.table}>
              <div style={styles.tableHead}>
                <span>Key</span>
                <span>API Call</span>
                <span>Status</span>
                <span>Last Call</span>
                <span>Actions</span>
                <span>Control</span>
              </div>

              {apis.map((api) => (
                <div style={styles.row} key={api.id}>
                  <span>{api.key}</span>
                  <span>{api.usage}</span>
                  <span>{api.active ? "Active" : "Revoked"}</span>
                  <span>{api.lastCalled || "-"}</span>

                  <div style={{ position: "relative" }}>
                    <button
                      style={styles.dropdownBtn}
                      onClick={() =>
                        setOpenMenu(openMenu === api.id ? null : api.id)
                      }
                    >
                      Actions
                    </button>

                    {openMenu === api.id && (
                      <div style={styles.dropdownMenu}>
                        <div onClick={() => revokeAPI(api.id)}>
                          {api.active ? "Revoke" : "Activate"}
                        </div>
                        <div onClick={() => copyKey(api.key)}>
                          Copy Key
                        </div>
                        <div
                          onClick={() => deleteAPI(api.id)}
                          style={{ color: "red" }}
                        >
                          Delete
                        </div>
                      </div>
                    )}
                  </div>

                  <div style={styles.controlBox}>
                    <button onClick={() => callAPI(api)}>+</button>
                  </div>
                </div>
              ))}
            </div>

            {response && (
              <div style={styles.response}>
                <pre>{response}</pre>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

// ---------------- STYLES ----------------
const styles = {
  app: { display: "flex", height: "100vh", background: "#f5f0e6" },
  sidebar: { width: "200px", background: "#000", color: "white", padding: "20px", display: "flex", flexDirection: "column", gap: "10px" },
  navItem: { padding: "10px", cursor: "pointer", background: "#111", borderRadius: "6px" },
  main: { flex: 1, padding: "20px" },
  header: { display: "flex", justifyContent: "space-between", marginBottom: "20px" },
  highlight: { color: "#2563eb" },
  grid: { display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: "15px" },
  box: { background: "#000", color: "white", padding: "20px", borderRadius: "10px" },
  createBox: { display: "flex", gap: "10px", marginBottom: "20px" },
  table: {
  background: "#000",
  color: "white",
  padding: "15px",
  borderRadius: "10px",
  overflow: "visible", 
},
  tableHead: { display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr 2fr 1fr" },
  row: {
  display: "grid",
  gridTemplateColumns: "2fr 1fr 1fr 1fr 2fr 1fr",
  padding: "10px 0",
  borderBottom: "1px solid #333",
  position: "relative",   // ✅ IMPORTANT
  overflow: "visible",    // ✅ IMPORTANT
},
 dropdownBtn: {
  background: "#222",
  color: "white",
  border: "none",
  padding: "6px 10px",
  borderRadius: "6px",
},
 dropdownMenu: {
  position: "absolute",
  top: "35px",
  right: "0",
  background: "#111",
  padding: "10px",
  borderRadius: "8px",
  minWidth: "140px",
  boxShadow: "0 10px 25px rgba(0,0,0,0.6)",
  zIndex: 9999,          // ✅ VERY IMPORTANT
},
  controlBox: { display: "flex" },
  response: { marginTop: "20px", background: "#000", color: "white", padding: "10px" },
  input: { padding: "10px", borderRadius: "6px", border: "1px solid #ccc" },
  authInput: { padding: "10px", borderRadius: "6px", border: "1px solid #333", background: "#000", color: "white" },
  mainBtn: { background: "#2563eb", color: "white", border: "none", padding: "10px", borderRadius: "6px" },
  altBtn: { border: "1px solid #2563eb", padding: "10px", borderRadius: "6px", background: "transparent" },
  authWrap: { height: "100vh", display: "flex", justifyContent: "center", alignItems: "center", background: "#f5f0e6" },
  authBox: { background: "#000", color: "white", padding: "30px", borderRadius: "12px", display: "flex", flexDirection: "column", gap: "10px" },
};