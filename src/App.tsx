import { useState } from "react";

export default function App() {
  const [apis, setApis] = useState([]);
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  // 🔑 Generate API Key
  const generateKey = () => {
    return "api_" + Math.random().toString(36).substring(2, 12);
  };

  // ➕ Create API (with validation)
  const createApi = () => {
    if (!name.trim()) {
      setError("API Name is required!");
      return;
    }

    const newApi = {
      id: Date.now(),
      name,
      key: generateKey(),
      usage: 0,
      status: "Active",
      lastCall: "-"
    };

    setApis([...apis, newApi]);
    setName("");
    setError("");
  };

  // 📊 Simulate API Call
  const simulateCall = (id) => {
    setApis(
      apis.map((api) =>
        api.id === id
          ? {
              ...api,
              usage: api.usage + 1,
              lastCall: new Date().toLocaleString()
            }
          : api
      )
    );
  };

  // 📋 Copy API Key
  const copyKey = (key) => {
    navigator.clipboard.writeText(key);
    alert("API Key copied!");
  };

  return (
    <div className="min-h-screen bg-[#0f0f0f] text-white p-8">

      <h1 className="text-2xl font-bold mb-6">API Dashboard</h1>

      {/* CREATE API */}
      <div className="mb-6">
        <div className="flex gap-3">
          <input
            className="px-3 py-2 rounded text-black w-64"
            placeholder="Enter API Name"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setError("");
            }}
            required
          />
          <button
            onClick={createApi}
            disabled={!name.trim()}
            className="bg-blue-600 px-4 py-2 rounded disabled:bg-gray-500"
          >
            Create API
          </button>
        </div>

        {/* ERROR */}
        {error && (
          <p className="text-red-400 text-sm mt-2">{error}</p>
        )}
      </div>

      {/* TABLE */}
      <div className="bg-black rounded-lg p-4">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-gray-700">
              <th className="p-2">Name</th>
              <th className="p-2">Key</th>
              <th className="p-2">API Call</th>
              <th className="p-2">Status</th>
              <th className="p-2">Last Call</th>
              <th className="p-2">Actions</th>
              <th className="p-2">Control</th>
            </tr>
          </thead>

          <tbody>
            {apis.map((api) => (
              <tr key={api.id} className="border-b border-gray-800">
                <td className="p-2 font-semibold">{api.name}</td>
                <td className="p-2 text-xs break-all">{api.key}</td>
                <td className="p-2">{api.usage}</td>
                <td className="p-2">{api.status}</td>
                <td className="p-2">{api.lastCall}</td>

                {/* ACTIONS */}
                <td className="p-2">
                  <button
                    onClick={() => simulateCall(api.id)}
                    className="bg-green-600 px-2 py-1 rounded mr-2"
                  >
                    Try
                  </button>
                  <button
                    onClick={() => copyKey(api.key)}
                    className="bg-gray-600 px-2 py-1 rounded"
                  >
                    Copy
                  </button>
                </td>

                {/* CONTROL */}
                <td className="p-2">+</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}