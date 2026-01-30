import { createContext, useState, useEffect } from "react";
import axios from "../api/axios";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const checkUser = async () => {
            const token = localStorage.getItem("token");
            if (token) {
                try {
                    const res = await axios.get("/auth/user");
                    setUser(res.data);
                } catch (err) {
                    console.error(err);
                    localStorage.removeItem("token");
                }
            }
            setLoading(false);
        };
        checkUser();
    }, []);

    const login = async (email, password) => {
        const res = await axios.post("/auth/login", { email, password });
        localStorage.setItem("token", res.data.token);
        setUser({ username: res.data.username });
        const userRes = await axios.get("/auth/user");
        setUser(userRes.data);
    };

    const register = async (username, email, password) => {
        const res = await axios.post("/auth/register", { username, email, password });
        localStorage.setItem("token", res.data.token);
        const userRes = await axios.get("/auth/user");
        setUser(userRes.data);
    };

    const logout = () => {
        localStorage.removeItem("token");
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, login, register, logout, loading }}>
            {children}
        </AuthContext.Provider>
    );
};

export default AuthContext;
