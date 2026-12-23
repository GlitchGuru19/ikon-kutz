import { createContext, useContext, useEffect, useState } from "react";
import { EMPTY_BARBER_PROFILE } from "@/config/barber";
import type { BarberProfile } from "@/config/barber";
import { getBarberProfile } from "@/lib/barberProfile";

interface BarberProfileContextValue {
  profile: BarberProfile;
  loading: boolean;
  refresh: () => Promise<void>;
}

const BarberProfileContext = createContext<BarberProfileContextValue>({
  profile: EMPTY_BARBER_PROFILE,
  loading: true,
  refresh: async () => {},
});

export function BarberProfileProvider({ children }: { children: React.ReactNode }) {
  const [profile, setProfile] = useState(EMPTY_BARBER_PROFILE);
  const [loading, setLoading] = useState(true);

  async function refresh(): Promise<void> {
    try {
      setProfile(await getBarberProfile());
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { void refresh(); }, []);

  return (
    <BarberProfileContext.Provider value={{ profile, loading, refresh }}>
      {children}
    </BarberProfileContext.Provider>
  );
}

export function useBarberProfile(): BarberProfileContextValue {
  return useContext(BarberProfileContext);
}