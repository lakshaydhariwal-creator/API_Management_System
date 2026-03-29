import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { motion } from "framer-motion";

export default function App() {
  const [apis, setApis] = useState([]);
  const [name, setName] = useState("");

  const createApi = () => {
    if (!name) return;
    const newApi = {
      id: Date.now(),
      name,
      usage: 0,
      cost: 0,
    };
    setApis([...apis, newApi]);
    setName("");
  };

  const simulateCall = (id) => {
    setApis(
      apis.map((api) =>
        api.id === id
          ? {
              ...api,
              usage: api.usage + 1,
              cost: api.cost + 1.5,
            }
          : api
      )
    );
  };

  const totalUsage = apis.reduce((a, b) => a + b.usage, 0);
  const totalCost = apis.reduce((a, b) => a + b.cost, 0);

  return (
    <div className="min-h-screen bg-[#f6f3ed] text-gray-800">

      {/* HEADER */}
      <div className="flex justify-between items-center px-8 py-4 bg-white border-b">
        <h1 className="text-xl font-semibold">API Platform</h1>
        <div className="flex items-center gap-4">
          <span className="bg-green-100 px-3 py-1 rounded">₹ {totalCost.toFixed(2)}</span>
          <div className="w-8 h-8 rounded-full bg-gray-300" />
        </div>
      </div>

      {/* MAIN */}
      <div className="p-8">

        <h2 className="text-2xl font-semibold mb-6">API services</h2>

        {/* STATS */}
        <div className="grid grid-cols-4 gap-6 mb-8">
          <Card><CardContent className="p-5">Total API Calls<br/><b>{totalUsage}</b></CardContent></Card>
          <Card><CardContent className="p-5">Translated Words<br/><b>4905</b></CardContent></Card>
          <Card><CardContent className="p-5">Success Rate<br/><b>99.9%</b></CardContent></Card>
          <Card><CardContent className="p-5">Avg. Response<br/><b>120ms</b></CardContent></Card>
        </div>

        {/* CREATE */}
        <Card className="mb-8">
          <CardContent className="p-6 flex gap-4">
            <Input placeholder="API Name" value={name} onChange={(e)=>setName(e.target.value)} />
            <Button onClick={createApi}>Get API Key</Button>
          </CardContent>
        </Card>

        {/* API CARDS */}
        <div className="grid grid-cols-3 gap-6">

          {/* STATIC STYLE CARDS */}
          {["AI API", "Translation API", "Transliteration API"].map((title, i) => (
            <motion.div key={i} whileHover={{ scale: 1.03 }}>
              <Card className="p-5">
                <h3 className="font-semibold mb-2">{title}</h3>
                <p className="text-sm text-gray-500 mb-4">High quality service</p>
                <div className="flex gap-2">
                  <Button>Get API Key</Button>
                  <Button variant="outline">Try API</Button>
                </div>
              </Card>
            </motion.div>
          ))}

          {/* USER CREATED APIS */}
          {apis.map((api) => (
            <motion.div key={api.id} whileHover={{ scale: 1.03 }}>
              <Card className="p-5">
                <h3 className="font-semibold">{api.name}</h3>
                <p className="text-sm text-gray-500">Usage: {api.usage}</p>
                <p className="text-sm text-gray-500 mb-3">Cost: ₹ {api.cost.toFixed(2)}</p>
                <div className="flex gap-2">
                  <Button onClick={()=>simulateCall(api.id)}>Try API</Button>
                  <Button variant="outline">Key</Button>
                </div>
              </Card>
            </motion.div>
          ))}

        </div>

      </div>
    </div>
  );
}
