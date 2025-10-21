import { useState, useEffect } from "react";
import axios from "axios";

interface Post {
  id: number;
  title: string;
  content: string;
}

function App() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [editingPostId, setEditingPostId] = useState<number | null>(null);

  const BASE_URL = import.meta.env.VITE_BASE_URL;

  const fetchPosts = async () => {
    try{
    const res = await axios.get<Post[]>(`${BASE_URL}/posts`);
    setPosts(res.data);
    }catch(error) {
      console.log("Error fetching posts:", error);
    }
  };

  const createPost = async () => {
    if (!title || !content) return;
    try{
    await axios.post(`${BASE_URL}/posts`, { title, content });
    setTitle("");
    setContent("");
    fetchPosts();
    }catch(error) {
      console.log("Error creating posts:", error);
    }
  };


  const deletePost = async(id: number) => {
      try{
          await axios.delete(`${BASE_URL}/posts/${id}`);
          setPosts(posts.filter((post) => post.id !== id));
      }
     catch(error) {
      console.log("Error deleting posts:", error);
    }
  }


  const startEdit = async(post: Post) => {
     try{
        setEditingPostId(post.id);
        setTitle(post.title);
        setContent(post.content);
     }
       catch(error) {
      console.log("Error editing posts:", error);
    }
  }

const updatePost = async() => {
      if(!editingPostId || !title || !content) return;
      try{
          await axios.put(`${BASE_URL}/posts/${editingPostId}`, {title, content});
          setTitle("");
          setContent("");
          setEditingPostId(null);
          fetchPosts();
      }
       catch(error) {
      console.log("Error updating posts:", error);
    }
};


  useEffect(() => {
    fetchPosts();
  }, []);

  return (
    <div style={{ padding: "2rem" }}>
      <h1>FastAPI + React Project</h1>

      <input
        placeholder="Title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />
      <input
        placeholder="Content"
        value={content}
        onChange={(e) => setContent(e.target.value)}
      />
      {editingPostId ? (
        <>
      <button onClick={updatePost}>Update Post</button>
      <button onClick={() => {setEditingPostId(null), setTitle(""), setContent("")}}>Cancel</button>
       </>
      ):(
      <button onClick={createPost}>Add Post</button>
      )}

      <ul style={{ marginTop: "8px" }}>
        {posts?.map((post) => (
          <li key={post.id}>
            <strong>{post.title}</strong>: {post.content}
            <button onClick={() => startEdit(post)} 
          style={{marginLeft:"8px", background:"#ffd700", border:"none", padding: "4px 8px", cursor:"pointer"}}>
            Edit
          </button>

          <button onClick={() => deletePost(post.id)} style={{marginLeft:"8px", background:"#ff4d4d", border:"none", color: "white", padding: "4px 8px", cursor:"pointer"}}>
            Delete
          </button>
          </li>
  
        ))}
      </ul>
    </div>
  );
}

export default App;
