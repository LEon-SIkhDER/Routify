import { ArrowRight, Camera, CheckCircle2, Lock, Mail, Upload, User } from "lucide-react";
import { auth } from "../../firebase.init";
import { GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import toast from "react-hot-toast";
import { useNavigate } from "react-router";
import axiosInstance from "../utils/axiosInstance";

const SignUp = () => {
    const navigate = useNavigate()
    const provider = new GoogleAuthProvider()
    const handleSingInWithGoogle = () => {
        signInWithPopup(auth, provider)
            .then(async (result) => {
                const user = {
                    photoURL: result.user.photoURL,
                    displayName: result.user.displayName,
                    email: result.user.email,
                    uid: result.user.uid,
                }
                try {
                    const {data:result} = await axiosInstance.post(`/user`, user)
                    console.log(result)
                    if (!result.insertedId && !result.status === 200) {
                        throw new Error('Internal server error')
                    }
                    navigate("/")
                } catch (error) {
                    toast.error(error.message || "Something went wrong")
                }

            }).catch((error) => {
                toast.error(error.message || "Something went wrong")
            });
    }

    return (
        <div className="min-h-dvh flex items-center justify-center px-4 py-10 bg-[#F8FAFC] dark:bg-[#0B1220] text-[#0F172A] dark:text-[#F1F5F9] transition-colors">
            <div className="w-full max-w-md">
                {/* Brand Header */}
                <div className="flex flex-col items-center text-center mb-7">
                    <div className="flex flex-col items-center gap-2 mb-2">
                        <img src="/logo.png" alt="Routify logo" className="w-16 h-16 rounded-2xl object-contain" />
                        <span className="text-2xl font-bold tracking-tight text-[#0F172A] dark:text-[#F1F5F9]">
                            Routify
                        </span>
                    </div>
                    <p className="text-sm text-[#64748B] dark:text-[#CBD5E1]">
                        Save your places and navigate in one tap
                    </p>
                </div>

                {/* Sign Up Card */}
                <div className="rounded-2xl bg-white dark:bg-[#111C2E] border border-[#E2E8F0] dark:border-[#334155] shadow-sm p-6 sm:p-8">
                    <div className="mb-6">
                        <h1 className="text-xl font-semibold tracking-tight text-[#0F172A] dark:text-[#F1F5F9]">
                            Create your account
                        </h1>
                        <p className="mt-1 text-sm text-[#64748B] dark:text-[#CBD5E1]">
                            Enter your details to get started with Routify.
                        </p>
                    </div>

                    <form className="space-y-4">
                        {/* Profile Picture */}
                        <div>
                            <span className="block text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9] mb-2">
                                Profile picture
                            </span>
                            <div className="flex items-center gap-4 p-3 rounded-xl border border-dashed border-[#CBD5E1] dark:border-[#334155] bg-[#F8FAFC] dark:bg-[#0B1220]/60">
                                <div className="relative flex items-center justify-center w-14 h-14 rounded-full bg-[#ECFDF5] dark:bg-[#064E3B]/40 border border-[#A7F3D0] dark:border-[#065F46] text-[#047857] dark:text-[#34D399] shrink-0" aria-hidden="true">
                                    <User className="w-6 h-6" strokeWidth={1.75} />
                                    <span className="absolute -bottom-0.5 -right-0.5 inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#047857] dark:bg-[#34D399] text-white dark:text-[#0B1220] ring-2 ring-[#F8FAFC] dark:ring-[#0B1220]">
                                        <Camera className="w-3 h-3" strokeWidth={2.25} />
                                    </span>
                                </div>

                                <div className="flex-1 min-w-0">
                                    <label htmlFor="picture" className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#111C2E] text-[#0F172A] dark:text-[#F1F5F9] hover:border-[#047857] dark:hover:border-[#34D399] hover:text-[#047857] dark:hover:text-[#34D399] cursor-pointer transition-colors">
                                        <Upload className="w-4 h-4" strokeWidth={2} />
                                        Upload photo
                                    </label>
                                    <input id="picture" name="picture" type="file" accept="image/*" className="sr-only" />
                                    {/* <p className="mt-1.5 text-xs text-[#64748B] dark:text-[#CBD5E1]">
                                        PNG, JPG or WEBP up to 5MB
                                    </p> */}
                                </div>
                            </div>
                        </div>

                        {/* Name */}
                        <div>
                            <label htmlFor="name" className="block text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9] mb-1.5">
                                Full name
                            </label>
                            <div className="relative group">
                                <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-[#64748B] dark:text-[#CBD5E1] group-focus-within:text-[#047857] dark:group-focus-within:text-[#34D399] transition-colors" aria-hidden="true">
                                    <User className="w-4 h-4" strokeWidth={2} />
                                </span>
                                <input id="name" name="name" type="text" autoComplete="name" placeholder="Alex Morgan" required className="w-full pl-10 pr-3.5 py-2.5 rounded-lg text-sm bg-white dark:bg-[#111C2E] text-[#0F172A] dark:text-[#F1F5F9] placeholder:text-[#64748B]/70 dark:placeholder:text-[#CBD5E1]/60 border border-[#E2E8F0] dark:border-[#334155] focus:outline-none focus:border-[#047857] dark:focus:border-[#34D399] focus:ring-2 focus:ring-[#047857]/15 dark:focus:ring-[#34D399]/20 transition-colors" />
                            </div>
                        </div>

                        {/* Email */}
                        <div>
                            <label htmlFor="email" className="block text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9] mb-1.5">
                                Email address
                            </label>
                            <div className="relative group">
                                <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-[#64748B] dark:text-[#CBD5E1] group-focus-within:text-[#047857] dark:group-focus-within:text-[#34D399] transition-colors" aria-hidden="true">
                                    <Mail className="w-4 h-4" strokeWidth={2} />
                                </span>
                                <input id="email" name="email" type="email" autoComplete="email" placeholder="alex@example.com" required className="w-full pl-10 pr-3.5 py-2.5 rounded-lg text-sm bg-white dark:bg-[#111C2E] text-[#0F172A] dark:text-[#F1F5F9] placeholder:text-[#64748B]/70 dark:placeholder:text-[#CBD5E1]/60 border border-[#E2E8F0] dark:border-[#334155] focus:outline-none focus:border-[#047857] dark:focus:border-[#34D399] focus:ring-2 focus:ring-[#047857]/15 dark:focus:ring-[#34D399]/20 transition-colors" />
                            </div>
                        </div>

                        {/* Password */}
                        <div>
                            <label htmlFor="password" className="block text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9] mb-1.5">
                                Password
                            </label>
                            <div className="relative group">
                                <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-[#64748B] dark:text-[#CBD5E1] group-focus-within:text-[#047857] dark:group-focus-within:text-[#34D399] transition-colors" aria-hidden="true">
                                    <Lock className="w-4 h-4" strokeWidth={2} />
                                </span>
                                <input id="password" name="password" type="password" autoComplete="new-password" placeholder="Create a password" required className="w-full pl-10 pr-3.5 py-2.5 rounded-lg text-sm bg-white dark:bg-[#111C2E] text-[#0F172A] dark:text-[#F1F5F9] placeholder:text-[#64748B]/70 dark:placeholder:text-[#CBD5E1]/60 border border-[#E2E8F0] dark:border-[#334155] focus:outline-none focus:border-[#047857] dark:focus:border-[#34D399] focus:ring-2 focus:ring-[#047857]/15 dark:focus:ring-[#34D399]/20 transition-colors" />
                            </div>
                            <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[#64748B] dark:text-[#CBD5E1]">
                                <CheckCircle2 className="w-3.5 h-3.5 text-[#047857] dark:text-[#34D399] shrink-0" strokeWidth={2} />
                                Must be at least 8 characters.
                            </p>
                        </div>

                        {/* Submit Button */}
                        <button type="submit" className="mt-2 w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-sm font-semibold bg-[#047857] hover:bg-[#065F46] active:scale-[0.99] dark:bg-[#34D399] dark:hover:bg-[#6EE7B7] text-white dark:text-[#0B1220] shadow-xs focus:outline-none focus:ring-2 focus:ring-[#047857]/25 dark:focus:ring-[#34D399]/30 cursor-pointer transition-all">
                            Create account
                            <ArrowRight className="w-4 h-4" strokeWidth={2.25} />
                        </button>
                    </form>

                    {/* Divider */}
                    <div className="relative my-5">
                        <div className="absolute inset-0 flex items-center" aria-hidden="true">
                            <div className="w-full border-t border-[#E2E8F0] dark:border-[#334155]" />
                        </div>
                        <div className="relative flex justify-center text-xs uppercase">
                            <span className="bg-white dark:bg-[#111C2E] px-2.5 text-[#64748B] dark:text-[#CBD5E1]">
                                or
                            </span>
                        </div>
                    </div>

                    <button
                        onClick={handleSingInWithGoogle}
                        type="button" className="btn bg-white text-black border-[#e5e5e5] w-full rounded-lg">
                        <svg aria-label="Google logo" width="16" height="16" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><g><path d="m0 0H512V512H0" fill="#fff"></path><path fill="#34a853" d="M153 292c30 82 118 95 171 60h62v48A192 192 0 0190 341"></path><path fill="#4285f4" d="m386 400a140 175 0 0053-179H260v74h102q-7 37-38 57"></path><path fill="#fbbc02" d="m90 341a208 200 0 010-171l63 49q-12 37 0 73"></path><path fill="#ea4335" d="m153 219c22-69 116-109 179-50l55-54c-78-75-230-72-297 55"></path></g></svg>
                        Login with Google
                    </button>

                    <div className="mt-6 pt-5 border-t border-[#E2E8F0] dark:border-[#334155] text-center">
                        <p className="text-sm text-[#64748B] dark:text-[#CBD5E1]">
                            Already have an account?{" "}
                            <a href="/login" className="font-medium text-[#047857] dark:text-[#34D399] hover:underline">
                                Sign in
                            </a>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SignUp;
