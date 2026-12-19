import axios from 'axios';
import toast from 'react-hot-toast';

const axiosInstance = axios.create({
    baseURL: import.meta.env.VITE_BASE_API,
    timeout: 10000,
});

axiosInstance.interceptors.response.use(
    (res) => {
        toast.dismiss("server-down");
        return res;
    },
    (error) => {
        if (axios.isCancel(error)) {
            return Promise.reject(error);
        }
        if (!error.response || error.response.status >= 500) {
            const message =
                typeof navigator !== "undefined" && !navigator.onLine
                    ? "No internet connection. Please check your network."
                    : "Server is not responding. Please try again later.";
            error.message = message;
            
        }
        return Promise.reject(error);
    }
);


// const useAxiosSecure = () => {
    // const { user, logOut } = useContext(AuthContext)
    // const navigate = useNavigate()

    // useEffect(() => {
    //     // all requests
    //     const requestInterceptor = instance.interceptors.request.use(async (config) => {
    //         console.log("user from hook:", user?.email)
    //         const token = await user.getIdToken(true)
    //         // console.log(token)
    //         config.headers.Authorization = `Bearer ${token}`
    //         return config
    //     }, (error) => {
    //         return Promise.reject(error)
    //     })
    //     // all response
    //     const responseInterceptor = instance.interceptors.response.use((res) => {
    //         return res
    //     }, (error) => {

    //         if (error.response.status === 403) {
    //             logOut()
    //                 .then(result => console.log(result))
    //                 .catch(error => console.log(error))
    //             navigate("/forbidden")

    //         } else if (error.response.status === 401) {
    //             console.log(error)
    //             navigate('/forbidden')
    //         }

    //         return Promise.reject(error)

    //     })
    //     return () => {
    //         instance.interceptors.request.eject(requestInterceptor)
    //         instance.interceptors.response.eject(responseInterceptor)
    //     }
    // }, [user, logOut])

    // return instance
// };

export default axiosInstance;
