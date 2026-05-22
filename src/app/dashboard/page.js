'use client';

import { useUser } from '@clerk/nextjs';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import Image from 'next/image';
import axios from 'axios';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { AlarmClock, CheckCircle2, BarChart2, ArrowRight } from 'lucide-react';
import { Loader2Icon } from 'lucide-react';
import ProtectedRoute from '../components/ProtectedRoute';
import Navbar from '../components/Navbar';
import Link from 'next/link';

export default function Dashboard() {
  const { user } = useUser();
  const [reminders, setReminders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [participationCount, setParticipationCount] = useState(null);

  const reminderTypes = [
    { type: '1hrBefore', label: '1 Hour Before', icon: <AlarmClock className="w-4 h-4 mr-2" /> },
    { type: '6amDayOf', label: '24 Hours Before', icon: <AlarmClock className="w-4 h-4 mr-2" /> },
  ];

  const fetchReminders = async () => {
    if (!user) return;
    try {
      const res = await axios.post('/api/get-auto-reminder', { userid: user.id });
      setReminders(res.data.reminders || []);
    } catch {
      toast.error('Failed to fetch reminders');
    } finally {
      setLoading(false);
    }
  };

  const fetchParticipationCount = async () => {
    if (!user) return;
    try {
      const res = await axios.post('/api/get-participated', { userid: user.id });
      setParticipationCount((res.data.participations || []).length);
    } catch {
      // silently ignore
    }
  };

  const toggleReminder = async (type, label) => {
    const isSet = reminders.find((r) => r.type === type);
    const route = isSet ? 'remove-auto-reminder' : 'set-auto-reminder';
    setLoading(true);
    try {
      await axios.post(`/api/${route}`, {
        userid: user.id,
        email: user.primaryEmailAddress.emailAddress,
        type,
      });
      toast.success(isSet ? `Removed: ${label}` : `Set: ${label}`);
      fetchReminders();
    } catch {
      toast.error('Error updating reminder');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchReminders();
      fetchParticipationCount();
    }
  }, [user]);

  if (!user) return null;

  return (
    <ProtectedRoute>
      <Navbar />
      <div className="flex justify-center pt-10 min-h-screen items-start pb-10">
        <div className="flex flex-col items-center gap-6 max-w-md w-full mx-4">

          {/* Profile Card */}
          <div className="py-10 px-4 flex flex-col items-center w-full
            bg-white/10 dark:bg-black/20 backdrop-blur-md rounded-2xl shadow-xl border border-white/20">

            <div className="bg-gradient-to-r from-teal-500 to-pink-500 p-1 rounded-full mb-6 shadow-lg">
              <Image
                src={user?.imageUrl}
                alt="User"
                width={100}
                height={100}
                className="rounded-full border-4 border-white"
              />
            </div>

            <h1 className="text-2xl font-bold text-black dark:text-white">{user?.fullName || 'User'}</h1>
            <p className="text-sm text-black dark:text-gray-300 mb-8">
              {user?.primaryEmailAddress.emailAddress}
            </p>

            {/* Reminder Buttons */}
            <h2 className="text-lg font-semibold mb-4 text-black dark:text-white">
              Set Up Auto Reminders
            </h2>
            <div className="w-full space-y-4">
              {reminderTypes.map(({ type, label, icon }) => {
                const isActive = reminders.some((r) => r.type === type);
                return (
                  <Button
                    key={type}
                    onClick={() => toggleReminder(type, label)}
                    disabled={loading}
                    className={`w-full flex items-center justify-center cursor-pointer transition-all font-medium rounded-xl text-sm py-2 ${
                      isActive
                        ? 'bg-green-600 hover:bg-green-700 text-white'
                        : 'bg-white text-gray-900 hover:bg-gray-100 dark:bg-gray-800 dark:text-white dark:hover:bg-gray-700'
                    }`}
                  >
                    {icon}
                    {label} {isActive && <CheckCircle2 className="ml-2 w-4 h-4" />}
                  </Button>
                );
              })}
            </div>
          </div>

          {/* Analytics Summary Card */}
          <Link href="/analytics" className="w-full">
            <div className="w-full bg-gradient-to-r from-indigo-500/20 to-purple-500/20 border border-indigo-500/30
              rounded-2xl p-5 flex items-center justify-between shadow-lg hover:border-indigo-400/60 transition cursor-pointer">
              <div className="flex items-center gap-4">
                <div className="bg-indigo-500/20 p-3 rounded-xl">
                  <BarChart2 className="w-6 h-6 text-indigo-400" />
                </div>
                <div>
                  <div className="text-white font-semibold">Your Analytics</div>
                  <div className="text-gray-400 text-sm">
                    {participationCount === null
                      ? 'Loading...'
                      : participationCount === 0
                      ? 'No participations yet'
                      : `${participationCount} contest${participationCount !== 1 ? 's' : ''} participated`}
                  </div>
                </div>
              </div>
              <ArrowRight className="w-5 h-5 text-indigo-400" />
            </div>
          </Link>

        </div>
      </div>

      <ToastContainer
        autoClose={1500}
        pauseOnHover
        draggable
        theme="dark"
        position="top-center"
        toastStyle={{
          background: '#1f2937',
          color: '#fff',
          borderRadius: '0.75rem',
          boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
        }}
      />
    </ProtectedRoute>
  );
}
