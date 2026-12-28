import { Image, Link2, MapPin, Minus, Plus, UserRound } from 'lucide-react';
import { useContext, useRef, useState, } from 'react';
import toast from 'react-hot-toast';
import AuthContext from '../../Context/AuthContext';
import { useNavigate } from 'react-router';
import axiosInstance from '../../utils/axiosInstance';
import axios from 'axios';
import { useQueryClient } from '@tanstack/react-query';

const AddMap = ({ refetch, modalRef, className }) => {
    const { user } = useContext(AuthContext)
    const navigate = useNavigate()
    console.log(user)
    // const modalRef = useRef()

    const queryClient = useQueryClient()

    const imageRef = useRef()

    const [images, setImages] = useState([])

    console.log(images);





    const handleImageFiles = (e) => {
        e.preventDefault()
        const files = Array.from(e.target.files || [])
        if (!files?.length) return []
        setImages([...images, ...files])

    }

    const convertToUrl = (imageFile = []) => {
        const urls = imageFile.map((file) => URL.createObjectURL(file))
        return urls
    }









    const handleAddMap = async (e) => {
        e.preventDefault()
        if (!user || !user.email || !user.uid) {
            toast.error("User not exist")
            navigate("/sign-up")
            return
        }
        modalRef.current.close()

        const toastId = toast.loading("Images uploading")

        const locationName = e.target.locationName.value
        const description = e.target.description.value
        const mapUrl = e.target.mapUrl.value
        const owner = e.target.owner.value.trim()
        // const images = e.target.images.files
        console.log(images)


        try {
            let imageUrls = []
            if (images?.length > 0) {
                imageUrls = await Promise.all(Array.from(images).map(async (image) => {
                    const formData = new FormData()
                    formData.append("file", image)
                    formData.append("upload_preset", import.meta.env.VITE_UPLOAD_PRESET)
                    const { data } = await axios.post(`https://api.cloudinary.com/v1_1/${import.meta.env.VITE_CLOUD_NAME}/image/upload`, formData)
                    return {
                        image: data.secure_url,
                        public_id: data.public_id
                    }
                }))
            }
            const mapObject = { locationName, owner, mapUrl, images: imageUrls, description, email: user.email, userId: user.uid, isFavorite: false }

            toast.loading("Inserting map", { id: toastId })
            const { data: result } = await axiosInstance.post("/location", mapObject)
            if (!result.insertedId) {
                throw new Error("Insert failed")
            }
            queryClient.invalidateQueries({
                queryKey: ['owners']
            });
            queryClient.invalidateQueries({ queryKey: ["locations"] });
            queryClient.invalidateQueries({ queryKey: ["coordinates"] });
            queryClient.invalidateQueries({ queryKey: ["profile-info"] });
            await refetch()
            toast.success("Inserted Successfully", { id: toastId })
            e.target.reset()
            setImages([])
        } catch (error) {
            modalRef.current.showModal()
            toast.error(error.message || "Something went wrong", { id: toastId })
        }

        // }







    }


    const handleRemoveImage = (indexToRemove) => {
        setImages((prev) => prev.filter((_, index) => index !== indexToRemove));
    };


    return (
        <>
            <dialog ref={modalRef} className="modal">
                <div className="modal-box p-0 rounded-2xl">
                    <form method="dialog">
                        {/* if there is a button in form, it will close the modal */}
                        <button className="btn btn-sm btn-circle btn-ghost absolute right-2 top-2">✕</button>
                    </form>
                    <div className="w-full max-w-md rounded-2xl">
                        <form onSubmit={handleAddMap} className="space-y-3 rounded-2xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#111C2E] p-4 sm:p-8 shadow-sm">
                            <div className="flex items-start gap-3">
                                <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#ECFDF5] dark:bg-[#064E3B]/50 border border-[#A7F3D0] dark:border-[#065F46] text-[#047857] dark:text-[#34D399] shrink-0" aria-hidden="true">
                                    <MapPin className="w-5 h-5" strokeWidth={2} />
                                </span>
                                <div>
                                    <h2 className="text-xl font-semibold tracking-tight text-[#0F172A] dark:text-[#F1F5F9]">
                                        Add a location
                                    </h2>
                                    <p className="mt-1 text-sm text-[#64748B] dark:text-[#CBD5E1]">
                                        Save a place with its image and map link.
                                    </p>
                                </div>
                            </div>
                            <div className="space-y-1">
                                <div className='flex items-center justify-between'>

                                    <label htmlFor="image" className="flex items-center gap-1.5 text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9]">
                                        <Image className="w-4 h-4 text-[#047857] dark:text-[#34D399]" strokeWidth={2} />
                                        Location image
                                    </label>
                                    {
                                        images.length > 0 &&
                                        < button
                                            type="button"
                                            onClick={() => imageRef.current?.click()}
                                            className="inline-flex items-center gap-1 rounded-lg border border-[#A7F3D0] dark:border-[#065F46] bg-[#ECFDF5] hover:bg-[#D1FAE5] dark:bg-[#064E3B]/40 dark:hover:bg-[#064E3B]/70 px-2.5 py-1 text-xs font-medium text-[#047857] dark:text-[#34D399] transition-all active:scale-[0.97] cursor-pointer"
                                        >
                                            <Plus className="w-3.5 h-3.5" strokeWidth={2.5} />
                                            Add More
                                        </button>
                                    }
                                </div>

                                <div className='w-full text-[#111c2e] flex  rounded-xl border border-dashed border-[#CBD5E1] dark:border-[#334155] bg-[#F8FAFC] dark:bg-[#0B1220] p-4 text-sm  dark:text-[#CBD5E1] file:mr-3 file:rounded-lg file:border-0 file:bg-[#047857] dark:file:bg-[#34D399] file:px-3.5 file:py-2 file:text-xs file:font-semibold file:text-white dark:file:text-[#0B1220] hover:file:bg-[#065F46] dark:hover:file:bg-[#6EE7B7] file:cursor-pointer cursor-pointer focus:outline-none focus:border-[#047857] dark:focus:border-[#34D399] transition-colors'>
                                    {
                                        images.length > 0 ?
                                            <div className='overflow-x-auto flex gap-2'>
                                                {
                                                    convertToUrl(images).map((image, index) =>
                                                        <div key={image} className='relative shrink-0'>
                                                            <img src={image} className='h-20 w-20 object-cover rounded-lg border border-[#E2E8F0] dark:border-[#334155]' />
                                                            <button
                                                                onClick={() => handleRemoveImage(index)}
                                                                type="button"
                                                                aria-label="Remove image"
                                                                className='absolute top-1 right-1 w-5 h-5 rounded-full bg-[#0B1220]/75 hover:bg-[#DC2626] text-white backdrop-blur-sm border border-white/20 flex items-center justify-center shadow-sm transition-colors active:scale-90 cursor-pointer'
                                                            >
                                                                <Minus className='w-3 h-3' strokeWidth={2.5} />
                                                            </button>
                                                        </div>
                                                    )
                                                }
                                                <button
                                                    type="button"
                                                    onClick={() => imageRef.current?.click()}
                                                    aria-label="Add more images"
                                                    className='h-20 w-20 rounded-lg border border-dashed border-[#A7F3D0] dark:border-[#065F46] bg-[#ECFDF5]/60 hover:bg-[#ECFDF5] dark:bg-[#064E3B]/20 dark:hover:bg-[#064E3B]/40 flex items-center justify-center shrink-0 transition-colors active:scale-95 cursor-pointer'
                                                >
                                                    <Plus className="w-6 h-6 text-[#047857] dark:text-[#34D399]" strokeWidth={2.5} />
                                                </button>
                                            </div>
                                            :
                                            <button
                                                type="button"
                                                onClick={() => imageRef.current?.click()}
                                                aria-label="Upload images"
                                                className="group w-full flex items-center justify-center py-2 cursor-pointer"
                                            >
                                                <span className="w-12 h-12 rounded-full bg-[#ECFDF5] dark:bg-[#064E3B]/50 border border-[#A7F3D0] dark:border-[#065F46] flex items-center justify-center shadow-sm group-hover:scale-105 group-active:scale-95 transition-transform">
                                                    <Plus className="w-6 h-6 text-[#047857] dark:text-[#34D399]" strokeWidth={2.5} />
                                                </span>
                                            </button>
                                    }
                                </div>

                                <input ref={imageRef} onChange={handleImageFiles} id='image' type="file" name="images" accept="image/*" multiple className='hidden' />

                            </div>

                            <div className="space-y-1">
                                <label htmlFor="locationName" className="flex items-center gap-1.5 text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9]">
                                    <MapPin className="w-4 h-4 text-[#047857] dark:text-[#34D399]" strokeWidth={2} />
                                    Location Name
                                </label>
                                <input
                                    id="locationName"
                                    type="text"
                                    name="locationName"
                                    placeholder="Enter the name of location"
                                    required
                                    className="w-full rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#0B1220] px-4 py-3 text-sm text-[#0F172A] dark:text-[#F1F5F9] placeholder:text-[#64748B]/70 dark:placeholder:text-[#CBD5E1]/60 outline-none transition focus:border-[#047857] dark:focus:border-[#34D399] focus:ring-2 focus:ring-[#047857]/15 dark:focus:ring-[#34D399]/20"
                                />
                            </div>


                            <div className="space-y-1">
                                <label htmlFor="mapUrl" className="flex items-center gap-1.5 text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9]">
                                    <Link2 className="w-4 h-4 text-[#047857] dark:text-[#34D399]" strokeWidth={2} />
                                    Google Maps URL
                                </label>
                                <input required id="mapUrl" type="url" name="mapUrl" placeholder="https://maps.app.goo.gl/..." className="w-full rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#0B1220] px-4 py-3 text-sm text-[#0F172A] dark:text-[#F1F5F9] placeholder:text-[#64748B]/70 dark:placeholder:text-[#CBD5E1]/60 outline-none transition focus:border-[#047857] dark:focus:border-[#34D399] focus:ring-2 focus:ring-[#047857]/15 dark:focus:ring-[#34D399]/20" />
                            </div>

                            <div className="space-y-1">
                                <label htmlFor="owner" className="flex items-center gap-1.5 text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9]">
                                    <UserRound
                                        className="w-4 h-4 text-[#047857] dark:text-[#34D399]"
                                        strokeWidth={2}
                                    />
                                    Owner Name (optional)
                                </label>
                                <input
                                    type="text"
                                    name="owner"
                                    placeholder="Enter owner name"
                                    className="w-full rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#0B1220] px-4 py-3 text-sm text-[#0F172A] dark:text-[#F1F5F9] placeholder:text-[#64748B]/70 dark:placeholder:text-[#CBD5E1]/60 outline-none transition focus:border-[#047857] dark:focus:border-[#34D399] focus:ring-2 focus:ring-[#047857]/15 dark:focus:ring-[#34D399]/20"
                                />
                            </div>


                            <div className="space-y-1">
                                <label htmlFor="description" className="flex items-center gap-1.5 text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9]">
                                    <Image className="w-4 h-4 text-[#047857] dark:text-[#34D399]" strokeWidth={2} />
                                    Description (optional)
                                </label>
                                <textarea
                                    id="description"
                                    name="description"
                                    placeholder="Write something about this location..."
                                    rows={3}
                                    className="w-full rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#0B1220] px-4 py-3 text-sm text-[#0F172A] dark:text-[#F1F5F9] placeholder:text-[#64748B]/70 dark:placeholder:text-[#CBD5E1]/60 outline-none transition focus:border-[#047857] dark:focus:border-[#34D399] focus:ring-2 focus:ring-[#047857]/15 dark:focus:ring-[#34D399]/20 resize-none"
                                />
                            </div>

                            <button type="submit" className="w-full rounded-xl bg-[#047857] hover:bg-[#065F46] dark:bg-[#34D399] dark:hover:bg-[#6EE7B7] px-4 py-3 text-sm font-semibold text-white dark:text-[#0B1220] transition active:scale-[0.99] cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#047857]/25 dark:focus:ring-[#34D399]/30">
                                Save Location
                            </button>
                        </form>
                    </div>
                </div >
            </dialog >
            <div className={`flex justify-end ${className}`}>
                <button
                    type="button"
                    onClick={() => modalRef.current?.showModal()}
                    className="inline-flex items-center gap-2 rounded-xl bg-linear-to-b from-[#34D399] to-[#10B981] px-4 py-2.5 text-sm font-semibold text-[#0b1220] shadow-[inset_0_1px_0_rgba(255,255,255,0.4),0_6px_16px_-4px_rgba(52,211,153,0.5)] transition-transform active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#34D399] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0b1220]"
                >
                    <Plus className="w-4 h-4" strokeWidth={2.5} />
                    Add Location
                </button>
            </div>
        </>
    );
};

export default AddMap;