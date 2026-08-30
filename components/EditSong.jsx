"use client";

import { useState, useEffect } from "react";
import { X } from "lucide-react";

const EditSong = ({ song, close }) => {
  const [title, setTitle] = useState("");
  const [lyrics, setLyrics] = useState("");
  const [image, setImage] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [youtubeUrl, setYoutubeUrl] = useState("");

  // Pre-fill data
  useEffect(() => {
    if (song) {
      setTitle(song.title || "");
      setLyrics(song.lyrics || "");
      setImage(song.image || "");
      setYoutubeUrl(song.youtubeUrl || "");
    }
  }, [song]);

  // Update function
  const handleUpdateSong = () => {
    if (!title.trim() || !lyrics.trim()) {
      alert("Title and lyrics cannot be empty");
      return;
    }

    const formData = new FormData();
    formData.append("title", title);
    formData.append("lyrics", lyrics);
    formData.append("image", image);
    formData.append("youtubeUrl", youtubeUrl);
    if (imageFile) {
      formData.append("imageFile", imageFile);
    }

    fetch(`/api/songs/${song.slug}`, {
      method: "PUT",
      body: formData,
    })
      .then((res) => res.json())
      .then(() => {
        setTimeout(() => {
          close();
          window.location.reload();
        }, 300);
      })
      .catch((err) => console.log(err));
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/40 z-[100] p-4 backdrop-blur-sm animate-fadeIn">
      <div
        className="relative overflow-hidden animate-fadeInScale max-h-[90vh] overflow-y-auto"
        style={{
          background: '#FDFBF7',
          border: '1px solid rgba(107,26,26,0.08)',
          borderRadius: '2rem',
          width: '100%',
          maxWidth: '540px',
          padding: '2.5rem',
          boxShadow: '0 25px 60px rgba(0,0,0,0.18)',
        }}
      >
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem' }}>
          <h2
            className="font-serif font-bold text-[#4A1010]"
            style={{ fontSize: '2.25rem', margin: 0 }}
          >
            Edit Bhajan
          </h2>
          <button
            onClick={close}
            className="cursor-pointer transition-colors"
            style={{
              background: 'none',
              border: 'none',
              color: 'rgba(107,26,26,0.4)',
              padding: '0.5rem',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
            onMouseEnter={(e) => e.currentTarget.style.color = '#6B1A1A'}
            onMouseLeave={(e) => e.currentTarget.style.color = 'rgba(107,26,26,0.4)'}
          >
            <X size={22} />
          </button>
        </div>

        {/* Form Fields */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          {/* Bhajan Title */}
          <div>
            <label
              className="font-sans font-bold text-[#6B5D5D]"
              style={{ fontSize: '0.85rem', display: 'block', marginBottom: '0.5rem' }}
            >
              Bhajan Title
            </label>
            <input
              type="text"
              placeholder="Enter title..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="font-sans"
              style={{
                width: '100%',
                background: '#FFFFFF',
                border: '1px solid rgba(252, 165, 165, 0.4)',
                borderRadius: '1rem',
                padding: '0.9rem 1.25rem',
                fontSize: '0.95rem',
                color: '#6B1A1A',
                outline: 'none',
                boxSizing: 'border-box',
                transition: 'border-color 0.2s, box-shadow 0.2s',
              }}
              onFocus={(e) => {
                e.target.style.borderColor = '#C07A2B';
                e.target.style.boxShadow = '0 0 0 3px rgba(192,122,43,0.15)';
              }}
              onBlur={(e) => {
                e.target.style.borderColor = 'rgba(252, 165, 165, 0.4)';
                e.target.style.boxShadow = 'none';
              }}
            />
          </div>

          {/* Lyrics / Meaning */}
          <div>
            <label
              className="font-sans font-bold text-[#6B5D5D]"
              style={{ fontSize: '0.85rem', display: 'block', marginBottom: '0.5rem' }}
            >
              Lyrics / Meaning
            </label>
            <textarea
              placeholder="Enter lyrics here..."
              value={lyrics}
              onChange={(e) => setLyrics(e.target.value)}
              className="font-sans"
              rows={6}
              style={{
                width: '100%',
                background: '#FFFFFF',
                border: '1px solid rgba(252, 165, 165, 0.4)',
                borderRadius: '1rem',
                padding: '1rem 1.25rem',
                fontSize: '0.95rem',
                color: '#6B1A1A',
                outline: 'none',
                resize: 'vertical',
                boxSizing: 'border-box',
                lineHeight: '1.6',
                transition: 'border-color 0.2s, box-shadow 0.2s',
              }}
              onFocus={(e) => {
                e.target.style.borderColor = '#C07A2B';
                e.target.style.boxShadow = '0 0 0 3px rgba(192,122,43,0.15)';
              }}
              onBlur={(e) => {
                e.target.style.borderColor = 'rgba(252, 165, 165, 0.4)';
                e.target.style.boxShadow = 'none';
              }}
            />
          </div>

          {/* Image URL & File Upload */}
          <div>
            <label
              className="font-sans font-bold text-[#6B5D5D]"
              style={{ fontSize: '0.85rem', display: 'block', marginBottom: '0.5rem' }}
            >
              Image URL (Optional)
            </label>
            <input
              type="text"
              placeholder="Paste image link here..."
              value={image}
              onChange={(e) => setImage(e.target.value)}
              className="font-sans"
              style={{
                width: '100%',
                background: '#FFFFFF',
                border: '1px solid rgba(252, 165, 165, 0.4)',
                borderRadius: '1rem',
                padding: '0.9rem 1.25rem',
                fontSize: '0.9rem',
                color: '#6B1A1A',
                outline: 'none',
                marginBottom: '0.75rem',
                boxSizing: 'border-box',
              }}
            />
            <div style={{ position: 'relative' }}>
              <input
                type="file"
                id="file-upload-edit"
                className="hidden"
                accept="image/*"
                onChange={(e) => setImageFile(e.target.files[0])}
              />
              <label
                htmlFor="file-upload-edit"
                className="font-sans cursor-pointer transition-colors"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem',
                  width: '100%',
                  background: 'rgba(254, 242, 242, 0.6)',
                  border: '1px dashed rgba(239, 68, 68, 0.3)',
                  borderRadius: '1rem',
                  padding: '0.9rem 1rem',
                  fontSize: '0.875rem',
                  fontWeight: '600',
                  color: '#6B1A1A',
                  boxSizing: 'border-box',
                }}
              >
                {imageFile ? `📎 ${imageFile.name}` : "📁 Upload New Image File"}
              </label>
            </div>
          </div>

          {/* YouTube Link */}
          <div>
            <label
              className="font-sans font-bold text-[#6B5D5D]"
              style={{ fontSize: '0.85rem', display: 'block', marginBottom: '0.5rem' }}
            >
              YouTube Link (Optional)
            </label>
            <input
              type="url"
              placeholder="https://youtube.com/watch?v=..."
              value={youtubeUrl}
              onChange={(e) => setYoutubeUrl(e.target.value)}
              className="font-sans"
              style={{
                width: '100%',
                background: '#FFFFFF',
                border: '1px solid rgba(252, 165, 165, 0.4)',
                borderRadius: '1rem',
                padding: '0.9rem 1.25rem',
                fontSize: '0.9rem',
                color: '#6B1A1A',
                outline: 'none',
                boxSizing: 'border-box',
              }}
            />
          </div>

          {/* Bottom Actions */}
          <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
            <button
              onClick={handleUpdateSong}
              className="cursor-pointer font-sans transition-colors"
              style={{
                flex: 1,
                background: '#6B1A1A',
                color: '#FFFFFF',
                border: 'none',
                borderRadius: '999px',
                padding: '0.9rem 1.5rem',
                fontSize: '0.95rem',
                fontWeight: '600',
                boxShadow: '0 4px 12px rgba(107,26,26,0.2)',
              }}
              onMouseEnter={(e) => e.currentTarget.style.background = '#4A1010'}
              onMouseLeave={(e) => e.currentTarget.style.background = '#6B1A1A'}
            >
              Update Bhajan
            </button>

            <button
              onClick={close}
              className="cursor-pointer font-sans transition-colors"
              style={{
                flex: 1,
                background: '#EAE0D0',
                color: '#4A1010',
                border: 'none',
                borderRadius: '999px',
                padding: '0.9rem 1.5rem',
                fontSize: '0.95rem',
                fontWeight: '600',
              }}
              onMouseEnter={(e) => e.currentTarget.style.background = '#DFD2BE'}
              onMouseLeave={(e) => e.currentTarget.style.background = '#EAE0D0'}
            >
              Cancel
            </button>
          </div>

        </div>
      </div>
    </div>
  );
};

export default EditSong;