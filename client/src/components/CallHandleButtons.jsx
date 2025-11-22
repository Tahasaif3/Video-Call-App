// components/CallButtons.jsx
import MicOffIcon from '@mui/icons-material/MicOff';
import KeyboardVoiceIcon from '@mui/icons-material/KeyboardVoice';
import VideocamIcon from '@mui/icons-material/Videocam';
import VideocamOffIcon from '@mui/icons-material/VideocamOff';
import CallEndIcon from '@mui/icons-material/CallEnd';

const CallHandleButtons = ({
  isAudioMute,
  isVideoOnHold,
  onToggleAudio,
  onToggleVideo,
  onEndCall,
}) => (
  <div className="absolute bottom-6 w-full flex justify-center px-4">
    <div className="backdrop-blur-xl bg-white/10 border border-white/20 shadow-lg rounded-full px-6 py-3 flex items-center gap-6">
      
      {/* Audio Button */}
      <button
        onClick={onToggleAudio}
        className="w-14 h-14 flex items-center justify-center rounded-full 
        bg-blue-600 text-white shadow-md transition-all duration-300
        hover:bg-blue-500 hover:scale-105 active:scale-95"
      >
        {isAudioMute ? (
          <MicOffIcon fontSize="large" />
        ) : (
          <KeyboardVoiceIcon fontSize="large" />
        )}
      </button>

      {/* Video Button */}
      <button
        onClick={onToggleVideo}
        className="w-14 h-14 flex items-center justify-center rounded-full 
        bg-blue-600 text-white shadow-md transition-all duration-300
        hover:bg-blue-500 hover:scale-105 active:scale-95"
      >
        {isVideoOnHold ? (
          <VideocamOffIcon fontSize="large" />
        ) : (
          <VideocamIcon fontSize="large" />
        )}
      </button>

      {/* End Call Button */}
      <button
        onClick={onEndCall}
        className="w-16 h-16 flex items-center justify-center rounded-full 
        bg-red-600 text-white shadow-lg transition-all duration-300
        hover:bg-red-500 hover:scale-110 active:scale-95"
      >
        <CallEndIcon fontSize="large" />
      </button>

    </div>
  </div>
);

export default CallHandleButtons;
