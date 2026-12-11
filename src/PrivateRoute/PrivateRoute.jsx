import React, { useContext } from 'react';
import AuthContext from '../Context/AuthContext';
import { Navigate } from 'react-router';
import { Lottie } from 'lottie-react';
import animation from '../assets/routify-loading.json';

const PrivateRoute = ({ children }) => {
    const { user, userLoading } = useContext(AuthContext);
    if (!userLoading) {
        return (
            <div className="min-h-dvh flex items-center justify-center">
                <Lottie
                    src={animation}
                    // className="w-40 h-40"
                    autoplay
                    loop
                />
            </div>
        );
    }
    if (!user) {
        return <Navigate to="/sign-up" />;
    }
    return children;
};

export default PrivateRoute;
