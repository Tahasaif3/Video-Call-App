import ReactPlayer from 'react-player';

const VideoPlayer = ({ stream, isAudioMute, name }) => {
    const myStream = name === "My Stream";

    return (
        <div className="relative">
            <div
                className={
                    myStream
                        ? "flex flex-col items-center justify-center absolute top-3 right-3 z-20"
                        : "px-2"
                }
            >
                {/* Name Label */}
                <div
                    className={`px-3 py-1 mb-2 rounded-xl backdrop-blur-md bg-white/10 border border-white/20 shadow-sm 
                                text-sm md:text-lg font-semibold font-poppins text-white`}
                >
                    {name}
                </div>

                {/* Video Wrapper with Modern UI */}
                <div
                    className={`relative overflow-hidden rounded-3xl backdrop-blur-lg bg-black/20 shadow-xl border border-white/10
                        transition-all duration-300
                        ${myStream
                            ? "mxs:w-[80px] mxs:h-[120px] msm:w-[110px] msm:h-[150px] mmd:w-[150px] md:w-[220px] lg:w-[300px]"
                            : "mxs:h-[420px] mss:h-[480px] mmd:h-[560px] md:w-[900px] md:h-[520px]"
                        }`}
                >
                    <ReactPlayer
                        url={stream}
                        playing
                        muted={isAudioMute}
                        height="100%"
                        width="100%"
                        style={{
                            transform: "scaleX(-1)",
                        }}
                    />
                </div>
            </div>
        </div>
    );
};

export default VideoPlayer;
