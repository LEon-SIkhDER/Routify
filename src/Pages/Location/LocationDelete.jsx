import { SquareTextAlignMiddleLeftIcon, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import axiosInstance from '../../utils/axiosInstance';
import { useQueryClient } from '@tanstack/react-query';
import Swal from 'sweetalert2';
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
                    queryClient.invalidateQueries({ queryKey: ["profile-info"] });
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
            // onClick={onDelete}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#FECACA] dark:border-[#7F1D1D] bg-[#FEF2F2] hover:bg-[#FEE2E2] dark:bg-[#7F1D1D]/30 dark:hover:bg-[#7F1D1D]/50 px-3.5 py-2.5 text-xs font-semibold text-[#DC2626] dark:text-[#F87171] transition-all active:scale-[0.98] cursor-pointer"
        >
            <Trash2 size={14} />
            Delete
        </button>
    );
};

export default LocationDelete;
