"use client";
import { useEffect, useState } from "react";
// import { collection, query, where, limit, onSnapshot } from "firebase/firestore";
// import { db } from "@/lib/firebase";
import { supabase } from "@/lib/supabase";

export function useProfile(publicId) {
  const [profile, setProfile] = useState(null); // null = loading, false = not found
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!publicId) return;
  
    // Fetch initial profile
    const fetchProfile = async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('public_id', publicId)
        .single();
  
      if (data) setProfile(data);
      else setProfile(false);
    };
  
    fetchProfile();
  
    // Realtime subscription
    const channel = supabase
      .channel('public:profiles')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'profiles',
          filter: `public_id=eq.${publicId}`,
        },
        (payload) => {
          setProfile(payload.new);
        }
      )
      .subscribe();
  
    return () => {
      supabase.removeChannel(channel);
    };
  }, [publicId]);

  return { profile, error, loading: profile === null && !error };
}
