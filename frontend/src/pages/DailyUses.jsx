import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { motion } from 'framer-motion';
import {
    Star,
    ShoppingCart,
    ArrowRight,
    Percent,
    Search,
    Package,
    Sparkles,
    ChevronDown,
    Home
} from 'lucide-react';
import api from '../utils/api';
import { SystemContext } from '../context/SystemContext';


const DailyUses = () => {
    const navigate = useNavigate();
    const { settings } = useContext(SystemContext);
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [cart, setCart] = useState({});
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [categories, setCategories] = useState([]);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);

    useEffect(() => {
        const fetchItems = async () => {
            try {
                const { data } = await api.get('/api/daily-used');
                setItems(data);
                // Extract unique categories
                const uniqueCategories = [...new Set(data.map(item => item.category))];
                setCategories(uniqueCategories);
                setLoading(false);
            } catch (error) {
                console.error(error);
                toast.error('Failed to load items');
                setLoading(false);
            }
        };
        fetchItems();
    }, []);

    const addToCart = (item) => {
        if (item.isAvailable === false) {
            toast.warning('This item is currently unavailable.');
            return;
        }
        setCart(prev => ({
            ...prev,
            [item._id]: { ...item, quantity: (prev[item._id]?.quantity || 0) + 1 }
        }));
        toast.success(`Added ${item.name} to cart!`);
    };

    const proceedToCheckout = () => {
        const items = Object.values(cart);
        if (items.length === 0) {
            toast.error("Cart is empty!");
            return;
        }
        navigate('/cart', { state: { items } });
    };

    const getEmbedUrl = (url) => {
        if (!url) return null;
        let videoId = null;
        if (url.includes('youtube.com/watch?v=')) {
            videoId = url.split('v=')[1].split('&')[0];
        } else if (url.includes('youtu.be/')) {
            videoId = url.split('youtu.be/')[1].split('?')[0];
        } else if (url.includes('youtube.com/embed/')) {
            videoId = url.split('embed/')[1].split('?')[0];
        }

        if (videoId) {
            return `https://www.youtube.com/embed/${videoId}?autoplay=1&mute=1&loop=1&playlist=${videoId}&controls=0&showinfo=0&rel=0`;
        }
        return url;
    };

    // Filter items based on search and category
    const filteredItems = items.filter(item => {
        const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            item.description?.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
        return matchesSearch && matchesCategory;
    });

    if (loading) {
        return (
            <div className="flex flex-col justify-center items-center min-h-[60vh] gap-4">
                <div className="relative">
                    <div className="animate-spin rounded-full h-20 w-20 border-t-4 border-b-4 border-emerald-500"></div>
                    <Package className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-emerald-500" size={28} />
                </div>
                <p className="text-gray-400 text-lg">Loading daily essentials...</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-950 py-8">
            {/* Header Section */}
            <div className="container mx-auto px-1 lg:px-6">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center mb-12"
                >
                    <div className="inline-flex items-center gap-2 bg-emerald-500/20 text-emerald-400 px-4 py-2 rounded-full text-sm font-medium mb-4">
                        <Home size={16} />
                        Everyday Essentials
                    </div>
                    <h1 className="text-4xl lg:text-5xl font-bold text-white mb-4">
                        Daily <span className="bg-gradient-to-r from-emerald-400 to-teal-500 bg-clip-text text-transparent">Used Items</span>
                    </h1>
                    <p className="text-gray-400 max-w-2xl mx-auto text-lg">
                        Get your daily necessities delivered to your doorstep. From cleaning supplies to disposables, we have it all.
                    </p>
                </motion.div>

                {/* Search and Filter Bar */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="flex flex-col lg:flex-row gap-4 mb-10"
                >
                    {/* Search */}
                    <div className="relative flex-1">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={20} />
                        <input
                            type="text"
                            placeholder="Search daily items..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full bg-gray-800/50 border border-gray-700 text-white pl-12 pr-4 py-3 rounded-xl focus:outline-none focus:border-emerald-500 transition placeholder-gray-500"
                        />
                    </div>

                    {/* Category Filter Dropdown */}
                    <div className="relative z-30">
                        <button
                            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                            className="flex items-center gap-2 px-6 py-3 rounded-xl font-medium bg-gray-800/80 backdrop-blur-sm text-white hover:bg-gray-700 border border-gray-700 transition-all min-w-[220px] justify-between shadow-lg"
                        >
                            <span className="capitalize">{selectedCategory === 'all' ? 'All Items' : selectedCategory}</span>
                            <ChevronDown size={20} className={`transition-transform duration-300 ${isDropdownOpen ? 'rotate-180' : ''}`} />
                        </button>

                        {isDropdownOpen && (
                            <motion.div
                                initial={{ opacity: 0, y: -10, scale: 0.95 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                className="absolute top-full left-0 mt-2 w-full min-w-[240px] bg-gray-900/95 backdrop-blur-md border border-gray-700 rounded-xl overflow-hidden shadow-2xl p-2"
                            >
                                <button
                                    onClick={() => { setSelectedCategory('all'); setIsDropdownOpen(false); }}
                                    className={`w-full text-left px-4 py-3 rounded-lg transition-colors flex items-center justify-between ${selectedCategory === 'all'
                                        ? 'bg-gradient-to-r from-emerald-500/20 to-teal-500/20 text-emerald-400 font-medium'
                                        : 'text-gray-300 hover:bg-gray-800'
                                        }`}
                                >
                                    All Items
                                    {selectedCategory === 'all' && <motion.div layoutId="activeCheck" className="w-2 h-2 rounded-full bg-emerald-500" />}
                                </button>
                                {categories.map(category => (
                                    <button
                                        key={category}
                                        onClick={() => { setSelectedCategory(category); setIsDropdownOpen(false); }}
                                        className={`w-full text-left px-4 py-3 rounded-lg transition-colors flex items-center justify-between ${selectedCategory === category
                                            ? 'bg-gradient-to-r from-emerald-500/20 to-teal-500/20 text-emerald-400 font-medium'
                                            : 'text-gray-300 hover:bg-gray-800'
                                            }`}
                                    >
                                        {category}
                                        {selectedCategory === category && <motion.div layoutId="activeCheck" className="w-2 h-2 rounded-full bg-emerald-500" />}
                                    </button>
                                ))}
                            </motion.div>
                        )}
                    </div>
                </motion.div>

                {/* Results Count */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.2 }}
                    className="mb-6"
                >
                    <p className="text-gray-400">
                        Showing <span className="text-white font-semibold">{filteredItems.length}</span> {filteredItems.length === 1 ? 'item' : 'items'}
                        {selectedCategory !== 'all' && <span> in <span className="text-emerald-400">{selectedCategory}</span></span>}
                    </p>
                </motion.div>

                {/* Products Grid - EXACT UI MATCH */}
                {filteredItems.length === 0 ? (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-center py-20"
                    >
                        <Package className="mx-auto text-gray-600 mb-4" size={64} />
                        <h3 className="text-2xl font-bold text-gray-400 mb-2">No items found</h3>
                        <p className="text-gray-500">Try adjusting your search or filter to find what you're looking for.</p>
                    </motion.div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
                        {filteredItems.map((item, index) => (
                            <motion.div
                                key={item._id}
                                initial={{ opacity: 0, y: 30 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: index * 0.1 }}
                                className="group bg-gray-800/50 backdrop-blur-sm rounded-3xl overflow-hidden border border-gray-700/50 hover:border-emerald-500/50 transition-all duration-500 hover:shadow-2xl hover:shadow-emerald-500/10"
                            >
                                <div className="relative overflow-hidden aspect-[4/3]">
                                    {/* Image/Video Logic - EXACT structure class names */}
                                    {item.video ? (
                                        (item.video.includes('youtube') || item.video.includes('youtu.be')) ? (
                                            <iframe
                                                src={getEmbedUrl(item.video)}
                                                className="w-full h-full object-cover"
                                                title={item.name}
                                                frameBorder="0"
                                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                                allowFullScreen
                                            ></iframe>
                                        ) : (
                                            <video
                                                src={item.video}
                                                className="w-full h-full object-cover"
                                                autoPlay
                                                loop
                                                muted
                                                playsInline
                                            />
                                        )
                                    ) : (
                                        <img
                                            src={item.image}
                                            alt={item.name}
                                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                                        />
                                    )}

                                    {/* Badge Logic (Sold Out / Category) */}
                                    <div className="absolute top-4 left-4">
                                        {!item.isAvailable ? (
                                            <span className="bg-red-600 text-white text-xs font-bold px-3 py-1 rounded-full">
                                                Sold Out
                                            </span>
                                        ) : (
                                            <span className="bg-gradient-to-r from-emerald-500 to-teal-500 text-white text-xs font-bold px-3 py-1 rounded-full">
                                                {item.category || "Essential"}
                                            </span>
                                        )}
                                    </div>

                                    {/* Hover Overlay - EXACT class names */}
                                    <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                                </div>

                                <div className="p-6">
                                    <h3 className="font-bold text-lg text-white mb-2 group-hover:text-emerald-400 transition-colors">
                                        {item.name}
                                    </h3>

                                    {/* Description */}
                                    <p className="text-gray-400 text-sm mb-3 line-clamp-2 min-h-[40px]">
                                        {item.description}
                                    </p>

                                    {/* Ratings - Added hardcoded 4.5 if missing to match UI look */}
                                    <div className="flex items-center gap-2 mb-3">
                                        <div className="flex items-center gap-1 text-yellow-400">
                                            <Star size={16} fill="currentColor" />
                                            <span className="text-sm font-medium text-white">{item.rating || 4.5}</span>
                                        </div>
                                        <span className="text-gray-500 text-sm">({item.reviews || 0} reviews)</span>
                                    </div>

                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <span className="text-2xl font-bold text-emerald-500">₹{item.price}</span>
                                        </div>

                                        <button
                                            onClick={() => addToCart(item)}
                                            disabled={!item.isAvailable}
                                            className={`bg-emerald-500 hover:bg-emerald-600 text-white p-3 rounded-full transition-all hover:scale-110 ${!item.isAvailable ? 'opacity-50 cursor-not-allowed' : ''}`}
                                        >
                                            <ShoppingCart size={18} />
                                        </button>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                )}
            </div>

            {/* Floating Cart Button */}
            {Object.keys(cart).length > 0 && (
                <motion.div
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="fixed top-20 right-4 sm:right-8 z-50"
                >
                    <button
                        onClick={proceedToCheckout}
                        className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-bold py-4 px-8 rounded-full shadow-2xl shadow-green-500/30 flex items-center gap-3 transition-all hover:scale-105"
                    >
                        <ShoppingCart size={22} />
                        <span>Checkout ({Object.values(cart).reduce((a, b) => a + b.quantity, 0)} items)</span>
                        <ArrowRight size={20} />
                    </button>
                </motion.div>
            )}
        </div>
    );
};

export default DailyUses;
