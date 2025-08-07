'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabaseClient'; 
import { FaRegFileAlt } from "react-icons/fa";

export default function CreateNews() {
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [author, setAuthor] = useState('')
  const [imageUrl, setImageUrl] = useState('')
  const [imageFile, setImageFile] = useState(null)
  const [uploadPreview, setUploadPreview] = useState(null)
  const [errorMessage, setErrorMessage] = useState('');
  


  const handleImageUpload = async () => {
    if (!imageFile) return null

    const fileExt = imageFile.name.split('.').pop()
    const fileName = `${Date.now()}.${fileExt}`
    const filePath = `news/${fileName}`

    const { error: uploadError } = await supabase.storage
      .from('images')
      .upload(filePath, imageFile)

    if (uploadError) {
      alert('Image upload failed')
      return null
    }

    const { data: publicUrlData } = supabase
      .storage
      .from('images')
      .getPublicUrl(filePath)

    return publicUrlData.publicUrl
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
     if (!title.trim() || !content.trim() || !author.trim()) {
    alert('Please fill all fields before publishing.');
    return;
  }
 setErrorMessage('');

    let finalImageUrl = imageUrl
    if (imageFile) {
      finalImageUrl = await handleImageUpload()
    }

    const { error } = await supabase.from('news').insert([
      {
        title,
        content,
        author,
        image_url: finalImageUrl
      }
    ])

    if (error) {
      alert('Error saving news.')
    } else {
      alert('News saved successfully!')
      setTitle('')
      setContent('')
      setAuthor('')
      setImageUrl('')
      setImageFile(null)
      setUploadPreview(null)
    }
  }

  return (
   <div className="flex flex-col lg:flex-row max-w-6xl mx-auto p-6 gap-8 text-gray-800">
  {/* LEFT SIDE - FORM */}
  
<div className="w-full lg:w-2/3">
<div className="flex items-center justify-left gap-4">
  <button
    onClick={() => window.location.href = '/news'} // Change this route if needed
    className="text-xs text-gray-600  "
  >
    ← Back to News
  </button>
  <h2 className="text-2xl font-bold text-blue-2000">Create News Item</h2>
</div>

  <div className="bg-white square-md shadow-sm p-2 space-y-1 border border-gray-200 w-110 text-sm ">

    

    <form onSubmit={handleSubmit} className="space-y-3">
      <div>
        <h3 className="text-gray-700 text-sm mb-1">News Title</h3>
        <input
          type="text"
          placeholder="Enter compelling title for your news"
          className="w-97 border border-gray-200  p-2 rounded text-black shadow-sm"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
      </div>

      <div>
        <h3 className="text-gray-700 text-sm mb-1">News Content</h3>
        <textarea
          placeholder="Enter detailed news content here..."
          className="w-97 border border-gray-200 p-2 rounded h-32 text-black shadow-sm"
          value={content}
          onChange={(e) => setContent(e.target.value)}
        />
      </div>

      <div>
        <h3 className="text-gray-700 text-sm mb-1">Author</h3>
        <input
          type="text"
          placeholder="Author name"
          className="w-97 border border-gray-200 p-2 rounded text-black shadow-sm"
          value={author}
          onChange={(e) => setAuthor(e.target.value)}
        />
      </div>

      <div>
        <h3 className="text-gray-700 text-sm mb-1">Image URL</h3>
        <input
          type="text"
          placeholder="https://example.com/image.jpg"
          className="w-97 border border-gray-200 p-2 rounded text-black shadow-sm"
          value={imageUrl}
          onChange={(e) => setImageUrl(e.target.value)}
        />
      </div>

      <div>
        <label className="block text-gray-700 text-sm mb-1">Upload Image</label>
        <input
          type="file"
          accept="image/png, image/jpeg, image/gif"
          onChange={(e) => {
            const file = e.target.files[0]
            setImageFile(file)
            setUploadPreview(URL.createObjectURL(file))
          }}
        />
        <p className="text-sm text-gray-500">Max size: 1MB</p>
      </div>

      {uploadPreview && (
        <div className="mt-2">
          <p className="text-sm font-medium text-gray-700">Preview:</p>
          <img src={uploadPreview} alt="Preview" className="h-40 mt-1 rounded border" />
        </div>
      )}

      <div className="flex justify-end gap-2 ">
        <button
          type="button"
          onClick={() => {
            setTitle('')
            setContent('')
            setAuthor('')
            setImageUrl('')
            setImageFile(null)
            setUploadPreview(null)
             setErrorMessage('');
          }}
          className="bg-gray-300 px-4 py-2 rounded hover:bg-gray-400 border border-blue-600 text-blue-900"
        >
          Cancel
        </button>

        <button type="submit" className="bg-blue-900 text-white px-4 py-2 rounded hover:bg-blue-900 flex items-center gap-2">
          <FaRegFileAlt />Publish News
        </button>
      </div>
      {errorMessage && (
  <p className="text-sm text-red-600 mt-2">{errorMessage}</p>
)}
    </form>
  </div>
</div>
  {/* RIGHT SIDE - STATIC IMAGE */}
  {/* RIGHT SIDE - LIVE PREVIEW IN PHONE MOCKUP */}
<div className="w-full flex justify-center items-center py-10">
  {/* iPhone Frame */}
  <div className="relative w-[320px] h-[640px] bg-black border-[12px] border-black rounded-[3rem] shadow-2xl overflow-hidden">

    {/* iPhone Notch */}
    <div className="absolute top-0 left-1/2 -translate-x-1/2 z-20 w-28 h-3 bg-black rounded-b-xl"></div>

    {/* Phone Screen (White Background) */}
   <div className="h-full w-full bg-white flex flex-col rounded-lg">

 {(imageUrl || true) && (
  <img
    src={imageUrl || "/images/ai.png"}
    alt="News"
    onError={(e) => (e.target.style.display = "none")}
    className="w-full h-[200px] object-cover rounded-bl-3x1 rounded-br-3x1 "
  />
)}


      {/* Content Below Image */}




      <div className="flex-1 flex flex-col  justify-between p-4  ">
        <div>
          <div className="bg-blue-600 text-white px-3 py-1 rounded-full text-xs font-semibold w-fit mb-3">
            NewsLiner
          </div>

          <h2 className="font-bold text-lg mb-2">{title || "Tech Support Fixes WiFi with Black Magic"}</h2>

          <div className="flex items-center gap-2 text-sm mb-3">
            <div className="h-6 w-6 rounded-full bg-gray-300"></div>
            <span>{author || "Author- pratham"}</span>
            <span className="text-gray-400">• Today</span>
          </div>

          <p className="text-sm text-gray-700 leading-relaxed line-clamp-5">
            {content || "Diksha & Dishant were called when office WiFi died After 5 mins of tantrik mantras (aka random coding) Dishant hit the router with a chappal—and it worked! Boss asked Yeh kaunsa IT course hai? Diksha replied Ghar ki jugaad sir 5G = Chappal G maro Genius-ly"}
          </p>
        </div>

        <div className="flex gap-4 text-xs text-gray-500 mt-4">
          <span>👍 245</span>
          <span>💬 23</span>
          <span className="ml-auto">🔖</span>
        </div>
      </div>
    </div>
  </div>
</div>



</div>


  )
}
