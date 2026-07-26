"use client";

import { useEffect, useState } from "react";
import { db } from "../lib/firebase";
import {
  collection,
  addDoc,
  onSnapshot,
  serverTimestamp,
  query,
  orderBy,
} from "firebase/firestore";

interface Item {
  id: string;
  text: string;
}

export default function Home() {
  console.log("[Page] Home component rendering...");
  const [items, setItems] = useState<Item[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState("Connecting...");

  useEffect(() => {
    console.log("[Page] useEffect triggered");
    if (!db) {
      console.error("[Page] Firestore 'db' object is missing!");
      setStatus("Error: DB Missing");
      return;
    }

    console.log("[Firestore] Starting listener on collection 'test_items'...");
    // Attempt to connect to Firestore and listen for changes
    try {
      const q = query(collection(db, "test_items"), orderBy("createdAt", "desc"));
      
      const unsubscribe = onSnapshot(q, (snapshot) => {
        console.log("[Firestore] Snapshot received! Size:", snapshot.size);
        const itemsData: Item[] = [];
        snapshot.forEach((doc) => {
          console.log("[Firestore] Doc found:", doc.id);
          itemsData.push({ id: doc.id, text: doc.data().text });
        });
        setItems(itemsData);
        setError(null);
        setStatus("Connected");
      }, (err) => {
        console.error("[Firestore] Snapshot error callback:", err);
        setError(err.message);
        setStatus("Error: " + err.code);
      });

      return () => {
        console.log("[Firestore] Unsubscribing...");
        unsubscribe();
      };
    } catch (err: any) {
      console.error("[Firestore] Catch block error:", err);
      setError(err.message || "Failed to initialize Firebase.");
      setStatus("Error: Catch");
    }
  }, []);

  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    try {
      console.log("[Firestore] Adding document...");
      await addDoc(collection(db, "test_items"), {
        text: inputValue,
        createdAt: serverTimestamp(),
      });
      setInputValue("");
    } catch (err: any) {
      console.error("[Firestore] Add document error: ", err);
      setError(err.message);
    }
  };

  const testPing = async () => {
    try {
      console.log("[Firestore] Sending test ping...");
      await addDoc(collection(db, "pings"), {
        timestamp: serverTimestamp(),
        source: "emulator-test"
      });
      alert("Ping successful! Check Firestore.");
    } catch (err: any) {
      console.error("[Firestore] Ping error:", err);
      alert("Ping failed: " + err.message);
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-gray-50 text-gray-900 font-sans sm:p-10 p-4">
      <main className="max-w-md w-full mx-auto bg-white rounded-xl shadow-md overflow-hidden p-6 mt-10">
        <h1 className="text-2xl font-bold text-center mb-2 text-blue-600">
          Capacitor Firestore Testing
        </h1>

        <div className="text-center mb-6">
          <span className={`text-xs px-2 py-1 rounded-full font-medium ${
            status === "Connected" ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"
          }`}>
            Status: {status}
          </span>
          <button onClick={testPing} className="ml-4 text-[10px] text-gray-400 underline uppercase tracking-widest hover:text-blue-500">
            Send Test Ping
          </button>
        </div>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4 text-sm">
            <strong>Error: </strong> {error}
          </div>
        )}

        <form onSubmit={handleAddItem} className="flex gap-2 mb-6">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Enter a test item..."
            className="flex-1 border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="submit"
            className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
          >
            Add
          </button>
        </form>

        <div className="border border-gray-200 rounded-lg overflow-hidden">
          <ul className="divide-y divide-gray-200 h-64 overflow-y-auto">
            {items.length === 0 ? (
              <li className="p-4 text-center text-gray-500 text-sm">
                No items yet. Add one above!
              </li>
            ) : (
              items.map((item) => (
                <li key={item.id} className="p-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
                  <span className="text-gray-800">{item.text}</span>
                </li>
              ))
            )}
          </ul>
        </div>
        
        <p className="text-center text-xs text-gray-400 mt-6">
          Changes here should instantly sync across all connected devices via Firestore.
        </p>
      </main>
    </div>
  );
}
