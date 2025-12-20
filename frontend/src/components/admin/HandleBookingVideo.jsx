import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import { toast } from 'react-toastify';
import { Youtube, Save, Play, Monitor, Info } from 'lucide-react';

const HandleBookingVideo = () => {
    const [videoUrl, setVideoUrl] = useState('');
    const [loading, setLoading] = useState(false);
    const [fetchLoading, setFetchLoading] = useState(true);

    useEffect(() => {
        const fetchSettings = async () => {
            try {
                const { data } = await api.get('/api/admin/settings');
                if (data && data.bookingVideoUrl) {
                    setVideoUrl(data.bookingVideoUrl);
                }
            } catch (error) {
                console.error('Failed to fetch video settings');
            } finally {
                setFetchLoading(false);
            }
        };
        fetchSettings();
    }, []);

    const handleSave = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await api.put('/api/admin/settings', { bookingVideoUrl: videoUrl });
            toast.success('Booking video URL updated successfully!');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to update video URL');
        } finally {
            setLoading(false);
        }
    };

    // Extract Video ID Helper
    const getVideoId = (url) => {
        const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
        const match = url?.match(regExp);
        return (match && match[2].length === 11) ? match[2] : null;
    };

    const videoId = getVideoId(videoUrl);

    if (fetchLoading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-orange-500"></div>
            </div>
        );
    }

    return (
        <div className="bg-gray-900 p-6 md:p-8 rounded-2xl border border-gray-800 shadow-2xl max-w-4xl mx-auto">
            <div className="flex items-center gap-4 mb-8">
                <div className="p-3 bg-red-500/10 rounded-xl">
                    <Youtube className="text-red-500" size={32} />
                </div>
                <div>
                    <h2 className="text-2xl font-bold text-white">Handle Booking Video</h2>
                    <p className="text-gray-400">Manage the YouTube video displayed on the Home page</p>
                </div>
            </div>

            <form onSubmit={handleSave} className="space-y-8">
                <div className="bg-gray-800/50 p-6 rounded-xl border border-gray-700/50">
                    <label className="block text-sm font-semibold text-gray-300 mb-3 flex items-center gap-2">
                        <Youtube size={18} className="text-red-500" />
                        YouTube Video URL
                    </label>
                    <div className="relative">
                        <input
                            type="text"
                            value={videoUrl}
                            onChange={(e) => setVideoUrl(e.target.value)}
                            placeholder="https://www.youtube.com/watch?v=..."
                            className="w-full bg-gray-900 border border-gray-700 text-white p-4 rounded-xl focus:outline-none focus:border-red-500 transition-all pl-12"
                            required
                        />
                        <Monitor className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={20} />
                    </div>
                    <div className="mt-3 flex items-start gap-2 text-gray-500 text-xs italic">
                        <Info size={14} className="mt-0.5 flex-shrink-0" />
                        <p>Paste the full YouTube URL here (e.g., https://www.youtube.com/watch?v=dQw4w9WgXcQ). We'll automatically extract the ID for the player.</p>
                    </div>
                </div>

                {videoId && (
                    <div className="bg-gray-800/30 p-6 rounded-xl border border-gray-700/50">
                        <h3 className="text-gray-300 font-bold mb-4 flex items-center gap-2">
                            <Play size={18} className="text-green-500" />
                            Video Preview
                        </h3>
                        <div className="aspect-video w-full rounded-xl overflow-hidden border border-gray-700 shadow-xl">
                            <iframe
                                src={`https://www.youtube.com/embed/${videoId}`}
                                title="YouTube video player"
                                frameBorder="0"
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                allowFullScreen
                                className="w-full h-full"
                            ></iframe>
                        </div>
                    </div>
                )}

                <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-3 transition-all transform hover:-translate-y-1 disabled:opacity-50 disabled:transform-none shadow-lg shadow-red-600/20"
                >
                    {loading ? (
                        <>
                            <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-white"></div>
                            Updating...
                        </>
                    ) : (
                        <>
                            <Save size={20} />
                            Save Configuration
                        </>
                    )}
                </button>
            </form>
        </div>
    );
};

export default HandleBookingVideo;
