import { useSocket } from '@/context/SocketProvider';
import { useRouter } from 'next/router';
import React, { useCallback, useEffect, useState } from 'react';
import peer from '@/service/peer';
import CallIcon from '@mui/icons-material/Call';
import VideoCallIcon from '@mui/icons-material/VideoCall';
import VideoPlayer from '@/components/VideoPlayer';
import CallHandleButtons from '@/components/CallHandleButtons';

const RoomPage = () => {
    const socket = useSocket();
    const [remoteSocketId, setRemoteSocketId] = useState(null);
    const [myStream, setMyStream] = useState(null);
    const [remoteStream, setRemoteStream] = useState(null);
    const [isAudioMute, setIsAudioMute] = useState(false);
    const [isVideoOnHold, setIsVideoOnHold] = useState(false);
    const [callButton, setCallButton] = useState(true);
    const [isSendButtonVisible, setIsSendButtonVisible] = useState(true);

    const handleUserJoined = useCallback(({ email, id }) => {
        setRemoteSocketId(id);
    }, []);

    const handleIncomingCall = useCallback(async ({ from, offer }) => {
        setRemoteSocketId(from);
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: true });
        setMyStream(stream);

        const ans = await peer.getAnswer(offer);
        socket.emit("call:accepted", { to: from, ans });
    }, [socket]);

    const sendStreams = useCallback(() => {
        for (const track of myStream.getTracks()) {
            peer.peer.addTrack(track, myStream);
        }
        setIsSendButtonVisible(false);
    }, [myStream]);

    const handleCallAccepted = useCallback(({ from, ans }) => {
        peer.setLocalDescription(ans);
        sendStreams();
    }, [sendStreams]);

    const handleNegoNeededIncoming = useCallback(async ({ from, offer }) => {
        const ans = await peer.getAnswer(offer);
        socket.emit("peer:nego:done", { to: from, ans });
    }, [socket]);

    const handleNegoNeeded = useCallback(async () => {
        const offer = await peer.getOffer();
        socket.emit("peer:nego:needed", { offer, to: remoteSocketId });
    }, [remoteSocketId, socket]);

    const handleNegoFinal = useCallback(async ({ ans }) => {
        await peer.setLocalDescription(ans);
    }, []);

    useEffect(() => {
        peer.peer.addEventListener("negotiationneeded", handleNegoNeeded);
        return () => peer.peer.removeEventListener("negotiationneeded", handleNegoNeeded);
    }, [handleNegoNeeded]);

    useEffect(() => {
        peer.peer.addEventListener("track", ev => {
            setRemoteStream(ev.streams[0]);
        });
    }, []);

    useEffect(() => {
        socket.on("user:joined", handleUserJoined);
        socket.on("incoming:call", handleIncomingCall);
        socket.on("call:accepted", handleCallAccepted);
        socket.on("peer:nego:needed", handleNegoNeededIncoming);
        socket.on("peer:nego:final", handleNegoFinal);

        return () => {
            socket.off("user:joined", handleUserJoined);
            socket.off("incoming:call", handleIncomingCall);
            socket.off("call:accepted", handleCallAccepted);
            socket.off("peer:nego:needed", handleNegoNeededIncoming);
            socket.off("peer:nego:final", handleNegoFinal);
        };
    }, [
        socket,
        handleUserJoined,
        handleIncomingCall,
        handleCallAccepted,
        handleNegoNeededIncoming,
        handleNegoFinal
    ]);

    useEffect(() => {
        socket.on("call:end", ({ from }) => {
            if (from === remoteSocketId) {
                peer.peer.close();
                if (myStream) myStream.getTracks().forEach(t => t.stop());

                setMyStream(null);
                setRemoteStream(null);
                setRemoteSocketId(null);
            }
        });

        return () => socket.off("call:end");
    }, [remoteSocketId, myStream, socket]);

    useEffect(() => {
        socket.on("call:initiated", ({ from }) => {
            if (from === remoteSocketId) setCallButton(false);
        });

        return () => socket.off("call:initiated");
    }, [socket, remoteSocketId]);

    const handleCallUser = useCallback(async () => {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: true });

        if (isAudioMute) stream.getAudioTracks().forEach(t => t.enabled = false);
        if (isVideoOnHold) stream.getVideoTracks().forEach(t => t.enabled = false);

        const offer = await peer.getOffer();
        socket.emit("user:call", { to: remoteSocketId, offer });

        setMyStream(stream);
        setCallButton(false);

        socket.emit("call:initiated", { to: remoteSocketId });
    }, [remoteSocketId, socket, isAudioMute, isVideoOnHold]);

    const handleToggleAudio = () => {
        peer.toggleAudio();
        setIsAudioMute(prev => !prev);
    };

    const handleToggleVideo = () => {
        peer.toggleVideo();
        setIsVideoOnHold(prev => !prev);
    };

    const handleEndCall = useCallback(() => {
        peer.peer.close();
        if (myStream) myStream.getTracks().forEach(t => t.stop());
        setMyStream(null);
        setRemoteStream(null);

        if (remoteSocketId) socket.emit("call:end", { to: remoteSocketId });
        setRemoteSocketId(null);
    }, [myStream, remoteSocketId, socket]);

    const router = useRouter();
    const { slug } = router.query;

    return (
        <div className="flex flex-col items-center justify-center w-screen h-screen overflow-hidden
            bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white relative">

            <title>Room No. {slug}</title>

            {/* Modern Title */}
            <h1 className="absolute top-4 left-6 font-josefin text-4xl tracking-tight flex items-center gap-2
                drop-shadow-lg">
                Video
                <VideoCallIcon sx={{ fontSize: 48, color: 'rgb(60,240,80)' }} />
                Peers
            </h1>

            {/* Status Badge */}
            <h4 className="mt-20 mb-6 px-6 py-2 rounded-full backdrop-blur-xl bg-white/10 border border-white/20
                shadow-md text-center text-lg md:text-xl font-semibold">
                {remoteSocketId ? "Connected With Remote User!" : "No One In Room"}
            </h4>

            {/* Send Stream Button */}
            {(remoteStream && remoteSocketId && isSendButtonVisible) && (
                <button
                    className="px-6 py-2 bg-green-600 hover:bg-green-500 transition rounded-xl shadow-md mb-4"
                    onClick={sendStreams}
                >
                    Send Stream
                </button>
            )}

            {/* Call Button */}
            {(remoteSocketId && callButton && !remoteStream) && (
                <button
                    className="px-8 py-3 bg-green-600 hover:bg-green-500 text-xl rounded-2xl shadow-lg flex items-center gap-2
                        animate-pulse"
                    onClick={handleCallUser}
                >
                    Call <CallIcon fontSize="medium" />
                </button>
            )}

            {/* Video Players */}
            <div className="flex flex-col w-full items-center justify-center gap-6 overflow-hidden mt-4">
                {myStream && <VideoPlayer stream={myStream} name="My Stream" isAudioMute={isAudioMute} />}
                {remoteStream && <VideoPlayer stream={remoteStream} name="Remote Stream" isAudioMute={isAudioMute} />}
            </div>

            {/* Controls */}
            {myStream && remoteStream && !isSendButtonVisible && (
                <CallHandleButtons
                    isAudioMute={isAudioMute}
                    isVideoOnHold={isVideoOnHold}
                    onToggleAudio={handleToggleAudio}
                    onToggleVideo={handleToggleVideo}
                    onEndCall={handleEndCall}
                />
            )}
        </div>
    );
}

export default RoomPage;
