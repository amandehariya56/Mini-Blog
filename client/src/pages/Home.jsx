import { useEffect, useState, useContext } from "react";
import { toast } from "react-toastify";
import axios from "../api/axios";
import { Link } from "react-router-dom";
import AuthContext from "../context/AuthContext";
import Button from "../components/Button";

const Home = () => {
    const [posts, setPosts] = useState([]);
    const { user } = useContext(AuthContext);
    const [deletingId, setDeletingId] = useState(null);

    useEffect(() => {
        const fetchPosts = async () => {
            try {
                const res = await axios.get("/posts");
                setPosts(res.data);
            } catch (err) {
                console.error(err);
            }
        };
        fetchPosts();
    }, []);

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this post?")) return;
        setDeletingId(id);
        try {
            await axios.delete(`/posts/${id}`);
            setPosts(posts.filter((post) => post._id !== id));
            toast.success("Post Deleted Successfully");
        } catch (err) {
            toast.error(err.response?.data?.msg || "Delete failed");
            alert(err.response?.data?.msg || "Delete failed");
        } finally {
            setDeletingId(null);
        }
    };

    return (
        <div className="container mx-auto p-4">
            <h1 className="text-3xl font-bold mb-6 text-center">Recent Posts</h1>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {posts.map((post) => (
                    <div key={post._id} className="bg-white rounded shadow-md overflow-hidden">
                        {post.image && (
                            <img src={post.image} alt={post.title} className="w-full h-48 object-cover" />
                        )}
                        <div className="p-4">
                            <h2 className="text-xl font-bold mb-2">{post.title}</h2>
                            <p className="text-gray-600 text-sm mb-2">
                                By {post.author.username} on {new Date(post.createdAt).toLocaleDateString()}
                            </p>
                            <p className="text-gray-700 truncate">{post.content}</p>
                            
                            {user && (
                                <div className="mt-4 flex gap-3">
                                    <Link to={`/edit-post/${post._id}`} className="text-blue-500 hover:text-blue-700 font-medium">Edit</Link>
                                    <Button 
                                        onClick={() => handleDelete(post._id)} 
                                        className="text-red-500 hover:text-red-700 bg-transparent p-0 font-medium h-auto" 
                                        isLoading={deletingId === post._id}
                                    >
                                        Delete
                                    </Button>
                                </div>
                            )}
                    </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Home;
