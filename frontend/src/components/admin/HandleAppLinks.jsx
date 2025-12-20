import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import { toast } from 'react-toastify';
import { Save, Smartphone, Download } from 'lucide-react';

const HandleAppLinks = () => {
    const [androidAppLink, setAndroidAppLink] = useState('');
    const [iosAppLink, setIosAppLink] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchSettings();
    }, []);

    const fetchSettings = async () => {
        try {
            const { data } = await api.get('/api/admin/settings');
            if (data) {
                setAndroidAppLink(data.androidAppLink || '');
                setIosAppLink(data.iosAppLink || '');
            }
        } catch (error) {
            console.error("Failed to fetch settings", error);
            toast.error("Failed to load App Link settings");
        }
    };

    const handleUpdate = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await api.put('/api/admin/settings', { androidAppLink, iosAppLink });
            toast.success('App links updated successfully!');
        } catch (error) {
            console.error("Update failed", error);
            toast.error("Failed to update app links");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 shadow-xl max-w-2xl mx-auto">
            <div className="flex items-center gap-3 mb-6 border-b border-gray-700 pb-4">
                <div className="bg-blue-500/20 p-3 rounded-full">
                    <Smartphone className="text-blue-500" size={24} />
                </div>
                <div>
                    <h2 className="text-2xl font-bold text-white">Handle App Links</h2>
                    <p className="text-gray-400 text-sm">Manage the download links for Android and iOS apps.</p>
                </div>
            </div>

            <form onSubmit={handleUpdate} className="space-y-6">
                <div>
                    <label className="block text-gray-300 font-semibold mb-2">Android App Link</label>
                    <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                            <Download size={18} />
                        </span>
                        <input
                            type="text"
                            value={androidAppLink}
                            onChange={(e) => setAndroidAppLink(e.target.value)}
                            placeholder="https://play.google.com/store/apps/details?id=..."
                            className="w-full bg-gray-700 text-white pl-10 pr-4 py-3 rounded-lg border border-gray-600 focus:outline-none focus:border-blue-500 transition"
                        />
                    </div>
                </div>

                <div>
                    <label className="block text-gray-300 font-semibold mb-2">iOS App Link</label>
                    <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                            <Download size={18} />
                        </span>
                        <input
                            type="text"
                            value={iosAppLink}
                            onChange={(e) => setIosAppLink(e.target.value)}
                            placeholder="https://apps.apple.com/app/..."
                            className="w-full bg-gray-700 text-white pl-10 pr-4 py-3 rounded-lg border border-gray-600 focus:outline-none focus:border-blue-500 transition"
                        />
                    </div>
                </div>

                <div className="bg-gray-700/50 p-4 rounded-lg border border-gray-600">
                    <h4 className="font-bold text-orange-400 mb-2">Note:</h4>
                    <p className="text-gray-300 text-sm">
                        These links will be used in the "Get the App" section on the Home page.
                        If a link is left empty, the button may not function as expected or should be handled by the frontend to not show/disable.
                    </p>
                </div>

                <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg flex items-center justify-center gap-2 transition disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-blue-500/20"
                >
                    {loading ? (
                        <span className="animate-pulse">Updating...</span>
                    ) : (
                        <>
                            <Save size={20} /> Save Configuration
                        </>
                    )}
                </button>
            </form>

            <div className="mt-10 pt-6 border-t border-gray-700">
                <h3 className="text-gray-300 font-bold mb-4 flex items-center gap-2 text-sm uppercase tracking-wider">
                    <Smartphone size={16} className="text-blue-500" />
                    Live Preview
                </h3>
                <div className="bg-gray-900 p-6 rounded-xl border border-gray-700 flex flex-col sm:flex-row gap-4 justify-center items-center">
                    <div className={`flex items-center gap-3 bg-black border border-gray-800 text-white px-5 py-2 rounded-xl opacity-${androidAppLink ? '100' : '40'} transition-opacity`}>
                        <div className="text-green-500">
                            <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor">
                                <path d="M17.523 15.3414L20.355 18.1734L11.999 22.3514L3.644 18.1734L6.476 15.3414L11.999 18.1024L17.523 15.3414ZM12 2L19.5 5.75L12 9.5L4.5 5.75L12 2Z" />
                            </svg>
                        </div>
                        <div className="text-left">
                            <div className="text-[8px] uppercase font-bold text-gray-400 leading-none">Get it on</div>
                            <div className="text-sm font-bold leading-tight">Google Play</div>
                        </div>
                    </div>
                    <div className={`flex items-center gap-3 bg-black border border-gray-800 text-white px-5 py-2 rounded-xl opacity-${iosAppLink ? '100' : '40'} transition-opacity`}>
                        <div>
                            <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor">
                                <path d="M18.71 19.5C17.88 20.74 17 21.95 15.66 21.97C14.32 22 13.89 21.18 12.37 21.18C10.84 21.18 10.37 21.95 9.1 22C7.79 22.05 6.8 20.68 5.96 19.47C4.25 17 2.94 12.45 4.7 9.39C5.57 7.87 7.13 6.91 8.82 6.88C10.1 6.86 11.32 7.75 12.11 7.75C12.89 7.75 14.37 6.68 15.92 6.84C16.57 6.87 18.39 7.1 19.56 8.82C19.47 8.88 17.39 10.1 17.41 12.63C17.44 15.65 20.06 16.66 20.1 16.67C20.08 16.74 19.67 18.11 18.71 19.5ZM13 3.5C13.73 2.67 14.94 2.04 15.94 2C16.07 3.17 15.6 4.35 14.9 5.19C14.21 6.04 13.07 6.7 11.95 6.61C11.8 5.46 12.36 4.26 13 3.5Z" />
                            </svg>
                        </div>
                        <div className="text-left">
                            <div className="text-[8px] uppercase font-bold text-gray-400 leading-none">Download on the</div>
                            <div className="text-sm font-bold leading-tight">App Store</div>
                        </div>
                    </div>
                </div>
                <p className="text-gray-500 text-[10px] mt-2 text-center">Buttons will only appear on the home page if the link is provided.</p>
            </div>
        </div>
    );
};

export default HandleAppLinks;
