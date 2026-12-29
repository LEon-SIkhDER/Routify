import { Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import axiosInstance from '../../utils/axiosInstance';
import { useQueryClient } from '@tanstack/react-query';
import showSwal from '../../utils/showSwal';

const LocationDelete = ({ id, modalRef }) => {
    const queryClient = useQueryClient()
    if (!id) return
    const deleteLocation = () => {
        modalRef.current.close()

        showSwal({
            title: "Are you sure?",
            text: "You won't be able to revert this!",
            icon: "warning",
            showCancelButton: true,
            // confirmButtonColor: "var(--dialog-confirm)",
            // background: "var(--dialog-bg)",
            // color: "var(--dialog-text)",
            // customClass: { confirmButton: "routify-swal-confirm" },
            // cancelButtonColor: "#64748B",
            confirmButtonText: "Yes, delete it!",
            cancelButtonText: "Cancel",
            // reverseButtons: true,
        }).then(async (result) => {
            if (result.isConfirmed) {
                const toastId = toast.loading('Deleting')
                try {
                    const { data: result } = await axiosInstance.delete(`/location/${id}`)
                    if (!result.deletedCount) {
                        throw new Error("Delete Failed")
                    }
                    await queryClient.invalidateQueries({
                        queryKey: ['locations']
                    });
                    queryClient.invalidateQueries({ queryKey: ["coordinates"] });
                    queryClient.invalidateQueries({ queryKey: ["owners"] });
                    queryClient.invalidateQueries({ queryKey: ["profile-info"] });
                    queryClient.invalidateQueries({ queryKey: ["history"] });
                    toast.success("Deleted", { id: toastId })
                } catch (error) {
                    toast.error(error.message || "Something went wrong", { id: toastId })
                }
            }
        });
    }


    return (
        <button
            onClick={deleteLocation}
            type="button"
            className="w-full h-11 inline-flex items-center justify-center gap-2 rounded-full border border-[#FECACA] dark:border-[#7F1D1D]/70 bg-[#FEF2F2] hover:bg-[#FEE2E2] dark:bg-[#7F1D1D]/20 dark:hover:bg-[#7F1D1D]/35 px-4 text-xs font-semibold text-[#DC2626] dark:text-[#F87171] transition-all active:scale-[0.98] cursor-pointer"
        >
            <Trash2 size={15} className="shrink-0" />
            <span>Delete Location</span>
        </button>
    );
};

export default LocationDelete;
