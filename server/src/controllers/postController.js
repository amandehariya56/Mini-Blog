const Post = require('../models/Post');
const User = require('../models/User');
const { uploadOnCloudinary, deleteFromCloudinary } = require('../utils/cloudinary');

// ============== Create Post ===============
exports.createPost = async (req, res) => {
    try {
        let imageUrl = '';

        if (req.file) {
            const uploadResponse = await uploadOnCloudinary(req.file.path);
            if (uploadResponse) imageUrl = uploadResponse.secure_url;
        } else if (req.body.image) {
            imageUrl = req.body.image;
        }

        const newPost = new Post({ title: req.body.title, content: req.body.content, image: imageUrl, author: req.user.id });
        const post = await newPost.save();
        res.json(post);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ msg: 'Server Error', error: err.message });
    }
};

// ============== Get All Posts ==============
exports.getAllPosts = async (req, res) => {
    try {
        const posts = await Post.find().populate('author', ['username', 'email']).sort({ createdAt: -1 });
        res.json(posts);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ msg: 'Server Error', error: err.message });
    }
};

exports.getPostById = async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);
        if (!post) return res.status(404).json({ msg: 'Post not found' });
        res.json(post);
    } catch (err) {
        console.error(err.message);
        if (err.kind === 'ObjectId') return res.status(404).json({ msg: 'Post not found' });
        res.status(500).send('Server Error');
    }
};

// ============== Update Post ==============
exports.updatePost = async (req, res) => {
    const { title, content } = req.body;

    try {
        let post = await Post.findById(req.params.id);

        if (!post) return res.status(404).json({ msg: 'Post not found' });


        let imageUrl = post.image;
        if (req.file) {
            if (post.image && post.image.includes('cloudinary')) {
                const parts = post.image.split('/');
                const filename = parts[parts.length - 1];
                const publicId = filename.split('.')[0];
                await deleteFromCloudinary(publicId);
            }

            const uploadResponse = await uploadOnCloudinary(req.file.path);
            if (uploadResponse) imageUrl = uploadResponse.secure_url;
        }

        const updatedFields = { title, content, image: imageUrl };
        post = await Post.findByIdAndUpdate(req.params.id, { $set: updatedFields }, { new: true });

        res.json(post);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

// ============== Delete Post ==============
exports.deletePost = async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);

        if (!post) return res.status(404).json({ msg: 'Post not found' });


        if (post.image && post.image.includes('cloudinary')) {
            const parts = post.image.split('/');
            const filename = parts[parts.length - 1];
            const publicId = filename.split('.')[0];
            await deleteFromCloudinary(publicId);
        }

        await post.deleteOne();

        res.json({ msg: 'Post removed' });
    } catch (err) {
        console.error(err.message);
        if (err.kind === 'ObjectId') return res.status(404).json({ msg: 'Post not found' });
        res.status(500).send('Server Error');
    }
};
