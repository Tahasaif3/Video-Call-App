import { useSocket } from '@/context/SocketProvider';
import { useRouter } from 'next/router';
import React, { useCallback, useEffect, useState } from 'react';
import VideoCallIcon from '@mui/icons-material/VideoCall';
import EmailIcon from '@mui/icons-material/Email';
import MeetingRoomIcon from '@mui/icons-material/MeetingRoom';

// Add this CSS in your global CSS file (e.g., globals.css or layout.module.css)
// OR use <style jsx> if preferred (shown below with <style> tag)
const LobbyScreen = () => {
  const [email, setEmail] = useState('');
  const [room, setRoom] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const socket = useSocket();
  const router = useRouter();

  const handleSubmitForm = useCallback(
    (e) => {
      e.preventDefault();
      setIsSubmitting(true);
      socket.emit('room:join', { email, room });
    },
    [email, room, socket]
  );

  const handleJoinRoom = useCallback(
    (data) => {
      setIsSubmitting(false);
      router.push(`/room/${data.room}`);
    },
    [router]
  );

  useEffect(() => {
    socket.on('room:join', handleJoinRoom);
    return () => {
      socket.off('room:join', handleJoinRoom);
    };
  }, [socket, handleJoinRoom]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-indigo-50 via-white to-cyan-50 p-4 relative overflow-hidden">
      {/* Floating Blob Background (Pure CSS) */}
      <div className="absolute top-1/4 -left-20 w-72 h-72 bg-indigo-300 rounded-full mix-blend-multiply filter blur-3xl opacity-40 animate-blob"></div>
      <div className="absolute top-1/3 -right-20 w-80 h-80 bg-cyan-300 rounded-full mix-blend-multiply filter blur-3xl opacity-40 animate-blob animation-delay-2000"></div>
      <div className="absolute bottom-10 left-1/2 transform -translate-x-1/2 w-64 h-64 bg-purple-300 rounded-full mix-blend-multiply filter blur-3xl opacity-40 animate-blob animation-delay-4000"></div>

      {/* Hero Branding */}
      <div className="text-center mb-10 z-10">
        <div className="flex items-center justify-center gap-3 flex-wrap">
          <h1 className="text-4xl md:text-5xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 via-purple-500 to-cyan-500 animate-gradient">
            Peer
            <span className="inline-block mx-1 animate-pulse-slow text-black">Link</span>
          </h1>
          <div className="animate-bounce-slow">
            <VideoCallIcon
              sx={{
                fontSize: { xs: 44, sm: 52 },
                color: '#8b5cf6',
              }}
            />
          </div>
        </div>

        <p className="mt-4 text-lg text-gray-600 max-w-2xl px-2">
          Instant, secure peer-to-peer video calls — no accounts, no downloads.
          <br />
          <span className="font-medium text-indigo-600">Powered by WebRTC.</span>
        </p>
      </div>

      {/* Join Form Card */}
      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg border border-gray-100 z-10 overflow-hidden transition-all hover:shadow-xl">
        <div className="p-6 md:p-8">
          <h2 className="text-2xl font-bold text-center text-gray-800 mb-6">
            Join a Meeting
          </h2>

          <form onSubmit={handleSubmitForm} className="space-y-5">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
                <EmailIcon fontSize="small" />
              </div>
              <input
                type="email"
                id="email"
                required
                value={email}
                autoComplete="off"
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Your email"
                className="w-full pl-10 pr-4 py-3.5 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition"
              />
            </div>

            <div className="relative">
              <div className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
                <MeetingRoomIcon fontSize="small" />
              </div>
              <input
                type="text"
                id="room"
                required
                value={room}
                autoComplete="off"
                onChange={(e) => setRoom(e.target.value)}
                placeholder="Room ID (e.g., LINK789)"
                className="w-full pl-10 pr-4 py-3.5 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition"
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className={`w-full py-3.5 px-4 rounded-xl font-semibold text-white transition-all duration-200 ${
                isSubmitting
                  ? 'bg-indigo-400 cursor-not-allowed'
                  : 'bg-indigo-600 hover:bg-indigo-700 active:scale-[0.98] shadow-md hover:shadow-lg'
              }`}
            >
              {isSubmitting ? 'Connecting...' : 'Join Meeting'}
            </button>
          </form>
        </div>
        <div className="bg-gray-50 px-6 py-3 text-center text-sm text-gray-500 border-t border-gray-100">
          End-to-end encrypted • No data stored
        </div>
      </div>

      {/* Embedded CSS for animations (you can move to global CSS if preferred) */}
      <style jsx global>{`
        @keyframes gradient-move {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }

        @keyframes blob {
          0% { transform: translate(0px, 0px) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
          100% { transform: translate(0px, 0px) scale(1); }
        }

        @keyframes pulse-slow {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.85; }
        }

        @keyframes bounce-slow {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-8px); }
        }

        .animate-gradient {
          background-size: 200% 200%;
          animation: gradient-move 6s ease infinite;
        }

        .animate-blob {
          animation: blob 18s infinite;
        }

        .animation-delay-2000 {
          animation-delay: 2s;
        }

        .animation-delay-4000 {
          animation-delay: 4s;
        }

        .animate-pulse-slow {
          animation: pulse-slow 3s ease-in-out infinite;
        }

        .animate-bounce-slow {
          animation: bounce-slow 2.5s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
};

export default LobbyScreen;