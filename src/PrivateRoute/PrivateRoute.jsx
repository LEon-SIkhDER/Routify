import React, { useContext } from 'react';
import AuthContext from '../Context/AuthContext';
import { Navigate } from 'react-router';

const PrivateRoute = ({ children }) => {
    const { user, userLoading } = useContext(AuthContext)
    if (userLoading) {
        return (
            <div>
                waiting for user
            </div>
        );

    }
    if (!user) {
        return <Navigate to={"/sign-up"}></Navigate>
    }
    return children
};

export default PrivateRoute;