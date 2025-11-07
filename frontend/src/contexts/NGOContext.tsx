import { createContext, useContext, useEffect, useState, ReactNode } from "react";

interface NGO {
  _id: string;
  name: string;
  email: string;
  address: string;
  phone: string;
  isVerified: boolean;
  registrationNumber?: string;
  documents?: string[];
}

interface NGOContextType {
  ngo: NGO | null;
  loading: boolean;
  refreshNGO: () => Promise<void>;
}

const NGOContext = createContext<NGOContextType | undefined>(undefined);

export const NGOProvider = ({ children }: { children: ReactNode }) => {
  const [ngo, setNGO] = useState<NGO | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchNGO = async () => {
    try {
      const res = await fetch("/api/ngo/me", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to load NGO profile");
      const data = await res.json();
      setNGO(data);
    } catch (err) {
      console.error("NGO fetch error:", err);
      setNGO(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNGO();
  }, []);

  return (
    <NGOContext.Provider value={{ ngo, loading, refreshNGO: fetchNGO }}>
      {children}
    </NGOContext.Provider>
  );
};

export const useNGO = () => {
  const context = useContext(NGOContext);
  if (!context) {
    throw new Error("useNGO must be used within NGOProvider");
  }
  return context;
};
