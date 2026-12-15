"use client";
import { useEffect, useState } from "react";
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

      if (error) {
        setError(error);
        setProfile(false);
      } else if (data) {
        setProfile(data);
      } else {
        setProfile(false);
      }
    };

    fetchProfile();

    // Realtime subscription with unique channel per publicId
    const channelName = `public:profiles:${publicId}_${Date.now()}`;
    const channel = supabase
      .channel(channelName)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'profiles',
          filter: `public_id=eq.${publicId}`,
        },
        (payload) => {
          console.log("Realtime profile update received:", payload);
          if (payload.new) {
            setProfile(payload.new);
          }
        }
      )
      .subscribe((status) => {
        console.log("Supabase realtime subscription status:", status);
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [publicId]);

  return { profile, error, loading: profile === null && !error };
}
