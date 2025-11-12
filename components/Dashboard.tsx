import React, { useState, useEffect, useCallback } from 'react';
import { supabase } from '../services/supabaseClient';
import { Session } from '@supabase/supabase-js';
import { Profile } from '../types';
// FIX: Imported QRCodeCanvas as QRCode to resolve JSX component type error.
import { QRCodeCanvas as QRCode } from 'qrcode.react';

interface DashboardProps {
  session: Session;
}

const Dashboard: React.FC<DashboardProps> = ({ session }) => {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProfile = useCallback(async () => {
    try {
      setLoading(true);
      const { user } = session;
      if (!user) throw new Error("No user session found.");

      const { data, error, status } = await supabase
        .from('users')
        .select(`id, balance, qr_id, email`)
        .eq('id', user.id)
        .single();

      if (error && status !== 406) {
        throw error;
      }

      if (data) {
        setProfile(data);
      } else {
         setError("Profile not found. It may be created shortly after signup.");
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [session]);

  useEffect(() => {
    fetchProfile();

    const channel = supabase
      .channel(`public:users:id=eq.${session.user.id}`)
      .on<Profile>(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'users', filter: `id=eq.${session.user.id}` },
        (payload) => {
          console.log('Real-time update received:', payload);
          setProfile(payload.new as Profile);
        }
      )
      .subscribe();

    // Cleanup subscription on component unmount
    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchProfile, session.user.id]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  const Card: React.FC<{ title: string; children: React.ReactNode; className?: string }> = ({ title, children, className }) => (
    <div className={`bg-base-200 p-6 rounded-lg shadow-lg ${className}`}>
        <h2 className="text-xl font-semibold text-content-200 mb-4">{title}</h2>
        {children}
    </div>
  );

  return (
    <div className="min-h-screen bg-base-100 p-4 sm:p-6 lg:p-8">
      <header className="max-w-7xl mx-auto flex justify-between items-center mb-8">
        <div>
           <h1 className="text-2xl sm:text-3xl font-bold text-content-100">Dashboard</h1>
           <p className="text-content-200 truncate max-w-xs sm:max-w-sm">{session.user.email}</p>
        </div>
        <button
          onClick={handleLogout}
          className="px-4 py-2 font-semibold text-white bg-red-600 rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-base-100 focus:ring-red-500 transition-colors"
        >
          Logout
        </button>
      </header>

      <main className="max-w-7xl mx-auto">
        {loading && <div className="text-center text-xl">Loading your profile...</div>}
        {error && <div className="text-center text-red-400 bg-base-200 p-4 rounded-lg">{error}</div>}
        
        {profile && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="md:col-span-1">
                    <Card title="Your QR Code">
                        <div className="bg-white p-4 rounded-md flex justify-center">
                           <QRCode
                                value={profile.qr_id}
                                size={256}
                                level="H"
                                includeMargin={true}
                           />
                        </div>
                         <p className="text-xs text-content-200 mt-4 text-center break-all">{profile.qr_id}</p>
                    </Card>
                </div>
                <div className="md:col-span-2">
                    <Card title="Account Details">
                        <div className="space-y-4">
                            <div className="flex justify-between items-center bg-base-300 p-4 rounded-md">
                                <span className="text-content-200">Balance</span>
                                <span className="text-3xl font-bold text-brand-primary">
                                    {new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(profile.balance)}
                                </span>
                            </div>
                            <div className="bg-base-300 p-4 rounded-md">
                                <span className="text-content-200 block mb-1">Email</span>
                                <span className="text-lg text-content-100">{profile.email}</span>
                            </div>
                        </div>
                    </Card>
                </div>
            </div>
        )}
      </main>
    </div>
  );
};

export default Dashboard;