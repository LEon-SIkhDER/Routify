import { useContext } from 'react';
import AuthContext from '../Context/AuthContext';
import { Navigate } from 'react-router';

const PrivateRoute = ({ children }) => {
    const { user, userLoading } = useContext(AuthContext);
    if (userLoading) {
        // The SplashScreen overlay covers this on first open; this keeps the background dark
        return <div className="min-h-dvh bg-[#0B1220]" />;
    }
    if (!user) {
        return <Navigate to="/sign-up" />;
    }
    return children;
};

export default PrivateRoute;
