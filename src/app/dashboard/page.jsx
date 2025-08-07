'use client';
import { useEffect, useState, useRef } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { useRouter } from 'next/navigation';
import ListJob from './list-job/page'; 

import Link from 'next/link';

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [profileImage, setProfileImage] = useState('/images/avatar.png'); // fallback image
  const fileInputRef = useRef(null);
  const router = useRouter();

const [isModalOpen, setIsModalOpen] = useState(false);




  useEffect(() => {
    supabase.auth.getUser().then(async ({ data: { user } }) => {
      if (!user) {
        router.push('/sign-in');
      } else {
        setUser(user);
        const avatar = user.user_metadata?.avatar_url;
        if (avatar) setProfileImage(avatar);
      }
    });
  }, []);
  useEffect(() => {
  document.body.style.overflow = isModalOpen ? 'hidden' : 'auto';
}, [isModalOpen]);



  const handleImageChange = async (e) => {
    const file = e.target.files[0];
    if (!file || !user) return;

    const fileExt = file.name.split('.').pop();
    const fileName = `${user.id}.${fileExt}`;
    const filePath = `avatars/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from('avatars')
      .upload(filePath, file, { upsert: true });

    if (uploadError) {
      alert('Failed to upload image');
      return;
    }

    const { data: { publicUrl } } = supabase.storage
      .from('avatars')
      .getPublicUrl(filePath);

    setProfileImage(publicUrl);

    await supabase.auth.updateUser({
      data: { avatar_url: publicUrl }
    });
  };

  const handleImageClick = () => {
    fileInputRef.current.click();
  };

 
   return (
  <div className="main-container">
    <div className="container bg-white rounded shadow p-4">
      {/* Top bar */}
      <div className="row align-items-center mb-3">
        {/* Left: Button */}
        <div className="col-md-6 text-start">
          <Link href="/dashboard/list-job">
            <button
              type="button"
              className="fw-bold px-4 py-2 rounded border-0"
              style={{ backgroundColor: '#4261bdff', color: 'white' }}
               onClick={() => setIsModalOpen(true)}
            >
              List New Job
            </button>
          </Link>
        </div>

        {/* Right: Welcome + Profile */}
        <div className="col-md-6 text-end d-flex justify-content-end align-items-center gap-3">
          {user ? (
            <>
              <h2 className="fs-5 fw-semibold text-dark m-0 text-black">
                Welcome, {user.email}
              </h2>
             {user && (
          <div className="d-flex align-items-end">
            <img
              src={profileImage}
              alt="Profile"
              width={42}
              height={42}
              className="rounded-circle border"
              style={{ objectFit: 'cover', cursor: 'pointer' }}
              onClick={handleImageClick}
            />
            <input
              type="file"
              accept="image/*"
              ref={fileInputRef}
              className="d-none"
              onChange={handleImageChange}
            />
          </div>
        )}
            </>
          ) : (
            <p>Loading...</p>
          )}
        </div>
      </div>
    </div>
 {isModalOpen && (
  <>
    <div className="modal d-block" tabIndex="-1" role="dialog">
      <div className="modal-dialog modal-lg modal-dialog-centered" role="document">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">Create Job</h5>
            <button type="button" className="btn-close" onClick={() => setIsModalOpen(false)}></button>
          </div>
          <div className="modal-body p-0">
            <iframe
              src="/dashboard/list-job"
              style={{ width: '100%', height: '500px', border: 'none' }}
            ></iframe>
          </div>
        </div>
      </div>
    </div>
    <div className="modal-backdrop show" onClick={() => setIsModalOpen(false)}></div>
  </>
)}

  </div>
);

}
