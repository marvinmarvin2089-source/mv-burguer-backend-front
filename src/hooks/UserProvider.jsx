import { useEffect, useState } from 'react';
import { UserContext } from './UserContext';

export const UserProvider = ({ children }) => {
    const [userInfo, setUserInfo] = useState({});

    const putUserData = (userInfo) => {
        setUserInfo(userInfo);

        localStorage.setItem(
            'devburger:userData',
            JSON.stringify(userInfo)
        );
    };

    const logout = () => {
        setUserInfo({});
        localStorage.removeItem('devburger:userData');
    };

    useEffect(() => {
        const userInfoLocalStorage =
            localStorage.getItem('devburger:userData');

        if (userInfoLocalStorage) {
            try {
                setUserInfo(JSON.parse(userInfoLocalStorage) || {});
            } catch {
                localStorage.removeItem('devburger:userData');
            }
        }
    }, []);

    return (
        <UserContext.Provider
            value={{
                userInfo,
                putUserData,
                logout,
            }}
        >
            {children}
        </UserContext.Provider>
    );
};