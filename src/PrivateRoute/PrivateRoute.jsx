import { useContext } from 'react';
import AuthContext from '../Context/AuthContext';
import { Navigate } from 'react-router';

const PrivateRoute = ({ children }) => {
    const { user, userLoading } = useContext(AuthContext);
    if (userLoading) {
        // The SplashScreen overlay covers this on first open; this keeps the background dark
        return <div className="min-h-dvh flex items-center justify-center bg-[#0B1220]">
            <img
                src="/logo.png"
                alt="Routify"
                className="w-40 h-40 object-contain"
            />
        </div>
    }
    if (!user) {
        return <Navigate to="/sign-up" />;
    }
    return children;
};

export default PrivateRoute;
