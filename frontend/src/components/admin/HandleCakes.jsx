import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import { toast } from 'react-toastify';
import { Plus, Edit, Trash2, X, Upload, Link as LinkIcon, Image as ImageIcon } from 'lucide-react';

const HandleCakes = () => {
    const [cakes, setCakes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [imageType, setImageType] = useState('upload'); // 'upload' or 'url'
    const [videoType, setVideoType] = useState('url'); // 'upload' or 'url'
    const [formData, setFormData] = useState({
        name: '',
        price: '',
        description: '',
        category: 'Veg',
        weight: '500g', // Default weight
        image: null,
        imageUrl: '',
        video: null,
        videoUrl: '',
        isActive: true
    });
    const [imagePreview, setImagePreview] = useState(null);

    useEffect(() => {
        fetchCakes();
    }, []);

    const fetchCakes = async () => {
        try {
            const res = await api.get('/api/cakes');
            setCakes(res.data);
            setLoading(false);
        } catch (error) {
            console.error(error);
            toast.error('Failed to load cakes');
            setLoading(false);
        }
    };

    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));

        if (name === 'imageUrl') {
            setImagePreview(value);
        }
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setFormData(prev => ({ ...prev, image: file }));
            setImagePreview(URL.createObjectURL(file));
        }
    };

    const handleVideoChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setFormData(prev => ({ ...prev, video: file }));
        }
    };

    const openModal = (item = null) => {
        if (item) {
            setEditingItem(item);
            setFormData({
                name: item.name,
                price: item.price,
                description: item.description,
                category: item.category,
                weight: item.weight || '',
                image: null,
                imageUrl: '',
                isActive: item.isActive
            });
            setImagePreview(item.image);
            setImageType('upload');

            // Video handling for edit
            if (item.video) {
                if (item.video.includes('youtube') || item.video.includes('youtu.be')) {
                    setVideoType('url');
                    setFormData(prev => ({ ...prev, videoUrl: item.video, video: null }));
                } else {
                    setVideoType('upload');
                    setFormData(prev => ({ ...prev, videoUrl: '', video: null }));
                }
            } else {
                setVideoType('url');
                setFormData(prev => ({ ...prev, videoUrl: '', video: null }));
            }
        } else {
            setEditingItem(null);
            setFormData({
                name: '',
                price: '',
                description: '',
                category: 'Veg',
                weight: '500g',
                image: null,
                imageUrl: '',
                video: null,
                videoUrl: '',
                isActive: true
            });
            setImagePreview(null);
            setImageType('upload');
            setVideoType('url');
        }
        setIsModalOpen(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const data = new FormData();
        data.append('name', formData.name);
        data.append('price', formData.price);
        data.append('description', formData.description);
        data.append('category', formData.category);
        data.append('weight', formData.weight);
        data.append('isActive', formData.isActive);

        if (imageType === 'upload' && formData.image) {
            data.append('image', formData.image);
        } else if (imageType === 'url' && formData.imageUrl) {
            data.append('imageUrl', formData.imageUrl);
        }

        if (videoType === 'upload' && formData.video) {
            data.append('video', formData.video);
        } else if (videoType === 'url' && formData.videoUrl) {
            let finalVideoUrl = formData.videoUrl;
            if (formData.videoUrl.includes('<iframe')) {
                const srcMatch = formData.videoUrl.match(/src="([^"]+)"/);
                if (srcMatch && srcMatch[1]) {
                    finalVideoUrl = srcMatch[1];
                }
            }
            data.append('videoUrl', finalVideoUrl);
        }

        try {
            if (editingItem) {
                await api.put(`/api/cakes/${editingItem._id}`, data, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
                toast.success('Cake updated successfully');
            } else {
                if (imageType === 'upload' && !formData.image) {
                    toast.error('Please select an image');
                    return;
                }
                if (imageType === 'url' && !formData.imageUrl) {
                    toast.error('Please enter an image URL');
                    return;
                }

                await api.post('/api/cakes', data, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
                toast.success('Cake created successfully');
            }
            setIsModalOpen(false);
            fetchCakes();
        } catch (error) {
            console.error(error);
            toast.error(error.response?.data?.message || 'Operation failed');
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this cake?')) {
            try {
                await api.delete(`/api/cakes/${id}`);
                toast.success('Cake deleted');
                fetchCakes();
            } catch (error) {
                console.error(error);
                toast.error('Failed to delete cake');
            }
        }
    };

    if (loading) return <div className="text-center text-white p-10">Loading...</div>;

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-orange-500">Manage Cakes</h2>
                <button
                    onClick={() => openModal()}
                    className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition"
                >
                    <Plus size={20} /> Add Cake
                </button>
            </div>

            <div className="bg-gray-800 rounded-xl border border-gray-700 overflow-hidden">
                <table className="w-full text-left">
                    <thead className="bg-gray-700 text-gray-300">
                        <tr>
                            <th className="p-4">Image</th>
                            <th className="p-4">Name</th>
                            <th className="p-4">Category</th>
                            <th className="p-4">Weight</th>
                            <th className="p-4">Price</th>
                            <th className="p-4">Status</th>
                            <th className="p-4">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-700">
                        {cakes.map(cake => (
                            <tr key={cake._id} className="hover:bg-gray-700/50">
                                <td className="p-4">
                                    <img src={cake.image} alt={cake.name} className="w-12 h-12 object-cover rounded-lg" />
                                </td>
                                <td className="p-4 font-medium text-white">{cake.name}</td>
                                <td className="p-4">
                                    <span className={`px-2 py-1 rounded text-xs font-bold ${cake.category === 'Veg' ? 'bg-green-500/20 text-green-500' :
                                        cake.category === 'Non-Veg' ? 'bg-red-500/20 text-red-500' : 'bg-yellow-500/20 text-yellow-500'
                                        }`}>
                                        {cake.category}
                                    </span>
                                </td>
                                <td className="p-4 text-gray-300">{cake.weight}</td>
                                <td className="p-4 text-green-400 font-bold">₹{cake.price}</td>
                                <td className="p-4">
                                    <span className={`px-2 py-1 rounded text-xs ${cake.isActive ? 'bg-green-500/20 text-green-500' : 'bg-red-500/20 text-red-500'}`}>
                                        {cake.isActive ? 'Active' : 'Inactive'}
                                    </span>
                                </td>
                                <td className="p-4">
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => openModal(cake)}
                                            className="p-2 bg-blue-500/20 text-blue-500 rounded hover:bg-blue-500/30 transition"
                                        >
                                            <Edit size={18} />
                                        </button>
                                        <button
                                            onClick={() => handleDelete(cake._id)}
                                            className="p-2 bg-red-500/20 text-red-500 rounded hover:bg-red-500/30 transition"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {cakes.length === 0 && <p className="p-8 text-center text-gray-500">No cakes found.</p>}
            </div>

            {/* Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
                    <div className="bg-gray-800 rounded-xl border border-gray-700 w-full max-w-lg max-h-[90vh] overflow-y-auto">
                        <div className="p-6 border-b border-gray-700 flex justify-between items-center">
                            <h3 className="text-xl font-bold text-white">
                                {editingItem ? 'Edit Cake' : 'Add New Cake'}
                            </h3>
                            <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-white">
                                <X size={24} />
                            </button>
                        </div>
                        <form onSubmit={handleSubmit} className="p-6 space-y-4">
                            <div>
                                <label className="block text-gray-400 mb-1 text-sm">Cake Name</label>
                                <input
                                    type="text"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleInputChange}
                                    className="w-full bg-gray-700 border border-gray-600 rounded-lg p-2 text-white focus:border-orange-500 focus:outline-none"
                                    required
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-gray-400 mb-1 text-sm">Price (₹)</label>
                                    <input
                                        type="number"
                                        name="price"
                                        value={formData.price}
                                        onChange={handleInputChange}
                                        className="w-full bg-gray-700 border border-gray-600 rounded-lg p-2 text-white focus:border-orange-500 focus:outline-none"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-gray-400 mb-1 text-sm">Weight</label>
                                    <input
                                        type="text"
                                        name="weight"
                                        value={formData.weight}
                                        onChange={handleInputChange}
                                        placeholder="e.g. 500g, 1kg"
                                        className="w-full bg-gray-700 border border-gray-600 rounded-lg p-2 text-white focus:border-orange-500 focus:outline-none"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-gray-400 mb-1 text-sm">Category</label>
                                <div className="flex gap-4">
                                    <label className="flex items-center gap-2 cursor-pointer">
                                        <input
                                            type="radio"
                                            name="category"
                                            value="Veg"
                                            checked={formData.category === 'Veg'}
                                            onChange={handleInputChange}
                                            className="form-radio text-green-500"
                                        />
                                        <span className="text-green-400 font-medium">Veg</span>
                                    </label>
                                    <label className="flex items-center gap-2 cursor-pointer">
                                        <input
                                            type="radio"
                                            name="category"
                                            value="Non-Veg"
                                            checked={formData.category === 'Non-Veg'}
                                            onChange={handleInputChange}
                                            className="form-radio text-red-500"
                                        />
                                        <span className="text-red-400 font-medium">Non-Veg</span>
                                    </label>
                                    <label className="flex items-center gap-2 cursor-pointer">
                                        <input
                                            type="radio"
                                            name="category"
                                            value="Eggless"
                                            checked={formData.category === 'Eggless'}
                                            onChange={handleInputChange}
                                            className="form-radio text-yellow-500"
                                        />
                                        <span className="text-yellow-400 font-medium">Eggless</span>
                                    </label>
                                </div>
                            </div>

                            <div>
                                <label className="block text-gray-400 mb-1 text-sm">Description</label>
                                <textarea
                                    name="description"
                                    value={formData.description}
                                    onChange={handleInputChange}
                                    rows="3"
                                    className="w-full bg-gray-700 border border-gray-600 rounded-lg p-2 text-white focus:border-orange-500 focus:outline-none"
                                    required
                                ></textarea>
                            </div>

                            {/* Image Selection Section */}
                            <div>
                                <label className="block text-gray-400 mb-2 text-sm">Image Source</label>
                                <div className="flex gap-4 mb-3">
                                    <button
                                        type="button"
                                        onClick={() => setImageType('upload')}
                                        className={`flex-1 py-2 rounded-lg flex items-center justify-center gap-2 transition ${imageType === 'upload'
                                            ? 'bg-orange-500 text-white'
                                            : 'bg-gray-700 text-gray-400 hover:bg-gray-600'
                                            }`}
                                    >
                                        <Upload size={18} /> Upload File
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setImageType('url')}
                                        className={`flex-1 py-2 rounded-lg flex items-center justify-center gap-2 transition ${imageType === 'url'
                                            ? 'bg-orange-500 text-white'
                                            : 'bg-gray-700 text-gray-400 hover:bg-gray-600'
                                            }`}
                                    >
                                        <LinkIcon size={18} /> Image URL
                                    </button>
                                </div>

                                {imageType === 'upload' ? (
                                    <div className="border-2 border-dashed border-gray-600 rounded-lg p-4 text-center hover:border-orange-500 transition relative">
                                        <input
                                            type="file"
                                            accept="image/*"
                                            onChange={handleImageChange}
                                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                        />
                                        <div className="flex flex-col items-center text-gray-400">
                                            <Upload size={24} className="mb-2" />
                                            <span className="text-sm">Click to upload image</span>
                                        </div>
                                    </div>
                                ) : (
                                    <input
                                        type="url"
                                        name="imageUrl"
                                        value={formData.imageUrl}
                                        onChange={handleInputChange}
                                        placeholder="https://example.com/cake.jpg"
                                        className="w-full bg-gray-700 border border-gray-600 rounded-lg p-2 text-white focus:border-orange-500 focus:outline-none"
                                    />
                                )}

                                {/* Preview */}
                                {imagePreview && (
                                    <div className="mt-4 relative h-40 w-full bg-gray-700 rounded-lg overflow-hidden">
                                        <img
                                            src={imagePreview}
                                            alt="Preview"
                                            className="h-full w-full object-contain"
                                            onError={(e) => {
                                                e.target.onerror = null;
                                                e.target.src = 'https://via.placeholder.com/400x300?text=Invalid+Image+URL'
                                            }}
                                        />
                                    </div>
                                )}
                            </div>

                            {/* Video Selection Section */}
                            <div>
                                <label className="block text-gray-400 mb-2 text-sm">Video Source (Optional)</label>
                                <div className="flex gap-4 mb-3">
                                    <button
                                        type="button"
                                        onClick={() => setVideoType('upload')}
                                        className={`flex-1 py-2 rounded-lg flex items-center justify-center gap-2 transition ${videoType === 'upload'
                                            ? 'bg-orange-500 text-white'
                                            : 'bg-gray-700 text-gray-400 hover:bg-gray-600'
                                            }`}
                                    >
                                        <Upload size={18} /> Upload Video
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setVideoType('url')}
                                        className={`flex-1 py-2 rounded-lg flex items-center justify-center gap-2 transition ${videoType === 'url'
                                            ? 'bg-orange-500 text-white'
                                            : 'bg-gray-700 text-gray-400 hover:bg-gray-600'
                                            }`}
                                    >
                                        <LinkIcon size={18} /> Video URL
                                    </button>
                                </div>

                                {videoType === 'upload' ? (
                                    <div className="border-2 border-dashed border-gray-600 rounded-lg p-4 text-center hover:border-orange-500 transition relative">
                                        <input
                                            type="file"
                                            accept="video/*"
                                            onChange={handleVideoChange}
                                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                        />
                                        <div className="flex flex-col items-center text-gray-400">
                                            <Upload size={24} className="mb-2" />
                                            <span className="text-sm">Click to upload video (mp4, mov, avi, 4k, etc)</span>
                                            {formData.video && <span className="text-orange-500 mt-2 text-xs">{formData.video.name}</span>}
                                        </div>
                                    </div>
                                ) : (
                                    <input
                                        type="url"
                                        name="videoUrl"
                                        value={formData.videoUrl}
                                        onChange={handleInputChange}
                                        placeholder="https://www.youtube.com/watch?v=..."
                                        className="w-full bg-gray-700 border border-gray-600 rounded-lg p-2 text-white focus:border-orange-500 focus:outline-none"
                                    />
                                )}
                            </div>

                            <div className="flex items-center gap-2">
                                <input
                                    type="checkbox"
                                    name="isActive"
                                    checked={formData.isActive}
                                    onChange={handleInputChange}
                                    id="isActive"
                                    className="w-4 h-4 rounded bg-gray-700 border-gray-600 text-orange-500 focus:ring-orange-500"
                                />
                                <label htmlFor="isActive" className="text-gray-300">Available for order</label>
                            </div>
                            <button
                                type="submit"
                                className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold py-3 rounded-lg transition mt-4"
                            >
                                {editingItem ? 'Update Cake' : 'Create Cake'}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default HandleCakes;
