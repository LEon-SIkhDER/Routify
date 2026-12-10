import React from 'react';
import { signOut } from "firebase/auth";
import { auth } from '../../../firebase.init';

const Profile = () => {
    const handleLogout = async () => {
        try {
            await signOut(auth);
            console.log("Logged out successfully");
        } catch (error) {
            console.error("Logout failed:", error.message);
        }
    };

    return (
        <div>
            <button onClick={handleLogout} className='btn btn-warning'>Log Out</button>
        </div>
    );
};

export default Profile;