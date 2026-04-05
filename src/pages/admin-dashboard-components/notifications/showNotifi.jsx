import { useState, useEffect } from "react";
import axios from "axios";

export default function Notifications() {

    const [isLoading, setIsLoading] = useState(false);
    const [notificaions, setNotifications] = useState([]);

    useEffect(() => {
        const fetchNotifications = async () => {
            try {
                setIsLoading(true);
                const token = localStorage.getItem('token');
                const response = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/notification`, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });
                // Extract the array from the backend response which uses the singular key 'notification'
                const data = response.data;
                const notificationsData = Array.isArray(data) ? data : (data?.notification || data?.notifications || data?.data || []);
                setNotifications(notificationsData);
            } catch (error) {
                console.error("Error fetching notifications:", error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchNotifications();
    }, []);

    return (
        <div>
            {isLoading ? (
                <div>Loading...</div>
            ) : (
                <div>
                    {(Array.isArray(notificaions) ? notificaions : []).map((notification) => (
                        <div key={notification?._id || Math.random()}>
                            <p>{notification?.message || "No message"}</p>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}